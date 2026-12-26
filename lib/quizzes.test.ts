// lib/quizzes.test.ts
// Dars testlari: har darsda savol bor, javob raqami to‘g‘ri va variantlar takrorlanmaydi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSON_SLUGS } from "./lessonSlugs.ts";
import { quizzes } from "./quizzes.ts";

const all = Object.entries(quizzes).flatMap(([slug, questions]) =>
  questions.map((question, index) => ({ ...question, where: `${slug}, ${index + 1}-savol` })),
);

test("har bir darsda kamida 3 ta savol bor", () => {
  assert.deepEqual(Object.keys(quizzes), [...LESSON_SLUGS]);
  for (const slug of LESSON_SLUGS) assert.ok(quizzes[slug].length >= 3, slug);
});

test("3–4 ta har xil variant va mavjud variantni ko‘rsatadigan javob", () => {
  for (const { options, answer, where } of all) {
    assert.ok(options.length === 3 || options.length === 4, where);
    assert.equal(new Set(options).size, options.length, where);
    assert.ok(options.every((option) => option.trim() !== ""), where);
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length, where);
  }
});

test("savol va izoh bo‘sh emas, savollar takrorlanmaydi", () => {
  for (const { question, explanation, where } of all) {
    assert.ok(question.trim() && explanation.trim(), where);
  }
  assert.equal(new Set(all.map(({ question }) => question)).size, all.length);
});

test("har bir darsda to‘g‘ri javoblar bitta o‘rinda turib qolmagan", () => {
  for (const slug of LESSON_SLUGS) {
    assert.ok(new Set(quizzes[slug].map(({ answer }) => answer)).size > 1, slug);
  }
});
