// lib/lookalike.ts
// Lookalike domenlar mantig'i: normalizatsiya, punycode (RFC 3492), confusable/skeleton,
// variantlar yaratish va domenni brend bilan solishtirish. Sof TypeScript: node:* yo'q,
// shuning uchun uni client komponent ham import qila oladi.

export type VariantKind = "homograph" | "typo" | "tld" | "prefix" | "suffix";
export type Variant = { domain: string; ascii: string; kind: VariantKind };
export type Verdict = "exact" | "homograph" | "typo" | "similar" | "none";
export type Inspection = {
  domain: string;
  ascii: string;
  brand: string;
  brandAscii: string;
  verdict: Verdict;
  distance: number;
  mixedScript: boolean;
  reasons: string[];
};

export const KIND_LABELS: Record<VariantKind, string> = {
  homograph: "Homograf",
  typo: "Typo",
  tld: "TLD",
  prefix: "Prefiks",
  suffix: "Suffiks",
};

export const VERDICT_LABELS: Record<Verdict, string> = {
  exact: "Aynan o‘zi",
  homograph: "Homograf",
  typo: "Typo",
  similar: "O‘xshash",
  none: "Aloqasi yo‘q",
};

export const MAX_VARIANTS = 250;
export const MAX_CHECKED = 100;
export const MAX_DOMAIN_LENGTH = 253;

// ----- Punycode decode (RFC 3492) -----
// node:punycode eskirgan, shuning uchun decode'ni o'zimiz yozamiz. Faqat decode kerak:
// ASCII'ga aylantirishni WHATWG URL bajaradi.
const BASE = 36;
const TMIN = 1;
const TMAX = 26;
const SKEW = 38;
const DAMP = 700;
const INITIAL_BIAS = 72;
const INITIAL_N = 128;
const MAX_INT = 0x7fffffff;

function adapt(delta: number, numPoints: number, firstTime: boolean): number {
  delta = firstTime ? Math.floor(delta / DAMP) : delta >> 1;
  delta += Math.floor(delta / numPoints);
  let k = 0;
  while (delta > ((BASE - TMIN) * TMAX) >> 1) {
    delta = Math.floor(delta / (BASE - TMIN));
    k += BASE;
  }
  return k + Math.floor(((BASE - TMIN + 1) * delta) / (delta + SKEW));
}

// Bitta ASCII belgini raqamli qiymatga aylantiradi (a-z -> 0-25, 0-9 -> 26-35).
function basicToDigit(code: number): number {
  if (code - 48 < 10) return code - 22; // '0'..'9'
  if (code - 65 < 26) return code - 65; // 'A'..'Z'
  if (code - 97 < 26) return code - 97; // 'a'..'z'
  return BASE;
}

// "xn--" dan keyingi qismni Unicode satrga aylantiradi. Xato bo'lsa otadi.
function punycodeDecode(input: string): string {
  if (!input) throw new Error("bo‘sh"); // "xn--" dan keyin hech narsa yo'q
  const output: number[] = [];
  let n = INITIAL_N;
  let i = 0;
  let bias = INITIAL_BIAS;

  let basic = input.lastIndexOf("-");
  if (basic < 0) basic = 0;
  for (let j = 0; j < basic; j++) {
    const code = input.charCodeAt(j);
    if (code >= 0x80) throw new Error("asosiy belgi emas");
    output.push(code);
  }

  let index = basic > 0 ? basic + 1 : 0;
  while (index < input.length) {
    const oldI = i;
    let w = 1;
    for (let k = BASE; ; k += BASE) {
      if (index >= input.length) throw new Error("to‘satdan tugadi");
      const digit = basicToDigit(input.charCodeAt(index++));
      if (digit >= BASE) throw new Error("yaroqsiz belgi");
      if (digit > Math.floor((MAX_INT - i) / w)) throw new Error("toshib ketdi");
      i += digit * w;
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
      if (digit < t) break;
      if (w > Math.floor(MAX_INT / (BASE - t))) throw new Error("toshib ketdi");
      w *= BASE - t;
    }
    const out = output.length + 1;
    bias = adapt(i - oldI, out, oldI === 0);
    if (Math.floor(i / out) > MAX_INT - n) throw new Error("toshib ketdi");
    n += Math.floor(i / out);
    i %= out;
    output.splice(i, 0, n);
    i++;
  }
  return String.fromCodePoint(...output);
}

// ----- Normalizatsiya va ASCII/Unicode -----
export function normalizeDomain(input: string): string | null {
  if (typeof input !== "string") return null;
  let s = input.trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, ""); // sxema (http://, https:// ...)
  s = s.split(/[/?#]/)[0]; // yo'l, ?, # dan keyingisi
  s = s.replace(/^www\./, "");
  s = s.replace(/\.+$/, ""); // oxirgi nuqta(lar)
  if (!s || /\s/.test(s) || s.includes("@")) return null;

  let host: string;
  try {
    // WHATWG URL IDNA ToASCII'ni bajaradi (Node'da ham, brauzerda ham).
    host = new URL(`http://${s}`).hostname;
  } catch {
    return null;
  }

  if (host.length < 4 || host.length > MAX_DOMAIN_LENGTH) return null;
  if (/[^a-z0-9.-]/.test(host)) return null; // _, @ va boshqa belgilar
  if (/^[0-9.]+$/.test(host)) return null; // IPv4 kabi

  const labels = host.split(".");
  if (labels.length < 2) return null;
  for (const label of labels) {
    if (label.length < 1 || label.length > 63) return null;
    if (!/^[a-z0-9-]+$/.test(label)) return null;
    if (label.startsWith("-") || label.endsWith("-")) return null;
  }
  const tld = labels[labels.length - 1];
  if (tld.length < 2) return null; // xn-- ham 2+ belgi
  return host;
}

export function toAscii(domain: string): string | null {
  return normalizeDomain(domain);
}

export function toUnicode(domain: string): string {
  return domain
    .split(".")
    .map((label) => {
      if (!label.startsWith("xn--")) return label;
      try {
        return punycodeDecode(label.slice(4));
      } catch {
        return label; // xato bo'lsa label o'z holida qoladi
      }
    })
    .join(".");
}

// TLD oldidagi label, Unicode ko'rinishda (yandex.com -> "yandex").
export function brandLabel(asciiDomain: string): string {
  const labels = asciiDomain.split(".");
  return toUnicode(labels[labels.length - 2] ?? "");
}

// Brendni domen ("yandex.com") yoki yalang'och label ("yandex") sifatida qabul qiladi.
export function brandInput(input: string): { ascii: string; domain: string; label: string } | null {
  const asDomain = normalizeDomain(input);
  if (asDomain) {
    return { ascii: asDomain, domain: toUnicode(asDomain), label: brandLabel(asDomain) };
  }
  // Yalang'och label: nuqtasiz bitta so'z
  let bare = input.trim().toLowerCase();
  bare = bare.replace(/^[a-z][a-z0-9+.-]*:\/\//, "").replace(/^www\./, "");
  if (!bare || bare.includes(".") || /[/\s@]/.test(bare)) return null;
  let host: string;
  try {
    host = new URL(`http://${bare}.test`).hostname;
  } catch {
    return null;
  }
  const label = host.split(".")[0];
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) return null;
  const unicode = toUnicode(label);
  return { ascii: label, domain: unicode, label: unicode };
}

// ----- Confusable / skeleton -----
// Skeleton: ko'rinishi bir xil belgilarni bitta "asosiy" shaklga keltiradi.
const SKELETON_MAP: Record<string, string> = {
  // Kirill
  а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x",
  і: "i", ѕ: "s", ј: "j", ԁ: "d", һ: "h", ӏ: "l",
  // Grek
  α: "a", ο: "o", ρ: "p", ν: "v", ι: "i", κ: "k", χ: "x", υ: "u", ε: "e", τ: "t",
  // Raqamlar
  "0": "o", "1": "l", "3": "e", "4": "a", "5": "s",
};

export function skeleton(text: string): string {
  let out = "";
  for (const ch of text.toLowerCase().normalize("NFD")) {
    if (ch >= "\u0300" && ch <= "\u036f") continue; // kombinatsiyalangan belgilar
    if (ch === "-" || ch === ".") continue;
    out += SKELETON_MAP[ch] ?? ch;
  }
  return out;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let curr = new Array<number>(n + 1);
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

const CYRILLIC = /[\u0400-\u04ff]/;
const GREEK = /[\u0370-\u03ff]/;
const LATIN = /[a-z]/i;

// Bitta label ichida lotin + kirill yoki lotin + grek aralashganmi.
export function mixedScript(label: string): boolean {
  const hasLatin = LATIN.test(label);
  return hasLatin && (CYRILLIC.test(label) || GREEK.test(label));
}

// ----- Variantlar -----
// Lotin -> kirill: ko'zga bir xil ko'rinadigan homograflar uchun.
const CONFUSABLES: Record<string, string> = {
  a: "а", c: "с", e: "е", h: "һ", i: "і", j: "ј", l: "ӏ",
  o: "о", p: "р", s: "ѕ", x: "х", y: "у", d: "ԁ",
};

const TLDS = [
  "com", "net", "org", "info", "co", "io", "xyz", "top", "online", "site",
  "shop", "ru", "uz", "kz", "tr", "su", "pro", "biz", "app",
];
const PREFIXES = ["login-", "secure-", "verify-", "account-", "auth-", "signin-", "support-", "my-"];
const SUFFIXES = ["-login", "-verify", "-secure", "-account", "-support", "-auth", "-online", "-portal"];
const VOWELS = ["a", "e", "i", "o", "u"];
const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

// Klaviaturadagi yondosh harflar (bir qatorda chap/o'ng).
const KEYBOARD_NEIGHBORS: Record<string, string[]> = {};
for (const row of KEYBOARD_ROWS) {
  for (let i = 0; i < row.length; i++) {
    const near: string[] = [];
    if (i > 0) near.push(row[i - 1]);
    if (i < row.length - 1) near.push(row[i + 1]);
    KEYBOARD_NEIGHBORS[row[i]] = near;
  }
}

export function generateVariants(input: string, limit = MAX_VARIANTS): Variant[] | null {
  const originalAscii = normalizeDomain(input);
  if (!originalAscii) return null;

  const labels = originalAscii.split(".");
  const tldAscii = labels[labels.length - 1];
  const brand = toUnicode(labels[labels.length - 2]); // Unicode brend label
  const tldUnicode = toUnicode(tldAscii);

  const variants: Variant[] = [];
  const seen = new Set<string>([originalAscii]); // asl domen chiqarib tashlanadi

  const add = (sld: string, kind: VariantKind, tld = tldUnicode): boolean => {
    if (variants.length >= limit) return false;
    const ascii = normalizeDomain(`${sld}.${tld}`);
    if (!ascii || seen.has(ascii)) return true;
    seen.add(ascii);
    variants.push({ domain: toUnicode(ascii), ascii, kind });
    return variants.length < limit;
  };

  // 1) Homograf: bittadan va hammasini birga almashtirish
  const positions = [...brand].map((ch, i) => (CONFUSABLES[ch] ? i : -1)).filter((i) => i >= 0);
  for (const pos of positions) {
    const chars = [...brand];
    chars[pos] = CONFUSABLES[chars[pos]];
    if (!add(chars.join(""), "homograph")) return variants;
  }
  if (positions.length > 1) {
    const full = [...brand].map((ch) => CONFUSABLES[ch] ?? ch).join("");
    if (!add(full, "homograph")) return variants;
  }

  // 2) TLD almashtirish
  for (const tld of TLDS) {
    if (tld === tldAscii) continue;
    if (!add(brand, "tld", tld)) return variants;
  }

  // 3) Prefiks
  for (const prefix of PREFIXES) {
    if (!add(prefix + brand, "prefix")) return variants;
  }

  // 4) Suffiks
  for (const suffix of SUFFIXES) {
    if (!add(brand + suffix, "suffix")) return variants;
  }

  // 5) Typo (brend Unicode satri ustida), spec tartibida
  const chars = [...brand];

  // Harf tushirish
  for (let i = 0; i < chars.length; i++) {
    if (!add(chars.slice(0, i).concat(chars.slice(i + 1)).join(""), "typo")) return variants;
  }
  // Takrorlash
  for (let i = 0; i < chars.length; i++) {
    if (!add(chars.slice(0, i + 1).concat(chars.slice(i)).join(""), "typo")) return variants;
  }
  // Qo'shni harflarni almashtirish
  for (let i = 0; i < chars.length - 1; i++) {
    const swapped = [...chars];
    [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
    if (!add(swapped.join(""), "typo")) return variants;
  }
  // Unli almashtirish
  for (let i = 0; i < chars.length; i++) {
    if (!VOWELS.includes(chars[i])) continue;
    for (const vowel of VOWELS) {
      if (vowel === chars[i]) continue;
      const replaced = [...chars];
      replaced[i] = vowel;
      if (!add(replaced.join(""), "typo")) return variants;
    }
  }
  // Klaviatura qo'shnilari: almashtirish va qo'shish
  for (let i = 0; i < chars.length; i++) {
    for (const near of KEYBOARD_NEIGHBORS[chars[i]] ?? []) {
      const replaced = [...chars];
      replaced[i] = near;
      if (!add(replaced.join(""), "typo")) return variants;
      const inserted = [...chars.slice(0, i), near, ...chars.slice(i)];
      if (!add(inserted.join(""), "typo")) return variants;
    }
  }
  // Bitsquatting: belgi kodining bitta bitini flip qilish
  for (let i = 0; i < chars.length; i++) {
    const code = chars[i].charCodeAt(0);
    if (code > 0x7f) continue;
    for (let bit = 0; bit < 7; bit++) {
      const flipped = String.fromCharCode(code ^ (1 << bit));
      if (!/[a-z0-9]/.test(flipped) || flipped === chars[i]) continue;
      const replaced = [...chars];
      replaced[i] = flipped;
      if (!add(replaced.join(""), "typo")) return variants;
    }
  }

  return variants;
}

// ----- Tekshirish (inspect) -----
function scriptName(label: string): string {
  if (CYRILLIC.test(label)) return "kirill";
  if (GREEK.test(label)) return "grek";
  return "lotin";
}

export function inspectDomain(input: string, brandStr: string): Inspection | null {
  const ascii = normalizeDomain(input);
  const brand = brandInput(brandStr);
  if (!ascii || !brand) return null;

  const domain = toUnicode(ascii);
  const labels = ascii.split(".");
  const sldAscii = labels[labels.length - 2];
  const tldAscii = labels[labels.length - 1];
  const sldLabel = toUnicode(sldAscii);

  const skeletonSld = skeleton(sldLabel);
  const skeletonBrand = skeleton(brand.label);
  const distance = levenshtein(skeletonSld, skeletonBrand);
  const hasPunycode = labels.some((label) => label.startsWith("xn--"));
  const domainIsAscii = !hasPunycode;

  const brandHasTld = brand.ascii.includes(".");
  const brandLabels = brand.ascii.split(".");
  const brandSldAscii = brandHasTld ? brandLabels[brandLabels.length - 2] : brand.ascii;
  const brandTldAscii = brandHasTld ? brandLabels[brandLabels.length - 1] : "";

  const exact = brandHasTld ? ascii === brand.ascii : sldAscii === brand.ascii;
  const differentTld = brandHasTld && sldAscii === brandSldAscii && tldAscii !== brandTldAscii;
  const brandInside =
    skeletonBrand.length > 0 &&
    skeletonSld.includes(skeletonBrand) &&
    skeletonSld.length > skeletonBrand.length;

  let verdict: Verdict;
  if (exact) {
    verdict = "exact";
  } else if (hasPunycode && skeletonSld === skeletonBrand) {
    verdict = "homograph";
  } else if (differentTld || brandInside) {
    verdict = "similar";
  } else if ((distance >= 1 && distance <= 2) || (skeletonSld === skeletonBrand && domainIsAscii)) {
    verdict = "typo";
  } else {
    verdict = "none";
  }

  const labelsUnicode = domain.split(".");
  const mixed = labelsUnicode.some((label) => mixedScript(label));

  const reasons: string[] = [];
  if (hasPunycode) reasons.push("Punycode (xn--) bilan kodlangan");
  if (mixed) {
    const mixedLabel = labelsUnicode.find((label) => mixedScript(label)) ?? sldLabel;
    reasons.push(`Aralash skript: lotin + ${scriptName(mixedLabel)}`);
  }
  if (skeletonSld === skeletonBrand && !exact) {
    reasons.push(`Skeleton brendga mos: ${skeletonBrand}`);
  }
  if (differentTld) reasons.push(`Boshqa TLD: ${toUnicode(tldAscii)}`);
  if (brandInside) reasons.push("Brend nomi prefiks/suffiks bilan qo‘shilgan");
  if (!exact) reasons.push(`Levenshtein masofasi: ${distance}`);
  if (exact) reasons.push("Domen brend bilan aynan bir xil");
  if (verdict === "none" && reasons.length === 0) reasons.push("Brend bilan sezilarli o‘xshashlik topilmadi");

  return {
    domain,
    ascii,
    brand: brand.domain,
    brandAscii: brand.ascii,
    verdict,
    distance,
    mixedScript: mixed,
    reasons,
  };
}
