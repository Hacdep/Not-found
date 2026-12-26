// lib/cert.ts
// X.509 sertifikatni o‘qish: PEM → DER → kerakli maydonlar. Imzo va CA zanjiri tekshirilmaydi, faqat mazmun ochiladi.

export type ParsedCert = {
  subject: string;
  issuer: string;
  serial: string;
  notBefore: string;
  notAfter: string;
  signatureAlgorithm: string;
  publicKey: { algorithm: string; bits: number | null };
  san: string[];
  isCa: boolean;
  selfSigned: boolean;
};

export type CertState = "valid" | "expiring" | "expired" | "not-yet-valid";

const TAG = {
  boolean: 0x01,
  integer: 0x02,
  bitString: 0x03,
  octetString: 0x04,
  oid: 0x06,
  utcTime: 0x17,
  generalizedTime: 0x18,
  sequence: 0x30,
  set: 0x31,
  // [N] ko‘rinishidagi, ma’nosi joyiga bog‘liq turlar
  version: 0xa0,
  extensions: 0xa3,
  sanDns: 0x82,
  sanIp: 0x87,
};

const ATTRIBUTES: Record<string, string> = {
  "2.5.4.3": "CN",
  "2.5.4.6": "C",
  "2.5.4.7": "L",
  "2.5.4.8": "ST",
  "2.5.4.10": "O",
  "2.5.4.11": "OU",
  "1.2.840.113549.1.9.1": "emailAddress",
};

const SIGNATURES: Record<string, string> = {
  "1.2.840.113549.1.1.11": "sha256WithRSAEncryption",
  "1.2.840.113549.1.1.12": "sha384WithRSAEncryption",
  "1.2.840.113549.1.1.13": "sha512WithRSAEncryption",
  "1.2.840.10045.4.3.2": "ecdsa-with-SHA256",
  "1.2.840.10045.4.3.3": "ecdsa-with-SHA384",
  "1.2.840.10045.4.3.4": "ecdsa-with-SHA512",
  "1.3.101.112": "Ed25519",
};

const CURVES: Record<string, { algorithm: string; bits: number }> = {
  "1.2.840.10045.3.1.7": { algorithm: "EC (P-256)", bits: 256 },
  "1.3.132.0.34": { algorithm: "EC (P-384)", bits: 384 },
  "1.3.132.0.35": { algorithm: "EC (P-521)", bits: 521 },
};

/** DER dagi bitta element: turi, qiymati va undan keyingi element boshlanadigan joy. */
type Tlv = { tag: number; value: Uint8Array; next: number };

// Quyidagi yordamchilar buzuq ma’lumotda xato tashlaydi, uni parseCertificate ushlab, null qaytaradi.

function readTlv(bytes: Uint8Array, offset = 0): Tlv {
  let start = offset + 2;
  let length = bytes[offset + 1];
  if (length >= 0x80) {
    // Uzun yozuv: pastki 7 bit uzunlikning o‘zi necha bayt ekanini aytadi. 0x80 DER da taqiqlangan.
    const size = length & 0x7f;
    if (size === 0 || size > 4) throw new Error("DER uzunligi noto‘g‘ri");
    length = 0;
    for (let i = 0; i < size; i++) length = length * 256 + bytes[start++];
  }
  const next = start + length;
  // Bayt yetishmasa next NaN bo‘ladi, bu shart uni ham rad etadi
  if (!(next <= bytes.length)) throw new Error("DER kesilgan");
  return { tag: bytes[offset], value: bytes.subarray(start, next), next };
}

function children(bytes: Uint8Array): Tlv[] {
  const items: Tlv[] = [];
  for (let offset = 0; offset < bytes.length; offset = items[items.length - 1].next) {
    items.push(readTlv(bytes, offset));
  }
  return items;
}

/** Element kutilgan turda bo‘lsa, qiymatini beradi. */
function expect(item: Tlv | undefined, tag: number): Uint8Array {
  if (item?.tag !== tag) throw new Error("Kutilmagan DER turi");
  return item.value;
}

function readOid(item: Tlv | undefined): string {
  const parts: number[] = [];
  let part = 0;
  for (const byte of expect(item, TAG.oid)) {
    part = part * 128 + (byte & 0x7f);
    if (byte < 0x80) {
      parts.push(part);
      part = 0;
    }
  }
  if (parts.length === 0) throw new Error("OID bo‘sh");
  // Birinchi ikki son bitta qilib yozilgan: 40 × X + Y
  const first = Math.min(Math.floor(parts[0] / 40), 2);
  return [first, parts[0] - first * 40, ...parts.slice(1)].join(".");
}

/** Matnli qiymat. Yangi sertifikatlar UTF-8, eskilari UTF-16 (0x1e) yoki Latin-1 (0x14) ishlatadi. */
function readText({ tag, value }: Tlv): string {
  const encoding = tag === 0x1e ? "utf-16be" : tag === 0x14 ? "latin1" : "utf-8";
  return new TextDecoder(encoding).decode(value);
}

function readName(item: Tlv | undefined): string {
  return children(expect(item, TAG.sequence))
    .map((rdn) =>
      children(expect(rdn, TAG.set))
        .map((attribute) => {
          const [type, value] = children(expect(attribute, TAG.sequence));
          const oid = readOid(type);
          return `${ATTRIBUTES[oid] ?? oid}=${readText(value)}`;
        })
        .join(" + "),
    )
    .join(", ");
}

function readTime(item: Tlv | undefined): string {
  // UTCTime yilning faqat oxirgi ikki raqamini saqlaydi, GeneralizedTime esa to‘liq yozadi
  const short = item?.tag === TAG.utcTime;
  const text = new TextDecoder().decode(expect(item, short ? TAG.utcTime : TAG.generalizedTime));
  const century = Number(text.slice(0, 2)) < 50 ? "20" : "19";
  const match = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(short ? century + text : text);
  if (!match) throw new Error("Sana noto‘g‘ri");
  const [, year, month, day, hour, minute, second] = match;
  const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}.000Z`;
  // 31-fevral kabi sana Date’da boshqa kunga surilib ketadi
  if (new Date(iso).toISOString() !== iso) throw new Error("Bunday sana yo‘q");
  return iso;
}

/** INTEGER boshidagi 0x00 faqat son musbatligini bildiradi, qiymatga kirmaydi. */
const withoutSignByte = (bytes: Uint8Array) =>
  bytes.length > 1 && bytes[0] === 0 ? bytes.subarray(1) : bytes;

const readSerial = (item: Tlv | undefined) =>
  Array.from(withoutSignByte(expect(item, TAG.integer)), (byte) =>
    byte.toString(16).padStart(2, "0").toUpperCase(),
  ).join(":");

function readPublicKey(item: Tlv | undefined): ParsedCert["publicKey"] {
  const [algorithm, key] = children(expect(item, TAG.sequence));
  const [type, parameters] = children(expect(algorithm, TAG.sequence));
  const oid = readOid(type);
  if (oid === "1.2.840.113549.1.1.1") {
    // BIT STRING ning birinchi bayti ortiqcha bitlar soni, RSAPublicKey undan keyin keladi
    const rsa = readTlv(expect(key, TAG.bitString).subarray(1));
    const [modulus] = children(expect(rsa, TAG.sequence));
    return { algorithm: "RSA", bits: withoutSignByte(expect(modulus, TAG.integer)).length * 8 };
  }
  if (oid === "1.2.840.10045.2.1") {
    const curve = parameters?.tag === TAG.oid ? CURVES[readOid(parameters)] : undefined;
    return curve ?? { algorithm: "EC", bits: null };
  }
  if (oid === "1.3.101.112") return { algorithm: "Ed25519", bits: 256 };
  return { algorithm: oid, bits: null };
}

/** Kengaytmalar: OID va uning ichidagi DER. */
function readExtensions(item: Tlv | undefined): Map<string, Tlv> {
  if (!item) return new Map();
  return new Map(
    children(expect(readTlv(item.value), TAG.sequence)).map((extension) => {
      // O‘rtadagi "critical" belgisi ixtiyoriy, shuning uchun qiymat oxiridan olinadi
      const parts = children(expect(extension, TAG.sequence));
      return [readOid(parts[0]), readTlv(expect(parts[parts.length - 1], TAG.octetString))];
    }),
  );
}

const readSan = (item: Tlv | undefined) =>
  (item ? children(expect(item, TAG.sequence)) : []).flatMap((name) => {
    if (name.tag === TAG.sanDns) return [readText(name)];
    if (name.tag === TAG.sanIp && name.value.length === 4) return [`IP:${name.value.join(".")}`];
    return [];
  });

function readIsCa(item: Tlv | undefined): boolean {
  const [ca] = item ? children(expect(item, TAG.sequence)) : [];
  return ca?.tag === TAG.boolean && ca.value[0] !== 0;
}

/** Matndagi birinchi PEM blokning baytlari, blok bo‘lmasa null. */
function pemToDer(pem: string): Uint8Array | null {
  const begin = "-----BEGIN CERTIFICATE-----";
  const start = pem.indexOf(begin);
  const end = pem.indexOf("-----END CERTIFICATE-----", start);
  if (start < 0 || end < 0) return null;
  const binary = atob(pem.slice(start + begin.length, end).replace(/\s+/g, ""));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function parseCertificate(pem: string): ParsedCert | null {
  try {
    const der = pemToDer(pem);
    if (!der) return null;
    const [tbs, algorithm] = children(expect(readTlv(der), TAG.sequence));
    const fields = children(expect(tbs, TAG.sequence));
    // v1 sertifikatda versiya maydoni yozilmaydi
    if (fields[0]?.tag === TAG.version) fields.shift();
    const [serial, , issuerName, validity, subjectName, publicKey, ...optional] = fields;
    const [notBefore, notAfter] = children(expect(validity, TAG.sequence));
    const extensions = readExtensions(optional.find(({ tag }) => tag === TAG.extensions));
    const signature = readOid(children(expect(algorithm, TAG.sequence))[0]);
    const subject = readName(subjectName);
    const issuer = readName(issuerName);
    return {
      subject,
      issuer,
      serial: readSerial(serial),
      notBefore: readTime(notBefore),
      notAfter: readTime(notAfter),
      signatureAlgorithm: SIGNATURES[signature] ?? signature,
      publicKey: readPublicKey(publicKey),
      san: readSan(extensions.get("2.5.29.17")),
      isCa: readIsCa(extensions.get("2.5.29.19")),
      selfSigned: issuer === subject,
    };
  } catch {
    return null;
  }
}

export function certStatus(
  cert: ParsedCert,
  now = Date.now(),
): { state: CertState; daysLeft: number } {
  const notAfter = Date.parse(cert.notAfter);
  const daysLeft = Math.floor((notAfter - now) / 86_400_000);
  if (now < Date.parse(cert.notBefore)) return { state: "not-yet-valid", daysLeft };
  if (now > notAfter) return { state: "expired", daysLeft };
  return { state: daysLeft <= 30 ? "expiring" : "valid", daysLeft };
}
