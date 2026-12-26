// lib/sha256.test.ts
// SHA-256: ma’lum javoblar, bo‘laklab hisoblash va blok chegaralari.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { Sha256, sha256Hex } from "./sha256.ts";

const bytes = (text: string) => new TextEncoder().encode(text);
const expected = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");
/** Baytlari bir-biridan farq qiladigan namuna: joyi almashgan bayt ham bilinadi. */
const sample = (length: number) => Uint8Array.from({ length }, (_, index) => (index * 31 + 7) % 251);

test("ma’lum javoblar", () => {
  const cases = {
    "": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    abc: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    salom: "038f270ca678c66f5bf393f958e8eebcf98b049e5a0d32a69cabf46b576cabbf",
  };
  for (const [text, hash] of Object.entries(cases)) {
    assert.equal(sha256Hex(bytes(text)), hash, text);
  }
});

test("bir million a harfi", () => {
  assert.equal(
    sha256Hex(new Uint8Array(1_000_000).fill(0x61)),
    "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0",
  );
});

test("blok chegaralari: 0 dan 130 baytgacha har bir uzunlik", () => {
  for (let length = 0; length <= 130; length++) {
    const data = sample(length);
    assert.equal(sha256Hex(data), expected(data), `${length} bayt`);
  }
});

test("bo‘laklab hisoblash bir xil natija beradi", () => {
  const data = sample(1000);
  for (const size of [1, 7, 55, 63, 64, 65, 128, 999]) {
    const hash = new Sha256();
    for (let start = 0; start < data.length; start += size) {
      hash.update(data.subarray(start, start + size)).update(new Uint8Array());
    }
    assert.equal(hash.digestHex(), expected(data), `${size} baytdan`);
  }
});

test("digestHex holatni buzmaydi: qayta chaqirish va davom ettirish mumkin", () => {
  const hash = new Sha256().update(bytes("sal"));
  assert.equal(hash.digestHex(), expected(bytes("sal")));
  assert.equal(hash.digestHex(), expected(bytes("sal")));
  assert.equal(hash.update(bytes("om")).digestHex(), expected(bytes("salom")));
});
