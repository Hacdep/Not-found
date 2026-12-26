// lib/filehash.test.ts
// Fayl hashi: bo‘laklab o‘qish, jarayon foizi, bekor qilish va hajm yozuvi.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { FILE_CHUNK, formatSize, hashBlob } from "./filehash.ts";

const SALOM = "038f270ca678c66f5bf393f958e8eebcf98b049e5a0d32a69cabf46b576cabbf";
const CANCELLED = { message: "Hisoblash bekor qilindi" };

test("kichik va bo‘sh fayl", async () => {
  assert.equal(await hashBlob(new Blob(["salom"])), SALOM);
  assert.equal(await hashBlob(new Blob([])), createHash("sha256").digest("hex"));
});

test("bir nechta bo‘lakli fayl: hash to‘g‘ri, jarayon har bo‘lakdan keyin bildiriladi", async () => {
  const data = Buffer.alloc(FILE_CHUNK * 2 + 5, "o‘zbek");
  const calls: [number, number][] = [];
  const hash = await hashBlob(new Blob([data]), {
    onProgress: (loaded, total) => calls.push([loaded, total]),
  });
  assert.equal(hash, createHash("sha256").update(data).digest("hex"));
  assert.deepEqual(calls, [
    [FILE_CHUNK, data.length],
    [FILE_CHUNK * 2, data.length],
    [data.length, data.length],
  ]);
});

test("bekor qilingan hisob rad etiladi, bo‘sh faylda ham", async () => {
  await assert.rejects(hashBlob(new Blob(["salom"]), { isCancelled: () => true }), CANCELLED);
  await assert.rejects(hashBlob(new Blob([]), { isCancelled: () => true }), CANCELLED);
});

test("yarmida bekor qilinsa, keyingi bo‘lak haqida xabar kelmaydi", async () => {
  let calls = 0;
  const job = hashBlob(new Blob([new Uint8Array(FILE_CHUNK * 3)]), {
    onProgress: () => calls++,
    isCancelled: () => calls === 1,
  });
  await assert.rejects(job, CANCELLED);
  assert.equal(calls, 1);
});

test("hajm bayt, KB, MB va GB da yoziladi", () => {
  assert.equal(formatSize(0), "0 bayt");
  assert.equal(formatSize(1023), "1023 bayt");
  assert.equal(formatSize(1024), "1.0 KB");
  assert.equal(formatSize(1.5 * 1024 ** 2), "1.5 MB");
  assert.equal(formatSize(3 * 1024 ** 3), "3.0 GB");
});
