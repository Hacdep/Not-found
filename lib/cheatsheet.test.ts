// lib/cheatsheet.test.ts
// Qo‘llanma: bo‘limlar takrorlanmaydi, qatorlar to‘ldirilgan, asosiy portlar bor.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHEATSHEET } from "./cheatsheet.ts";

test("bo‘limlar tartibi va id lari", () => {
  assert.deepEqual(
    CHEATSHEET.map(({ id }) => id),
    ["nmap", "tshark", "http", "portlar", "curl", "openssl"],
  );
});

test("har bo‘limda kamida 4 qator, matnlar bo‘sh emas, kalitlar takrorlanmaydi", () => {
  for (const { id, title, intro, rows } of CHEATSHEET) {
    assert.ok(title.trim() && intro.trim(), id);
    assert.ok(rows.length >= 4, id);
    for (const { key, text } of rows) assert.ok(key.trim() && text.trim(), `${id}: ${key}`);
    assert.equal(new Set(rows.map(({ key }) => key)).size, rows.length, id);
  }
});

test("portlar o‘sish tartibida, 22, 443 va 3306 bor", () => {
  const ports = CHEATSHEET.find(({ id }) => id === "portlar")?.rows.map(({ key }) => Number(key)) ?? [];
  for (const port of [22, 443, 3306]) assert.ok(ports.includes(port), String(port));
  assert.deepEqual(ports, ports.toSorted((a, b) => a - b));
});
