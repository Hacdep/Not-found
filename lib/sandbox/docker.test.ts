// lib/sandbox/docker.test.ts
// Cheklovlarni haqiqiy konteynerda tekshiradi. Docker yoki image bo'lmasa, o'tkazib yuboriladi.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { INPUT_NAME, SANDBOX_TOOLS } from "./config.ts";
import { containerFlags, runInSandbox, runProcess } from "./runner.ts";

const { image } = SANDBOX_TOOLS.tshark;
const docker = (...args: string[]) =>
  spawnSync("docker", args, { encoding: "utf8", windowsHide: true });
const skip =
  docker("image", "inspect", image).status !== 0 && "Docker yoki image yo'q: npm run sandbox:build";

const root = mkdtempSync(join(tmpdir(), "ptk-test-"));
const dir = join(root, "data");
mkdirSync(dir);
chmodSync(dir, 0o755);
after(() => rmSync(root, { recursive: true, force: true }));

// Bitta ping so'rovi yozilgan pcap: 24 bayt sarlavha, 16 bayt paket sarlavhasi va paketning o'zi
const PING = Buffer.from(
  "d4c3b2a1020004000000000000000000ffff00000100000000000000000000002a0000002a000000" +
    "0200000000020200000000010800" +
    "4500001c000100004001f685c000020ac0000250" +
    "0800f7fc00020001",
  "hex",
);

async function run(...command: string[]) {
  let output = "";
  const name = `ptk-test-${randomUUID()}`;
  const args = ["run", ...containerFlags(name, dir), image, ...command];
  const result = await runProcess("docker", args, {
    timeoutMs: 30_000,
    maxChars: 5000,
    onOutput: (text) => (output += text),
  });
  return { ...result, output };
}

test("root emas, imtiyozsiz, tarmoqsiz, disk faqat o'qiladi", { skip }, async () => {
  const { output } = await run(
    "sh",
    "-c",
    `id -u
     grep -E '^(CapEff|NoNewPrivs)' /proc/self/status | tr -d '\\t'
     tail -n +2 /proc/net/route | wc -l
     touch /yangi /data/yangi 2>&1 | grep -c 'Read-only file system'
     touch /tmp/yangi && echo tmp ochiq`,
  );
  assert.deepEqual(output.trim().split("\n"), [
    "65534",
    "CapEff:0000000000000000",
    "NoNewPrivs:1",
    "0", // tashqariga yo'l yo'q
    "2", // ikkala urinish ham rad etildi
    "tmp ochiq",
  ]);
});

test("ichki vaqt chegarasi server yordamisiz ham ishlaydi", { skip }, async () => {
  const { code, stoppedBy } = await run("timeout", "-s", "KILL", "1", "sleep", "60");
  assert.deepEqual([code, stoppedBy], [137, null]);
});

test("tshark yuklangan faylni o'qiydi, buzuq faylda tushunarli xato beradi", { skip }, async (t) => {
  t.mock.method(console, "error", () => {});
  const job = { id: randomUUID(), tool: "tshark" as const, dir };
  let output = "";

  writeFileSync(join(dir, INPUT_NAME), PING, { mode: 0o644 });
  await runInSandbox(job, (text) => (output += text));
  assert.match(output, /192\.0\.2\.10 .+ 192\.0\.2\.80 .*ICMP/);
  assert.match(output, /Protocol Hierarchy Statistics/);

  writeFileSync(join(dir, INPUT_NAME), PING.subarray(0, 60));
  await assert.rejects(runInSandbox(job, () => {}), { code: "tool_failed" });
  // Ish tugagach konteynerning o'zi ham qolmaydi
  assert.equal(docker("ps", "--all", "--quiet", "--filter", `name=ptk-${job.id}`).stdout, "");
});
