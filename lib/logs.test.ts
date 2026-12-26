// lib/logs.test.ts
// Access log tahlili: jamlanma, tartib, shubhali so‘rovlar va mos kelmaydigan qatorlar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeAccessLog } from "./logs.ts";

const line = (request: string, { ip = "10.0.0.1", status = 200, bytes = "512" } = {}) =>
  `${ip} - - [10/Oct/2025:13:55:36 +0500] "${request}" ${status} ${bytes} "-" "Mozilla/5.0"`;
const get = (target: string, options = {}) => line(`GET ${target} HTTP/1.1`, options);
const suspicious = (target: string) => analyzeAccessLog(get(target))?.suspicious;

const BOT = "2001:db8::7";
const SAMPLE = [
  get("/login?next=/kabinet", { ip: "192.168.1.10" }),
  line("POST /login HTTP/1.1", { ip: "192.168.1.10", status: 301, bytes: "-" }),
  line("GET /style.css HTTP/2.0", { ip: "192.168.1.10" }),
  '192.168.1.10 - azamat [10/Oct/2025:13:55:40 +0500] "GET /api HTTP/1.1" 500 21',
  get("/api", { ip: "10.0.0.5", status: 500 }),
  get("/.env", { ip: BOT, status: 404 }),
  get("/../../etc/passwd", { ip: BOT, status: 400 }),
  get("/wp-login.php", { ip: BOT, status: 404 }),
  get("/?id=1 union select", { ip: BOT }),
  "bu qator log emas",
].join("\n");

test("namuna jamlanmasi", () => {
  assert.deepEqual(analyzeAccessLog(SAMPLE), {
    total: 10,
    parsed: 9,
    skipped: 1,
    uniqueIps: 3,
    status: { s2: 3, s3: 1, s4: 3, s5: 2 },
    topIps: [
      { ip: "192.168.1.10", count: 4 },
      { ip: BOT, count: 4 },
      { ip: "10.0.0.5", count: 1 },
    ],
    topPaths: [
      { path: "/api", count: 2 },
      { path: "/login", count: 2 },
      { path: "/", count: 1 },
      { path: "/../../etc/passwd", count: 1 },
      { path: "/.env", count: 1 },
      { path: "/style.css", count: 1 },
      { path: "/wp-login.php", count: 1 },
    ],
    topErrors: [
      { path: "/api", count: 2 },
      { path: "/../../etc/passwd", count: 1 },
      { path: "/.env", count: 1 },
      { path: "/wp-login.php", count: 1 },
    ],
    suspicious: [
      { path: "/../../etc/passwd", count: 1, reason: "Yo‘l o‘tish (../)" },
      { path: "/.env", count: 1, reason: "Maxfiy faylga urinish" },
      { path: "/?id=1 union select", count: 1, reason: "SQL injection belgilari" },
      { path: "/wp-login.php", count: 1, reason: "Mashhur panelni qidirish" },
    ],
  });
});

test("shubhali belgilar kodlangan va katta harfli ko‘rinishda ham topiladi", () => {
  const cases: [target: string, shown: string, reason: string][] = [
    ["/%2e%2e%2fetc/passwd", "/../etc/passwd", "Yo‘l o‘tish (../)"],
    ["/f?name=..%2F..%2Fetc", "/f?name=../../etc", "Yo‘l o‘tish (../)"],
    ["/.git/config", "/.git/config", "Maxfiy faylga urinish"],
    ["/phpMyAdmin/", "/phpMyAdmin/", "Mashhur panelni qidirish"],
    ["/xmlrpc.php", "/xmlrpc.php", "Mashhur panelni qidirish"],
    ["/i?id=1+UNION+ALL+SELECT+2", "/i?id=1 UNION ALL SELECT 2", "SQL injection belgilari"],
    ["/i?u=admin%27%20OR%20%27a", "/i?u=admin' OR 'a", "SQL injection belgilari"],
    ["/i?id=sleep(5)", "/i?id=sleep(5)", "SQL injection belgilari"],
    ["/i?id=2%20or%201=1", "/i?id=2 or 1=1", "SQL injection belgilari"],
    ["/s?q=%3CScript%3E", "/s?q=<Script>", "XSS belgilari"],
    ["/s?u=javascript:alert", "/s?u=javascript:alert", "XSS belgilari"],
    ["/.env?a=<script>", "/.env", "Maxfiy faylga urinish"],
  ];
  for (const [target, path, reason] of cases) {
    assert.deepEqual(suspicious(target), [{ path, count: 1, reason }], target);
  }
});

test("oddiy so‘rovlar shubhali deb ko‘rsatilmaydi", () => {
  for (const target of ["/", "/?page1=1&utm1=1", "/a..b/c", "/.well-known/acme", "/100%", "/%zz"]) {
    assert.deepEqual(suspicious(target), [], target);
  }
});

test("shubhali yo‘l query’siz jamlanadi", () => {
  const text = [get("/wp-login.php?a=1"), get("/wp-login.php?a=2"), get("/wp-login.php")].join("\n");
  assert.deepEqual(analyzeAccessLog(text)?.suspicious, [
    { path: "/wp-login.php", count: 3, reason: "Mashhur panelni qidirish" },
  ]);
});

test("ro‘yxatlar 10 tadan oshmaydi, teng sonlar alifbo tartibida", () => {
  const targets = [..."lkjihgfedcba"].map((letter) => `/${letter}`);
  const paths = analyzeAccessLog([...targets, "/z", "/z"].map((path) => get(path)).join("\n"))?.topPaths;
  assert.deepEqual(paths?.map(({ path }) => path), "zabcdefghi".split("").map((c) => `/${c}`));
});

test("limit: faqat birinchi qatorlar ko‘riladi, bo‘sh qatorlar sanalmaydi", () => {
  const text = `\r\n${get("/a")}\r\n\r\n${get("/b")}\r\n${get("/c")}\r\n`;
  assert.equal(analyzeAccessLog(text)?.total, 3);
  const limited = analyzeAccessLog(text, 2);
  assert.equal(limited?.total, 2);
  assert.deepEqual(limited.topPaths.map(({ path }) => path), ["/a", "/b"]);
});

test("HTTP bo‘lmagan so‘rov tashlab ketiladi, qochirilgan qo‘shtirnoq xalaqit bermaydi", () => {
  const text = [line("-", { status: 400 }), line("\\x16\\x03\\x01", { status: 400 }), get('/a?q=\\"b\\"')].join("\n");
  const result = analyzeAccessLog(text);
  assert.equal(result?.parsed, 1);
  assert.equal(result.skipped, 2);
  assert.deepEqual(result.topPaths, [{ path: "/a", count: 1 }]);
});

test("bo‘sh yoki mos kelmaydigan matn null qaytaradi", () => {
  for (const text of ["", "\n\n", "salom\ndunyo", "GET / HTTP/1.1"]) {
    assert.equal(analyzeAccessLog(text), null, text);
  }
});
