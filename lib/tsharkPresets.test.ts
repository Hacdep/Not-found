// lib/tsharkPresets.test.ts
// Tayyor tshark filtrlari: maydonlar to‘ldirilgan, takror yo‘q, buyruq to‘g‘ri yig‘iladi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { TSHARK_PRESETS, tsharkCommand } from "./tsharkPresets.ts";

test("kamida 8 ta filtr, hamma maydoni to‘ldirilgan", () => {
  assert.ok(TSHARK_PRESETS.length >= 8);
  for (const { title, filter, note } of TSHARK_PRESETS) {
    assert.ok(title.trim() && filter.trim() && note.trim(), title);
  }
});

test("nom va filtrlar takrorlanmaydi", () => {
  assert.equal(new Set(TSHARK_PRESETS.map(({ title }) => title)).size, TSHARK_PRESETS.length);
  assert.equal(new Set(TSHARK_PRESETS.map(({ filter }) => filter)).size, TSHARK_PRESETS.length);
});

test("buyruq: filtr bitta qo‘shtirnoq ichida turadi", () => {
  assert.equal(tsharkCommand("http.request"), "tshark -r fayl.pcap -Y 'http.request'");
  assert.equal(tsharkCommand("arp", "namuna.pcap"), "tshark -r namuna.pcap -Y 'arp'");
  // Filtr ichida bitta qo‘shtirnoq bo‘lsa, terminalda buyruq uzilib qoladi
  for (const { filter } of TSHARK_PRESETS) assert.ok(!filter.includes("'"), filter);
});
