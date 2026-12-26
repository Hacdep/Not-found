// lib/sha256.ts
// SHA-256 (FIPS 180-4) toza TypeScript’da. crypto.subtle ma’lumotni bo‘laklab qabul qilmaydi,
// katta faylni esa xotiraga birdaniga yuklab bo‘lmaydi, shuning uchun bu yerda bo‘laklab hisoblanadi.

/** Blok hajmi, baytlarda. */
const BLOCK = 64;

/** Birinchi 64 ta tub son kub ildizi kasr qismining dastlabki 32 biti. */
const K = Int32Array.of(
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
);

const rotateRight = (x: number, n: number) => (x >>> n) | (x << (32 - n));

/** Bitta blokdan yoyilgan 64 ta so‘z. Har blokda qayta yoziladi, yangi massiv ochilmaydi. */
const words = new Int32Array(64);

/** data ning offset dan boshlangan 64 baytini holatga qo‘shadi. */
function compress(state: Int32Array, data: Uint8Array, offset: number): void {
  for (let i = 0; i < 16; i++) {
    const at = offset + i * 4;
    words[i] = (data[at] << 24) | (data[at + 1] << 16) | (data[at + 2] << 8) | data[at + 3];
  }
  for (let i = 16; i < 64; i++) {
    const x = words[i - 15];
    const y = words[i - 2];
    const s0 = rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
    const s1 = rotateRight(y, 17) ^ rotateRight(y, 19) ^ (y >>> 10);
    words[i] = (words[i - 16] + s0 + words[i - 7] + s1) | 0;
  }

  // [a, b, ...] = state ko‘rinishi har blokda iterator ochadi va hisobni uchdan birga sekinlashtiradi
  let a = state[0];
  let b = state[1];
  let c = state[2];
  let d = state[3];
  let e = state[4];
  let f = state[5];
  let g = state[6];
  let h = state[7];
  for (let i = 0; i < 64; i++) {
    const s1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
    const choice = (e & f) ^ (~e & g);
    const t1 = (h + s1 + choice + K[i] + words[i]) | 0;
    const s0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
    const majority = (a & b) ^ (a & c) ^ (b & c);
    h = g;
    g = f;
    f = e;
    e = (d + t1) | 0;
    d = c;
    c = b;
    b = a;
    a = (t1 + s0 + majority) | 0;
  }

  state[0] += a;
  state[1] += b;
  state[2] += c;
  state[3] += d;
  state[4] += e;
  state[5] += f;
  state[6] += g;
  state[7] += h;
}

export class Sha256 {
  private readonly state = Int32Array.of(
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  );
  /** Hali to‘lmagan blok. Nechta bayti band ekani: length % BLOCK. */
  private readonly pending = new Uint8Array(BLOCK);
  private length = 0;

  update(chunk: Uint8Array): this {
    const used = this.length % BLOCK;
    this.length += chunk.length;
    let offset = 0;
    if (used > 0) {
      offset = Math.min(BLOCK - used, chunk.length);
      this.pending.set(chunk.subarray(0, offset), used);
      if (used + offset < BLOCK) return this;
      compress(this.state, this.pending, 0);
    }
    for (; offset + BLOCK <= chunk.length; offset += BLOCK) compress(this.state, chunk, offset);
    this.pending.set(chunk.subarray(offset));
    return this;
  }

  /** Nusxada yakunlaydi, shuning uchun undan keyin ham update ni davom ettirish mumkin. */
  digestHex(): string {
    // To‘ldirish: 0x80, nollar va oxirgi 8 baytda uzunlik (bitlarda, big-endian)
    const used = this.length % BLOCK;
    const tail = new Uint8Array(used < BLOCK - 8 ? BLOCK : BLOCK * 2);
    tail.set(this.pending.subarray(0, used));
    tail[used] = 0x80;
    const view = new DataView(tail.buffer);
    view.setUint32(tail.length - 8, Math.floor(this.length / 2 ** 29));
    view.setUint32(tail.length - 4, (this.length * 8) >>> 0);

    const state = this.state.slice();
    for (let offset = 0; offset < tail.length; offset += BLOCK) compress(state, tail, offset);
    return Array.from(state, (word) => (word >>> 0).toString(16).padStart(8, "0")).join("");
  }
}

export function sha256Hex(data: Uint8Array): string {
  return new Sha256().update(data).digestHex();
}
