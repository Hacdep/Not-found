// lib/pcap.test.ts
// Namuna pcap: fayl tuzilishi, paketlar tartibi va nazorat yig‘indilari (checksum).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildSamplePcap } from "./pcap.ts";

const file = Buffer.from(buildSamplePcap());

/** Fayldan paketlarni ketma-ket o‘qiydi. Uzunlik xato bo‘lsa, oxirgi chegara mos kelmaydi. */
function readPackets() {
  const packets: { time: number; frame: Buffer }[] = [];
  let offset = 24;
  while (offset < file.length) {
    const time = file.readUInt32LE(offset) + file.readUInt32LE(offset + 4) / 1e6;
    const captured = file.readUInt32LE(offset + 8);
    assert.equal(captured, file.readUInt32LE(offset + 12), "yozilgan va asl uzunlik teng");
    packets.push({ time, frame: file.subarray(offset + 16, offset + 16 + captured) });
    offset += 16 + captured;
  }
  assert.equal(offset, file.length);
  return packets;
}

/** Checksum maydoni ham qo‘shilganda yig‘indi 0xffff bo‘lsa, u to‘g‘ri hisoblangan. */
function onesSum(...parts: Buffer[]): number {
  const data = Buffer.concat(parts);
  let sum = 0;
  for (let i = 0; i < data.length; i += 2) sum += (data[i] << 8) | (data[i + 1] ?? 0);
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  return sum;
}

const packets = readPackets().map(({ time, frame }) => {
  const ip = frame.subarray(14);
  return { time, frame, ip, protocol: ip[9], data: ip.subarray(20) };
});

test("global sarlavha: little-endian pcap 2.4, Ethernet", () => {
  assert.equal(file.readUInt32LE(0), 0xa1b2c3d4);
  assert.deepEqual([file.readUInt16LE(4), file.readUInt16LE(6)], [2, 4]);
  assert.deepEqual([file.readUInt32LE(8), file.readUInt32LE(12)], [0, 0]);
  assert.deepEqual([file.readUInt32LE(16), file.readUInt32LE(20)], [65535, 1]);
});

test("9 ta paket, vaqti o‘sib boradi, IP uzunligi kadrga mos", () => {
  assert.equal(packets.length, 9);
  packets.forEach(({ time, frame, ip }, index) => {
    if (index > 0) assert.ok(time > packets[index - 1].time);
    assert.equal(frame.readUInt16BE(12), 0x0800);
    assert.equal(ip[0], 0x45);
    assert.equal(ip.readUInt16BE(2), ip.length);
  });
  assert.deepEqual(packets.map(({ protocol }) => protocol), [17, 17, 6, 6, 6, 6, 6, 1, 1]);
});

test("IP, UDP, TCP va ICMP checksum’lari to‘g‘ri", () => {
  for (const { ip, protocol, data } of packets) {
    assert.equal(onesSum(ip.subarray(0, 20)), 0xffff);
    const pseudo = Buffer.from([...ip.subarray(12, 20), 0, protocol, data.length >> 8, data.length & 0xff]);
    assert.equal(protocol === 1 ? onesSum(data) : onesSum(pseudo, data), 0xffff);
  }
});

test("DNS javobi o‘z so‘roviga tegishli va 93.184.216.34 ni beradi", () => {
  const [query, answer] = packets.map(({ data }) => data.subarray(8));
  assert.equal(query.readUInt16BE(0), answer.readUInt16BE(0));
  assert.ok(query.includes(Buffer.from("\x07example\x03com\x00\x00\x01\x00\x01", "latin1")));
  assert.equal(answer.readUInt16BE(2) & 0x8000, 0x8000);
  assert.equal(answer.readUInt32BE(answer.length - 10), 300); // TTL
  assert.deepEqual([...answer.subarray(-4)], [93, 184, 216, 34]);
});

test("TCP: qo‘l siqishish va raqamlar ketma-ketligi uzilmaydi", () => {
  const segments = packets.slice(2, 7).map(({ data }) => ({
    seq: data.readUInt32BE(4),
    ack: data.readUInt32BE(8),
    flags: data[13],
    text: data.subarray(20).toString("latin1"),
  }));
  const [syn, synAck, ack, request, response] = segments;
  assert.deepEqual(segments.map(({ flags }) => flags), [0x02, 0x12, 0x10, 0x18, 0x18]);
  assert.equal(synAck.ack, syn.seq + 1);
  assert.deepEqual([ack.seq, ack.ack], [syn.seq + 1, synAck.seq + 1]);
  assert.deepEqual([request.seq, request.ack], [ack.seq, ack.ack]);
  assert.deepEqual([response.seq, response.ack], [ack.ack, request.seq + request.text.length]);
  assert.match(request.text, /^GET \/ HTTP\/1\.1\r\nHost: example\.com\r\n[^]*\r\n\r\n$/);
  const [head, body] = response.text.split("\r\n\r\n");
  assert.match(head, /^HTTP\/1\.1 200 OK\r\n/);
  assert.equal(Number(/Content-Length: (\d+)/.exec(head)?.[1]), body.length);
});

test("ICMP: javob so‘rovning raqami va mazmunini qaytaradi", () => {
  const [request, reply] = packets.slice(7).map(({ data }) => data);
  assert.deepEqual([request[0], reply[0]], [8, 0]);
  assert.deepEqual(reply.subarray(4), request.subarray(4));
});

test("saytdagi fayl shu kod bilan yaratilgan", () => {
  const saved = readFileSync(new URL("../public/samples/namuna.pcap", import.meta.url));
  assert.ok(saved.equals(file), "node scripts/make-sample-pcap.mjs ni ishga tushiring");
});
