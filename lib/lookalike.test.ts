// lib/lookalike.test.ts
// Lookalike mantig'ining testlari: normalizatsiya, punycode, variantlar va inspect.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_VARIANTS,
  generateVariants,
  inspectDomain,
  normalizeDomain,
  toAscii,
  toUnicode,
} from "./lookalike.ts";

test("normalizeDomain sxema, www va yo'lni tozalaydi", () => {
  assert.equal(normalizeDomain("HTTPS://WWW.Yandex.COM/a?b=1"), "yandex.com");
  assert.equal(normalizeDomain("yandex.com."), "yandex.com");
});

test("normalizeDomain noto'g'ri kiritmani rad etadi", () => {
  for (const bad of ["", "ya ndex.com", "-yandex.com", "yandex..com", "127.0.0.1", "localhost", "a_b.com"]) {
    assert.equal(normalizeDomain(bad), null, bad);
  }
});

test("punycode: ASCII va Unicode ikki tomonga aylanadi", () => {
  assert.equal(toAscii("пример.рф"), "xn--e1afmkfd.xn--p1ai");
  assert.equal(toUnicode("xn--e1afmkfd.xn--p1ai"), "пример.рф");
  assert.equal(toUnicode("xn--bcher-kva.de"), "bücher.de");
  const ascii = toAscii("уаndех.com");
  assert.ok(ascii && ascii.startsWith("xn--"));
  assert.equal(toUnicode(ascii), "уаndех.com");
});

test("toUnicode buzuq xn-- labelni o'z holida qoldiradi", () => {
  assert.equal(toUnicode("xn--.com"), "xn--.com");
  assert.equal(toUnicode("plain.com"), "plain.com");
});

test("generateVariants kerakli variantlarni beradi", () => {
  const variants = generateVariants("yandex.com");
  assert.ok(variants);
  const byAscii = new Set(variants.map((v) => v.ascii));

  for (const needed of [
    "yandx.com",
    "yanndex.com",
    "yadnex.com",
    "yandex.net",
    "login-yandex.com",
    "yandex-login.com",
  ]) {
    assert.ok(byAscii.has(needed), `yetishmaydi: ${needed}`);
  }

  // Kamida bitta homograf (punycode) bo'lsin
  assert.ok(variants.some((v) => v.kind === "homograph" && v.ascii.startsWith("xn--")));
  // Asl domen chiqarib tashlanadi
  assert.ok(!byAscii.has("yandex.com"));
  // Takror yo'q
  assert.equal(byAscii.size, variants.length);
  // Har bir variant haqiqiy domen
  for (const v of variants) assert.equal(normalizeDomain(v.ascii), v.ascii);
  // Chegaradan oshmaydi
  assert.ok(variants.length <= MAX_VARIANTS);
});

test("generateVariants noto'g'ri domenga null beradi", () => {
  assert.equal(generateVariants("not a domain"), null);
});

test("inspectDomain verdictlari", () => {
  assert.equal(inspectDomain("yandex.com", "yandex.com")?.verdict, "exact");
  assert.equal(inspectDomain("yandx.com", "yandex.com")?.verdict, "typo");
  assert.equal(inspectDomain("login-yandex.com", "yandex.com")?.verdict, "similar");
  assert.equal(inspectDomain("yandex.net", "yandex.com")?.verdict, "similar");
  assert.equal(inspectDomain("google.com", "yandex.com")?.verdict, "none");
});

test("inspectDomain homografni va aralash skriptni aniqlaydi", () => {
  const unicode = inspectDomain("уаndех.com", "yandex.com");
  assert.equal(unicode?.verdict, "homograph");
  assert.equal(unicode?.mixedScript, true);

  // O'sha domenning punycode ko'rinishi bilan ham
  const ascii = toAscii("уаndех.com");
  assert.ok(ascii);
  const fromPuny = inspectDomain(ascii, "yandex.com");
  assert.equal(fromPuny?.verdict, "homograph");
});

test("inspectDomain yalang'och brend labelini qabul qiladi", () => {
  assert.equal(inspectDomain("yandex.com", "yandex")?.verdict, "exact");
  assert.equal(inspectDomain("yandx.com", "yandex")?.verdict, "typo");
});

test("inspectDomain ikkala kiritma noto'g'ri bo'lsa null", () => {
  assert.equal(inspectDomain("bad domain", "also bad"), null);
});
