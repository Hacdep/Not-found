// lib/jwt.test.ts
// JWT dekoderi: tarkibni ochish, shubhali belgilar va noto‘g‘ri tokenlar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeJwt } from "./jwt.ts";

const NOW = Date.UTC(2026, 0, 1);
/** JWT vaqtni millisekundda emas, soniyada saqlaydi. */
const seconds = NOW / 1000;
const HS256 = { alg: "HS256", typ: "JWT" };

const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = (header: unknown, payload: unknown, signature = "aW16bw") =>
  `${part(header)}.${part(payload)}.${signature}`;
const issuesOf = (payload: object, header: object = HS256) =>
  decodeJwt(token(header, payload), NOW)?.issues;

test("oddiy token: header, payload va imzo ajratiladi", () => {
  const payload = { sub: "42", iat: seconds - 60, exp: seconds + 3600 };
  assert.deepEqual(decodeJwt(` ${token(HS256, payload)}\n`, NOW), {
    header: HS256,
    payload,
    signature: "aW16bw",
    issues: [],
  });
});

test("unicode va base64url’ga xos - _ belgilari to‘g‘ri o‘qiladi", () => {
  const payload = { matn: "salom", til: "O‘zbekcha", belgi: "🔐", q: "?>?>~~", exp: seconds + 1 };
  assert.match(part(payload), /-/);
  assert.match(part(payload), /_/);
  assert.deepEqual(decodeJwt(token(HS256, payload), NOW)?.payload, payload);
});

test("alg: none, imzo bo‘sh bo‘lsa ham o‘qiladi", () => {
  const unsigned = decodeJwt(token({ alg: "none" }, { exp: seconds + 1 }, ""), NOW);
  assert.equal(unsigned?.signature, "");
  assert.deepEqual(unsigned.issues, ["alg: none — imzo umuman tekshirilmaydi"]);
  // Ayrim kutubxonalar shu ko‘rinishini ham qabul qilib yuborgan
  assert.equal(issuesOf({ exp: seconds + 1 }, { alg: "NoNe" })?.length, 1);
});

test("exp: o‘tgan, aynan hozir tugagan va yo‘q", () => {
  assert.deepEqual(issuesOf({ exp: seconds - 3600 }), ["Muddati o‘tgan: 2025-12-31T23:00:00.000Z"]);
  assert.deepEqual(issuesOf({ exp: seconds }), ["Muddati o‘tgan: 2026-01-01T00:00:00.000Z"]);
  assert.deepEqual(issuesOf({}), ["exp yo‘q — token muddatsiz"]);
  assert.deepEqual(issuesOf({ exp: null }), ["exp yo‘q — token muddatsiz"]);
});

test("iat: soat farqi uchun bir daqiqa kechiriladi", () => {
  const exp = seconds + 3600;
  assert.deepEqual(issuesOf({ exp, iat: seconds + 60 }), []);
  assert.deepEqual(issuesOf({ exp, iat: seconds + 61 }), ["iat kelajakda ko‘rsatilgan"]);
});

test("nbf hali kelmagan", () => {
  const exp = seconds + 3600;
  assert.deepEqual(issuesOf({ exp, nbf: seconds }), []);
  assert.deepEqual(issuesOf({ exp, nbf: seconds + 1 }), ["Token hali kuchga kirmagan (nbf)"]);
});

test("belgilar tartibi doim bir xil", () => {
  const payload = { nbf: seconds + 90, iat: seconds + 90, exp: seconds - 1 };
  assert.deepEqual(issuesOf(payload, { alg: "none" }), [
    "alg: none — imzo umuman tekshirilmaydi",
    "Muddati o‘tgan: 2025-12-31T23:59:59.000Z",
    "iat kelajakda ko‘rsatilgan",
    "Token hali kuchga kirmagan (nbf)",
  ]);
});

test("sanaga aylanmaydigan exp xato tashlamaydi", () => {
  assert.deepEqual(issuesOf({ exp: -1e300 }), ["Muddati o‘tgan: -1e+300"]);
});

test("noto‘g‘ri tokenlar null qaytaradi", () => {
  // Oddiy Base64’dagi + / = belgilari JWT’da ishlatilmaydi
  const plainBase64 = Buffer.from(JSON.stringify({ q: "?>?>~~" })).toString("base64");
  assert.match(plainBase64, /[+/=]/);
  const brokenUtf8 = Buffer.from([...Buffer.from('{"a":"'), 0xff, ...Buffer.from('"}')]);
  const invalid = {
    "bo‘sh": "",
    "bitta qism": "abc",
    "ikki qism": "a.b",
    "to‘rt qism": `${token(HS256, {})}.x`,
    "JSON emas": "a.b.c",
    "header massiv": token([], {}),
    "payload null": token(HS256, null),
    "payload satr": token(HS256, "salom"),
    "oddiy Base64": `${part(HS256)}.${plainBase64}.x`,
    "Bearer bilan": `Bearer ${token(HS256, {})}`,
    "buzilgan UTF-8": `${part(HS256)}.${brokenUtf8.toString("base64url")}.x`,
  };
  for (const [name, value] of Object.entries(invalid)) {
    assert.equal(decodeJwt(value, NOW), null, name);
  }
});
