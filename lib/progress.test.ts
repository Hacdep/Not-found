// lib/progress.test.ts
// O‘qilgan darslar: saqlangan matnni o‘qish, belgilash va foiz.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSON_SLUGS } from "./lessonSlugs.ts";
import { donePercent, parseDone, toggleDone } from "./progress.ts";

test("buzilgan yoki boshqa turdagi qiymat bo‘sh ro‘yxat beradi", () => {
  for (const raw of [null, "", "{", "null", "42", '"dns"', '{"dns":true}', "[1,null,[]]"]) {
    assert.deepEqual(parseDone(raw), [], String(raw));
  }
});

test("noma’lum va takroriy slug tashlanadi", () => {
  assert.deepEqual(parseDone('["port-skan","dns","eski-dars","dns"]'), ["port-skan", "dns"]);
});

test("belgilash qo‘shadi, qayta bosilsa olib tashlaydi, asl ro‘yxat o‘zgarmaydi", () => {
  const done = parseDone('["port-skan"]');
  assert.deepEqual(toggleDone(done, "dns"), ["port-skan", "dns"]);
  assert.deepEqual(toggleDone(done, "port-skan"), []);
  assert.deepEqual(done, ["port-skan"]);
});

test("saqlangan ro‘yxat qayta o‘qilganda o‘zgarmaydi", () => {
  const done = [...LESSON_SLUGS];
  assert.deepEqual(parseDone(JSON.stringify(done)), done);
});

test("foiz butun songa yaxlitlanadi, dars bo‘lmasa 0", () => {
  assert.equal(donePercent([], 8), 0);
  assert.equal(donePercent(["dns"], 8), 13);
  assert.equal(donePercent([...LESSON_SLUGS], 8), 100);
  assert.equal(donePercent([], 0), 0);
});
