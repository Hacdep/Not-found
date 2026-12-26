// lib/logs.ts
// Nginx va Apache access.log (combined formati) tahlili: kim, nima so‘radi, qayerda xato chiqdi va nima shubhali.

export type LogSummary = {
  total: number;
  parsed: number;
  skipped: number;
  uniqueIps: number;
  status: { s2: number; s3: number; s4: number; s5: number };
  topIps: { ip: string; count: number }[];
  topPaths: { path: string; count: number }[];
  topErrors: { path: string; count: number }[];
  suspicious: { path: string; count: number; reason: string }[];
};

/** Bundan ortiq qator tahlil qilinmaydi, brauzer qotib qolmasin. */
export const LINE_LIMIT = 20_000;
const TOP_SIZE = 10;

/** IP ident user [vaqt] "so‘rov" STATUS BAYTLAR. Undan keyingi referer va brauzer nomi kerak emas. */
const LOG_LINE = /^(\S+) \S+ \S+ \[[^\]]*\] "((?:[^"\\]|\\.)*)" (\d{3}) (?:\d+|-)/;
/** METOD YO‘L PROTOKOL. Hujumchi yuborgan yo‘lda kodlanmagan bo‘sh joy ham uchraydi. */
const REQUEST = /^[A-Z-]+ (.+) HTTP\/\d(?:\.\d)?$/;

/** Kichik harfga o‘tkazilgan yo‘lga qo‘llanadi. Birinchi mos kelgani olinadi. */
const SUSPICIOUS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\.\.\//, reason: "Yo‘l o‘tish (../)" },
  { pattern: /\/\.(env|git)/, reason: "Maxfiy faylga urinish" },
  { pattern: /wp-login|phpmyadmin|xmlrpc/, reason: "Mashhur panelni qidirish" },
  // \b: utm1=1 kabi oddiy parametr 1=1 deb olinmaydi
  { pattern: /union (all )?select|' or |sleep\(|\b1=1\b/, reason: "SQL injection belgilari" },
  { pattern: /<script|javascript:/, reason: "XSS belgilari" },
];

const findReason = (path: string) =>
  SUSPICIOUS.find(({ pattern }) => pattern.test(path.toLowerCase()))?.reason;

function decode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text; // "%zz" kabi noto‘g‘ri kod o‘z holicha qoladi
  }
}

/** Belgi yo‘lning o‘zida bo‘lsa, query tashlanadi va so‘rovlar jamlanadi. Query’da bo‘lsa, u ham ko‘rsatiladi. */
function findSuspicious(path: string, query: string): { path: string; reason: string } | null {
  const decodedPath = decode(path);
  const reason = findReason(decodedPath);
  if (reason) return { path: decodedPath, reason };

  const full = `${decodedPath}?${decode(query.replaceAll("+", " "))}`;
  const queryReason = findReason(full);
  return queryReason ? { path: full, reason: queryReason } : null;
}

const add = (counts: Map<string, number>, key: string) =>
  counts.set(key, (counts.get(key) ?? 0) + 1);

/** Ko‘pidan kamiga, teng bo‘lsa alifbo tartibida. */
const top = (counts: Map<string, number>) =>
  [...counts].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).slice(0, TOP_SIZE);

/** Bitta ham mos qator topilmasa null qaytaradi. */
export function analyzeAccessLog(text: string, limit = LINE_LIMIT): LogSummary | null {
  const lines = text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .slice(0, limit);

  const ips = new Map<string, number>();
  const paths = new Map<string, number>();
  const errors = new Map<string, number>();
  const suspicious = new Map<string, number>();
  const reasons = new Map<string, string>();
  const status = { s2: 0, s3: 0, s4: 0, s5: 0 };
  let parsed = 0;

  for (const line of lines) {
    const entry = LOG_LINE.exec(line);
    const target = entry && REQUEST.exec(entry[2])?.[1];
    if (!target) continue;
    parsed += 1;

    const [, ip, , code] = entry;
    const queryStart = target.indexOf("?");
    const path = queryStart === -1 ? target : target.slice(0, queryStart);
    const query = queryStart === -1 ? "" : target.slice(queryStart + 1);

    add(ips, ip);
    add(paths, path);
    if (code[0] === "2") status.s2 += 1;
    if (code[0] === "3") status.s3 += 1;
    if (code[0] === "4") status.s4 += 1;
    if (code[0] === "5") status.s5 += 1;
    if (code[0] === "4" || code[0] === "5") add(errors, path);

    const finding = findSuspicious(path, query);
    if (finding) {
      add(suspicious, finding.path);
      reasons.set(finding.path, finding.reason);
    }
  }
  if (parsed === 0) return null;

  return {
    total: lines.length,
    parsed,
    skipped: lines.length - parsed,
    uniqueIps: ips.size,
    status,
    topIps: top(ips).map(([ip, count]) => ({ ip, count })),
    topPaths: top(paths).map(([path, count]) => ({ path, count })),
    topErrors: top(errors).map(([path, count]) => ({ path, count })),
    suspicious: top(suspicious).map(([path, count]) => ({
      path,
      count,
      reason: reasons.get(path) ?? "",
    })),
  };
}
