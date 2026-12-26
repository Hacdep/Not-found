// lib/password.ts
// Parol entropiyasi va parol iborasi (passphrase). Tasodifiy sonni chaqiruvchi beradi, shunda testda natija oldindan ma’lum.

/** Klaviaturadagi belgi turlari. symbols: bo‘sh joy bilan birga 33 ta ASCII belgi. */
export const CHARSET_SIZES = { lower: 26, upper: 26, digits: 10, symbols: 33 } as const;

export type Strength = "very-weak" | "weak" | "ok" | "strong" | "very-strong";

export const STRENGTH_LABELS: Record<Strength, string> = {
  "very-weak": "Juda zaif",
  weak: "Zaif",
  ok: "O‘rtacha",
  strong: "Kuchli",
  "very-strong": "Juda kuchli",
};

const isCount = (value: number) => Number.isInteger(value) && value > 0;

/** Har bir belgi poolSize ta variantdan tasodifiy tanlangan deb hisoblaydi. */
export function entropyBits(length: number, poolSize: number): number {
  return isCount(length) && isCount(poolSize) ? length * Math.log2(poolSize) : 0;
}

export function strength(bits: number): Strength {
  if (bits < 28) return "very-weak";
  if (bits < 36) return "weak";
  if (bits < 60) return "ok";
  return bits < 80 ? "strong" : "very-strong";
}

/** random(max) 0 dan max - 1 gacha son qaytaradi. So‘z takrorlanishi mumkin, Diceware ham shunday ishlaydi. */
export function passphrase(
  words: string[],
  count: number,
  separator: string,
  random: (max: number) => number,
): string {
  return Array.from({ length: count }, () => words[random(words.length)]).join(separator);
}

export function passphraseEntropy(count: number, listSize: number): number {
  return entropyBits(count, listSize);
}
