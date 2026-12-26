// lib/hash.test.ts
// Natijalar Node'ning o'z crypto moduli bilan solishtiriladi.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { HASH_ALGORITHMS, hashText } from "./hash.ts";
import { md5 } from "./md5.ts";

test("MD5: RFC 1321 namunalari", () => {
  const md5Text = (s: string) => md5(new TextEncoder().encode(s));
  assert.equal(md5Text(""), "d41d8cd98f00b204e9800998ecf8427e");
  assert.equal(md5Text("abc"), "900150983cd24fb0d6963f7d28e17f72");
});

test("barcha algoritmlar Node crypto bilan bir xil (0–200 bayt va Unicode)", async () => {
  const samples = Array.from({ length: 201 }, (_, n) => "a".repeat(n));
  samples.push("O‘zbekiston", "Ўзбекистон", "🔐 salom", "x".repeat(100_000));
  for (const algorithm of HASH_ALGORITHMS) {
    const nodeName = algorithm.replace("-", "").toLowerCase();
    for (const sample of samples) {
      const expected = createHash(nodeName).update(sample, "utf8").digest("hex");
      assert.equal(await hashText(algorithm, sample), expected);
    }
  }
});
