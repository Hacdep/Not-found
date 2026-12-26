// lib/encoders.ts
// Base64, URL va Hex: ikki tomonga o'girish. Matn doim UTF-8 deb olinadi,
// shuning uchun o'zbekcha harflar, kirill va emoji ham to'g'ri ishlaydi.

export const ENCODINGS = ["Base64", "URL", "Hex"] as const;
export type Encoding = (typeof ENCODINGS)[number];

/** Foydalanuvchiga ko'rsatiladigan, sababi tushunarli xato. */
export class DecodeError extends Error {}

function bytesToText(bytes: Uint8Array): string {
  try {
    // ignoreBOM: boshidagi U+FEFF belgisi jimgina yo'qolib qolmasin
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new DecodeError(
      "Baytlar o‘qildi, lekin ular matn emas (UTF-8 ga mos kelmadi). Bu rasm yoki boshqa fayl bo‘lishi mumkin.",
    );
  }
}

export function encode(encoding: Encoding, text: string): string {
  if (encoding === "URL") {
    // toWellFormed: yarmi kesilgan emoji encodeURIComponent'ni to'xtatib qo'ymasin
    return encodeURIComponent(text.toWellFormed());
  }
  const bytes = new TextEncoder().encode(text);
  if (encoding === "Hex") {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ");
  }
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function decode(encoding: Encoding, input: string): string {
  if (encoding === "URL") {
    try {
      return decodeURIComponent(input);
    } catch {
      throw new DecodeError(
        "% belgisidan keyin ikkita hex raqam turishi va ular to‘g‘ri belgi hosil qilishi kerak. Masalan: %20",
      );
    }
  }

  if (encoding === "Hex") {
    const hex = input.replace(/0x/gi, "").replace(/[\s:,]/g, "");
    if (/[^0-9a-f]/i.test(hex)) {
      throw new DecodeError("Hex matnda faqat 0–9 va a–f belgilari bo‘ladi.");
    }
    if (hex.length % 2 !== 0) {
      throw new DecodeError(
        "Hex belgilar soni toq. Har bir bayt ikkita belgi bilan yoziladi.",
      );
    }
    const pairs = hex.match(/../g) ?? [];
    return bytesToText(Uint8Array.from(pairs, (pair) => parseInt(pair, 16)));
  }

  // Base64: URL uchun mo'ljallangan turi (- va _) ham qabul qilinadi.
  const base64 = input.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (/[^A-Za-z0-9+/=]/.test(base64)) {
    throw new DecodeError("Base64 matnda faqat A–Z, a–z, 0–9, +, / va = belgilari bo‘ladi.");
  }
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    throw new DecodeError("Base64 matn to‘liq emas. Oxiri kesilib qolmaganini tekshiring.");
  }
  return bytesToText(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}
