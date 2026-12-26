// lib/explain.test.ts
// Katalogdagi har bir o'rnatish qatorining izohi borligini tekshiradi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { explainCommand } from "./explain.ts";
import { securityTools } from "./tools.ts";

const partCount = (command: string) => command.split(" && ").length;

test("har bir o'rnatish buyrug'ining hamma qismi izohlangan", () => {
  for (const { slug, install } of securityTools) {
    for (const guide of Object.values(install)) {
      for (const { command } of guide.steps) {
        if (!command) continue;
        assert.equal(explainCommand(command).length, partCount(command), `${slug}: ${command}`);
      }
    }
  }
});

test("tayyorgarlik buyrug'i yarim-yorti izohlanmaydi", () => {
  for (const { slug, firstStep } of securityTools) {
    if (!firstStep.setup) continue;
    const { command } = firstStep.setup;
    assert.ok([0, partCount(command)].includes(explainCommand(command).length), slug);
  }
});

test("birikkan buyruq tartib bilan ajratiladi, notanishi tashlab ketiladi", () => {
  const parts = explainCommand("sudo apt update && sudo apt install nmap");
  assert.deepEqual(parts.map(({ part }) => part), ["sudo apt update", "sudo apt install nmap"]);
  assert.match(parts[1].meaning, /^nmap paketini/);
  assert.deepEqual(explainCommand("nomalum buyruq"), []);
});
