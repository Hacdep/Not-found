// lib/sandbox/runner.test.ts
// Konteyner cheklovlari va jarayonni boshqarish. Docker kerak emas: o'rniga Node ishga tushadi.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { securityTools } from "../tools.ts";
import { LIMITS, SANDBOX_TOOLS } from "./config.ts";
import { dockerArgs, exitError, runProcess } from "./runner.ts";

async function runNode(script: string, options: { timeoutMs?: number; maxChars?: number } = {}) {
  let output = "";
  let stops = 0;
  const result = await runProcess(process.execPath, ["-e", script, "$(whoami) & calc | x"], {
    timeoutMs: 10_000,
    maxChars: 1000,
    onOutput: (text) => (output += text),
    onStop: () => stops++,
    ...options,
  });
  return { ...result, output, stops };
}

test("konteyner barcha cheklovlar bilan ochiladi", () => {
  const args = dockerArgs("tshark", "ptk-1", "/tmp/a/data");
  const value = (flag: string) => args[args.indexOf(flag) + 1];

  for (const flag of ["--rm", "--init", "--read-only"]) assert.ok(args.includes(flag), flag);
  assert.equal(value("--network"), "none");
  assert.equal(value("--cap-drop"), "ALL");
  assert.equal(value("--security-opt"), "no-new-privileges");
  assert.equal(value("--user"), "65534:65534");
  assert.equal(value("--pull"), "never");
  assert.equal(value("--memory"), LIMITS.memory);
  assert.equal(value("--memory-swap"), LIMITS.memory);
  assert.equal(value("--cpus"), LIMITS.cpus);
  assert.equal(value("--pids-limit"), LIMITS.processes);

  // Yagona ulangan papka, u ham faqat o'qish uchun
  assert.equal(args.filter((arg) => ["--mount", "--volume", "-v"].includes(arg)).length, 1);
  assert.equal(value("--mount"), "type=bind,source=/tmp/a/data,target=/data,readonly");

  // Image'dan keyin faqat config.ts da yozilgan buyruq turadi
  const { image, args: command } = SANDBOX_TOOLS.tshark;
  assert.deepEqual(args.slice(args.indexOf(image) + 1), ["timeout", "-s", "KILL", "25", ...command]);
});

test("sahifadagi buyruq va image nomi sozlamalar bilan bir xil", () => {
  for (const { sandbox } of securityTools) {
    if (!sandbox) continue;
    const { args } = SANDBOX_TOOLS[sandbox.tool];
    assert.equal(sandbox.command, args.join(" ").replace("/data/input", "fayl.pcap"));
    assert.equal(sandbox.parts.map(({ part }) => part).join(" "), sandbox.command);
  }
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  assert.ok(scripts["sandbox:build"].includes(`-t ${SANDBOX_TOOLS.tshark.image} `));
});

test("natija uzatiladi, boshqaruv belgilari olib tashlanadi", async () => {
  const { code, stoppedBy, output } = await runNode(
    'process.stdout.write("1\\t192.0.2.1 → o‘zbek\\n\\u001b[31mqizil\\u0007\\r\\n")',
  );
  assert.deepEqual([code, stoppedBy], [0, null]);
  assert.equal(output, "1\t192.0.2.1 → o‘zbek\n[31mqizil\n");
});

test("argumentlar shell'dan o'tmaydi", async () => {
  const { output } = await runNode("process.stdout.write(process.argv[1])");
  assert.equal(output, "$(whoami) & calc | x");
});

test("xato bilan tugasa, kod va stderr qaytadi", async () => {
  const { code, stderr } = await runNode('console.error("buzuq fayl"); process.exit(3)');
  assert.deepEqual([code, stderr], [3, "buzuq fayl"]);
});

test("vaqt tugasa jarayon to'xtatiladi", async () => {
  const started = Date.now();
  const { stoppedBy, stops } = await runNode("setInterval(() => {}, 1000)", { timeoutMs: 300 });
  assert.deepEqual([stoppedBy, stops], ["timeout", 1]);
  assert.ok(Date.now() - started < 5000);
});

test("cheksiz natija chegarada kesiladi", async () => {
  const { stoppedBy, stops, output } = await runNode('for (;;) console.log("x".repeat(99))', {
    maxChars: 500,
  });
  assert.deepEqual([stoppedBy, stops, output.length], ["output", 1, 500]);
});

test("dastur topilmasa xato qaytadi, server yiqilmaydi", async () => {
  const options = { timeoutMs: 1000, maxChars: 10, onOutput: () => {} };
  await assert.rejects(runProcess("bunday-dastur-yoq", [], options), { code: "ENOENT" });
});

test("chiqish kodlari tushunarli xatoga aylanadi", () => {
  assert.equal(exitError(125), "sandbox_unavailable");
  assert.equal(exitError(null), "sandbox_unavailable");
  assert.equal(exitError(137), "over_limit");
  assert.equal(exitError(14), "tool_failed");
});
