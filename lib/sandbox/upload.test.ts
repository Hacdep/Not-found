// lib/sandbox/upload.test.ts
// Yuklash: tur va hajm tekshiruvi, nomni tozalash, vaqtinchalik papkalar.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { after, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { MAX_FILE_BYTES } from "./shared.ts";
import { removeOldUploads, removeUpload, safeFileName, saveUpload } from "./upload.ts";

// Testlar alohida papkada ishlaydi, ishlab turgan serverning fayllariga tegmaydi
const root = mkdtempSync(join(tmpdir(), "ptk-test-"));
process.env.TMPDIR = process.env.TMP = process.env.TEMP = root;
after(() => rmSync(root, { recursive: true, force: true }));

const PCAP = Buffer.concat([Buffer.from([0xd4, 0xc3, 0xb2, 0xa1]), Buffer.alloc(100, 7)]);

function request(body: BodyInit, name = "trafik.pcap", headers: Record<string, string> = {}) {
  return new Request("http://localhost/", {
    method: "POST",
    body,
    headers: { "x-file-name": encodeURIComponent(name), ...headers },
    duplex: "half",
  } as RequestInit);
}

const streamOf = (chunks: Uint8Array[], failAtEnd = false) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      if (failAtEnd) controller.error(new Error("aloqa uzildi"));
      else controller.close();
    },
  });

test("to'g'ri fayl o'zgarishsiz saqlanadi, nomi diskka tushmaydi", async () => {
  const { dir, fileName } = await saveUpload(request(PCAP, "../../etc/trafik.pcap"), "tshark");
  assert.ok(dir.startsWith(root));
  assert.equal(fileName, "trafik.pcap");
  assert.deepEqual(readdirSync(dir), ["input"]);
  assert.deepEqual(readFileSync(join(dir, "input")), PCAP);

  await removeUpload(dir);
  assert.deepEqual(readdirSync(root), []);
});

test("fayl boshi bittadan bayt bo'lib kelsa ham turi to'g'ri aniqlanadi", async () => {
  const bytes = [...PCAP].map((byte) => Uint8Array.of(byte));
  const { dir } = await saveUpload(request(streamOf(bytes)), "tshark");
  assert.deepEqual(readFileSync(join(dir, "input")), PCAP);
  await removeUpload(dir);
});

test("yaroqsiz yuklash rad etiladi va diskda iz qoldirmaydi", async (t) => {
  t.mock.method(console, "error", () => {});
  const tooBig = Buffer.concat([PCAP, Buffer.alloc(MAX_FILE_BYTES)]);
  const cases: [string, Request, string][] = [
    ["boshqa kengaytma", request(PCAP, "trafik.exe"), "file_type"],
    ["pcap deb nomlangan matn", request("oddiy matn"), "file_type"],
    ["juda qisqa fayl", request(PCAP.subarray(0, 3)), "file_type"],
    ["bo'sh fayl", request(""), "file_type"],
    ["hajmi sarlavhada katta", request(PCAP, "a.pcap", { "content-length": "99999999" }), "file_too_large"],
    ["hajmi yashirilgan", request(streamOf([tooBig])), "file_too_large"],
    ["yarmida uzilgan", request(streamOf([PCAP], true)), "upload_failed"],
    ["nomsiz", new Request("http://localhost/", { method: "POST", body: PCAP }), "bad_request"],
    ["nomi buzuq", request(PCAP, "a.pcap", { "x-file-name": "%E0%A4%A" }), "bad_request"],
  ];
  for (const [label, bad, code] of cases) {
    await assert.rejects(saveUpload(bad, "tshark"), { code }, label);
    assert.deepEqual(readdirSync(root), [], label);
  }
});

test("rad etilgan yuklash ulanishni uzmaydi va tutilmagan xato qoldirmaydi", { timeout: 5000 }, async (t) => {
  const uncaught = t.mock.fn();
  process.on("uncaughtExceptionMonitor", uncaught);
  t.after(() => process.off("uncaughtExceptionMonitor", uncaught));
  // Serverda jarayonni ochiq ulanish tirik saqlaydi, bu yerda uning o'rnida taymer turadi.
  // Usiz Node 22 vaqt chegarasini kutmasdan testni to'xtatadi.
  const connection = setInterval(() => {}, 1000);
  t.after(() => clearInterval(connection));

  for (const [firstBytes, code] of [["oddiy matn", "file_type"], [PCAP, "upload_timeout"]]) {
    // Next.js so'rov tanasini Node oqimidan yasaydi, shuning uchun bu yerda ham shunday
    const body = new Readable({ read() {} });
    body.push(firstBytes);
    const upload = saveUpload(request(body as unknown as BodyInit), "tshark", 50);
    await assert.rejects(upload, { code });
    assert.equal(body.destroyed, false); // uzilsa, xato javobi foydalanuvchiga yetib bormaydi
    assert.deepEqual(readdirSync(root), []);

    body.push(null); // mijoz yuborishni keyinroq tugatadi
    await wait(20);
    assert.equal(uncaught.mock.callCount(), 0);
  }
});

test("ko'rsatiladigan nomda yo'l ham, boshqaruv belgisi ham qolmaydi", () => {
  assert.equal(safeFileName("C:\\Users\\ali\\uy tarmog‘i.pcap"), "uy tarmog‘i.pcap");
  assert.equal(safeFileName("../../../etc/passwd"), "passwd");
  assert.equal(safeFileName("a\u0000b\u001b[31m<img>.pcap"), "a_b__31m_img_.pcap");
  assert.equal(safeFileName("papka/"), "fayl");
  assert.equal(safeFileName(`${"x".repeat(300)}.pcap`).length, 80);
  assert.ok(safeFileName(`${"x".repeat(300)}.pcap`).endsWith(".pcap"));
});

test("faqat eski sandbox papkalari tozalanadi", async () => {
  const old = new Date(Date.now() - 2 * 60 * 60_000);
  for (const name of ["ptk-sandbox-eski", "ptk-sandbox-yangi", "boshqa-dastur"]) {
    mkdirSync(join(root, name, "data"), { recursive: true });
    if (name !== "ptk-sandbox-yangi") utimesSync(join(root, name), old, old);
  }
  await removeOldUploads();
  assert.deepEqual(readdirSync(root).sort(), ["boshqa-dastur", "ptk-sandbox-yangi"]);
});
