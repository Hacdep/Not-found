// lib/md5.ts
// MD5 algoritmi (RFC 1321) toza TypeScript'da.
// crypto.subtle MD5'ni qo'llamaydi, chunki u xavfsiz emas. Bu yerda faqat o'rganish uchun.

/** Har bir qadamdagi chapga aylantirish miqdori (4 raund, har birida 4 ta qiymat). */
const SHIFTS = [
  [7, 12, 17, 22],
  [5, 9, 14, 20],
  [4, 11, 16, 23],
  [6, 10, 15, 21],
];

/** 64 ta konstanta: floor(|sin(i + 1)| * 2^32). */
const K = Array.from({ length: 64 }, (_, i) =>
  Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32),
);

const rotateLeft = (x: number, n: number) => (x << n) | (x >>> (32 - n));

export function md5(input: Uint8Array): string {
  // 1. To'ldirish: 0x80, nollar va oxirgi 8 baytda xabar uzunligi (bitlarda).
  const paddedLength = (Math.floor((input.length + 8) / 64) + 1) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(input);
  padded[input.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLength - 8, (input.length * 8) >>> 0, true);
  view.setUint32(paddedLength - 4, Math.floor(input.length / 2 ** 29), true);

  // 2. Boshlang'ich holat.
  let a0 = 0x67452301;
  let b0 = 0xefcdab89 | 0;
  let c0 = 0x98badcfe | 0;
  let d0 = 0x10325476;

  // 3. Har bir 64 baytlik blok 64 qadamda qayta ishlanadi.
  for (let offset = 0; offset < paddedLength; offset += 64) {
    let [a, b, c, d] = [a0, b0, c0, d0];

    for (let i = 0; i < 64; i++) {
      const round = Math.floor(i / 16);
      let f: number;
      let word: number;
      if (round === 0) {
        f = (b & c) | (~b & d);
        word = i;
      } else if (round === 1) {
        f = (d & b) | (~d & c);
        word = (5 * i + 1) % 16;
      } else if (round === 2) {
        f = b ^ c ^ d;
        word = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        word = (7 * i) % 16;
      }

      const sum = (a + f + K[i] + view.getUint32(offset + word * 4, true)) | 0;
      a = d;
      d = c;
      c = b;
      b = (b + rotateLeft(sum, SHIFTS[round][i % 4])) | 0;
    }

    a0 = (a0 + a) | 0;
    b0 = (b0 + b) | 0;
    c0 = (c0 + c) | 0;
    d0 = (d0 + d) | 0;
  }

  // 4. Natija: to'rtta 32 bitli son, little-endian tartibda.
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((value, i) => out.setInt32(i * 4, value, true));
  return Array.from(new Uint8Array(out.buffer), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
