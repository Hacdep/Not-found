// lib/hash.ts
// Matndan hash hisoblash. Hammasi brauzerda bajariladi.
import { md5 } from "./md5.ts";

export const HASH_ALGORITHMS = ["MD5", "SHA-1", "SHA-256"] as const;
export type HashAlgorithm = (typeof HASH_ALGORITHMS)[number];

export async function hashText(
  algorithm: HashAlgorithm,
  text: string,
): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  if (algorithm === "MD5") return md5(bytes);

  // crypto.subtle faqat HTTPS yoki localhost'da mavjud.
  if (!globalThis.crypto?.subtle) {
    throw new Error("SHA hisoblash uchun sahifani HTTPS yoki localhost orqali oching.");
  }
  const digest = await crypto.subtle.digest(algorithm, bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
