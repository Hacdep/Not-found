// lib/encoders.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { DecodeError, ENCODINGS, decode, encode } from "./encoders.ts";

test("ma'lum namunalar", () => {
  assert.equal(encode("Base64", "Hi!"), "SGkh");
  assert.equal(encode("Hex", "Hi!"), "48 69 21");
  assert.equal(encode("URL", "a b&c"), "a%20b%26c");
});

test("encode qilingan matn decode'da o'ziga qaytadi", () => {
  for (const text of ["", "salom", "O‘zbekiston", "Ўзбек", "🔐\n\t", "\uFEFFbom", "100% +/="]) {
    for (const encoding of ENCODINGS) {
      assert.equal(decode(encoding, encode(encoding, text)), text);
    }
  }
});

test("decode turli yozuvlarni qabul qiladi", () => {
  assert.equal(decode("Hex", "0x48 0x69"), "Hi");
  assert.equal(decode("Hex", "48:69"), "Hi");
  assert.equal(decode("Base64", "c2Fsb20"), "salom");
  assert.equal(decode("Base64", "8J-UkA"), "🔐");
});

test("noto'g'ri kiritma tushunarli xato beradi", () => {
  const bad = [["Hex", "4"], ["Hex", "zz"], ["Hex", "ff"], ["Base64", "@@"], ["Base64", "abcde"], ["URL", "%"]] as const;
  for (const [encoding, input] of bad) {
    assert.throws(() => decode(encoding, input), DecodeError);
  }
});
