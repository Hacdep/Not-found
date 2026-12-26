// lib/tools.test.ts
// Katalog ma'lumoti to'liq va bir-biriga mosligini tekshiradi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { categories, securityTools } from "./tools.ts";

test("slug takrorlanmaydi va URL uchun yaroqli", () => {
  assert.equal(new Set(securityTools.map((tool) => tool.slug)).size, securityTools.length);
  for (const { slug } of securityTools) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("har bir tool kategoriyasi mavjud va bo'sh kategoriya yo'q", () => {
  const ids = categories.map((category) => category.id);
  for (const tool of securityTools) assert.ok(ids.includes(tool.category), tool.slug);
  for (const id of ids) assert.ok(securityTools.some((tool) => tool.category === id), id);
});

test("sahifalarda bo'sh bo'lim yo'q", () => {
  for (const tool of securityTools) {
    assert.ok(tool.what.length && tool.features.length && tool.practice.length, tool.slug);
    assert.ok(tool.firstStep.explanation.length, tool.slug);
    assert.ok(tool.firstStep.command || tool.firstStep.steps?.length, tool.slug);
    assert.ok(URL.canParse(tool.docsUrl), tool.slug);
    for (const guide of Object.values(tool.install)) {
      assert.ok(guide.verify && guide.steps.length, tool.slug);
      for (const step of guide.steps) {
        assert.ok(step.command || step.link, `${tool.slug}: ${step.label}`);
      }
    }
  }
});

test("birinchi qadam begona manzilga murojaat qilmaydi", () => {
  for (const { slug, firstStep } of securityTools) {
    const commands = `${firstStep.setup?.command ?? ""} ${firstStep.command ?? ""}`;
    for (const [address] of commands.matchAll(/\d+\.\d+\.\d+\.\d+/g)) {
      assert.equal(address, "127.0.0.1", slug);
    }
    for (const [url] of commands.matchAll(/https?:\/\/\S+/g)) {
      assert.ok(url.startsWith("http://127.0.0.1:"), slug);
    }
  }
});
