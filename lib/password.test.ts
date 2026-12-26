// lib/password.test.ts
// Parol entropiyasi, daraja chegaralari va parol iborasi generatori.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CHARSET_SIZES,
  STRENGTH_LABELS,
  entropyBits,
  passphrase,
  passphraseEntropy,
  strength,
} from "./password.ts";
import { WORDLIST } from "./wordlist.ts";

test("entropiya: uzunlik × log2(belgilar soni)", () => {
  const { lower, upper, digits, symbols } = CHARSET_SIZES;
  assert.equal(lower + upper + digits + symbols, 95); // klaviaturadagi hamma ASCII belgi
  assert.ok(Math.abs(entropyBits(12, 95) - 78.84) < 0.01);
  assert.equal(entropyBits(10, 2), 10);
  assert.equal(entropyBits(8, 256), 64);
});

test("noto‘g‘ri uzunlik yoki belgilar soni 0 bit beradi", () => {
  for (const wrong of [0, -5, NaN, Infinity, 2.5]) {
    assert.equal(entropyBits(wrong, 95), 0, `uzunlik ${wrong}`);
    assert.equal(entropyBits(12, wrong), 0, `belgilar ${wrong}`);
  }
  assert.equal(entropyBits(12, 1), 0);
});

test("daraja chegaralari", () => {
  const cases = [
    [0, "very-weak"],
    [27.9, "very-weak"],
    [28, "weak"],
    [35.9, "weak"],
    [36, "ok"],
    [59.9, "ok"],
    [60, "strong"],
    [79.9, "strong"],
    [80, "very-strong"],
  ] as const;
  for (const [bits, expected] of cases) {
    assert.equal(strength(bits), expected, String(bits));
    assert.ok(STRENGTH_LABELS[expected]);
  }
});

test("ibora so‘zlarni random bergan tartibda tanlaydi, takror ham bo‘lishi mumkin", () => {
  const picks = [2, 0, 2, 1];
  const limits: number[] = [];
  const next = (max: number) => {
    limits.push(max);
    return picks[limits.length - 1];
  };
  assert.equal(passphrase(["olma", "tosh", "daryo"], 4, "-", next), "daryo-olma-daryo-tosh");
  assert.deepEqual(limits, [3, 3, 3, 3]);
  assert.equal(passphrase(WORDLIST, 2, " ", () => 255), `${WORDLIST[255]} ${WORDLIST[255]}`);
});

test("ibora entropiyasi: 256 talik ro‘yxatda har so‘z 8 bit", () => {
  assert.equal(passphraseEntropy(6, 256), 48);
  assert.equal(passphraseEntropy(8, WORDLIST.length), 64);
});

test("so‘zlar ro‘yxati: 256 ta, takrorsiz, 3–7 ta lotin harfi", () => {
  assert.equal(WORDLIST.length, 256);
  assert.equal(new Set(WORDLIST).size, 256);
  for (const word of WORDLIST) assert.match(word, /^[a-z]{3,7}$/);
});
