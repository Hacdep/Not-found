// lib/jwt.ts
// JWT tokenini ochish: header va payload o‘qiladi, alg va vaqt belgilari ko‘riladi. Imzo tekshirilmaydi.

export type JwtResult = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  issues: string[];
};

/** iat biroz oldinda bo‘lishi mumkin: ikki kompyuterning soati aniq bir xil yurmaydi. */
const CLOCK_SKEW_MS = 60_000;

/** Base64url qismni JSON obyektga aylantiradi, boshqa har qanday mazmunda xato tashlaydi. */
function readObject(part: string): Record<string, unknown> {
  if (!/^[A-Za-z0-9_-]+$/.test(part)) throw new Error("Base64url emas");
  const binary = atob(part.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const value: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("JSON obyekt emas");
  }
  return value as Record<string, unknown>;
}

/** Juda katta yoki kichik son sanaga aylanmaydi, u holda sonning o‘zi qaytadi. */
function isoDate(seconds: number): string {
  const date = new Date(seconds * 1000);
  return Number.isNaN(date.getTime()) ? String(seconds) : date.toISOString();
}

function findIssues({ header, payload }: Pick<JwtResult, "header" | "payload">, now: number): string[] {
  const { exp, iat, nbf } = payload;
  const issues: string[] = [];
  // "None" va "NONE" ham shu guruhga kiradi: ayrim kutubxonalar ularni o‘tkazib yuborgan
  if (String(header.alg).toLowerCase() === "none") {
    issues.push("alg: none — imzo umuman tekshirilmaydi");
  }
  if (exp === undefined || exp === null) {
    issues.push("exp yo‘q — token muddatsiz");
  } else if (typeof exp === "number" && exp * 1000 <= now) {
    issues.push(`Muddati o‘tgan: ${isoDate(exp)}`);
  }
  if (typeof iat === "number" && iat * 1000 > now + CLOCK_SKEW_MS) {
    issues.push("iat kelajakda ko‘rsatilgan");
  }
  if (typeof nbf === "number" && nbf * 1000 > now) {
    issues.push("Token hali kuchga kirmagan (nbf)");
  }
  return issues;
}

/** Token o‘qilmasa null qaytaradi. */
export function decodeJwt(token: string, now = Date.now()): JwtResult | null {
  const [head, body, signature, ...rest] = token.trim().split(".");
  if (body === undefined || signature === undefined || rest.length > 0) return null;
  try {
    const content = { header: readObject(head), payload: readObject(body) };
    return { ...content, signature, issues: findIssues(content, now) };
  } catch {
    return null;
  }
}
