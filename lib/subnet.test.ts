// lib/subnet.test.ts
// Subnet hisobi: chegaraviy prefikslar, niqob yozuvlari va noto‘g‘ri kiritmalar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { formatIpv4, maskToPrefix, parseIpv4, subnetInfo } from "./subnet.ts";

test("192.168.1.10/24 ning hamma maydoni to‘g‘ri", () => {
  assert.deepEqual(subnetInfo("192.168.1.10/24"), {
    ip: "192.168.1.10",
    prefix: 24,
    mask: "255.255.255.0",
    wildcard: "0.0.0.255",
    network: "192.168.1.0",
    broadcast: "192.168.1.255",
    firstHost: "192.168.1.1",
    lastHost: "192.168.1.254",
    hosts: 254,
    addresses: 256,
    isPrivate: true,
  });
});

test("katta tarmoqlar: /8, /12 va /0", () => {
  const a = subnetInfo("10.1.2.3/8");
  assert.equal(a?.network, "10.0.0.0");
  assert.equal(a?.broadcast, "10.255.255.255");
  assert.equal(a?.hosts, 16_777_214);

  const b = subnetInfo("172.16.5.4/12");
  assert.equal(b?.network, "172.16.0.0");
  assert.equal(b?.broadcast, "172.31.255.255");
  assert.equal(b?.hosts, 1_048_574);

  const all = subnetInfo("1.2.3.4/0");
  assert.equal(all?.mask, "0.0.0.0");
  assert.equal(all?.wildcard, "255.255.255.255");
  assert.equal(all?.network, "0.0.0.0");
  assert.equal(all?.broadcast, "255.255.255.255");
  assert.equal(all?.addresses, 2 ** 32);
});

test("/31 da ikkala manzil ham host, /32 da bitta manzil", () => {
  const pair = subnetInfo("10.0.0.5/31");
  assert.equal(pair?.firstHost, "10.0.0.4");
  assert.equal(pair?.lastHost, "10.0.0.5");
  assert.equal(pair?.hosts, 2);
  assert.equal(pair?.addresses, 2);

  const single = subnetInfo("10.0.0.5/32");
  assert.equal(single?.firstHost, "10.0.0.5");
  assert.equal(single?.lastHost, "10.0.0.5");
  assert.equal(single?.hosts, 1);
  assert.equal(single?.addresses, 1);

  assert.equal(subnetInfo("10.0.0.5/30")?.hosts, 2);
});

test("niqob yozuvi prefiksga teng, yalang‘och manzil /32 bo‘ladi", () => {
  assert.equal(subnetInfo("192.168.1.10/255.255.255.0")?.prefix, 24);
  assert.deepEqual(subnetInfo("192.168.1.10/255.255.255.0"), subnetInfo("192.168.1.10/24"));
  assert.equal(subnetInfo("192.168.1.10")?.prefix, 32);
  assert.deepEqual(subnetInfo("192.168.1.10"), subnetInfo("192.168.1.10/32"));
  assert.deepEqual(subnetInfo("  192.168.1.10/24\n"), subnetInfo("192.168.1.10/24"));
});

test("xususiy diapazonlarning chegaralari", () => {
  const inside = ["10.0.0.0", "10.255.255.255", "172.16.0.0", "172.31.255.255", "192.168.0.1",
    "127.0.0.1", "169.254.10.1", "100.64.0.0", "100.127.255.255"];
  const outside = ["8.8.8.8", "9.255.255.255", "11.0.0.0", "172.15.255.255", "172.32.0.0",
    "192.167.255.255", "192.169.0.0", "100.63.255.255", "100.128.0.0"];
  for (const ip of inside) assert.equal(subnetInfo(`${ip}/24`)?.isPrivate, true, ip);
  for (const ip of outside) assert.equal(subnetInfo(`${ip}/24`)?.isPrivate, false, ip);
});

test("noto‘g‘ri kiritma null qaytaradi", () => {
  const bad = ["", " ", "salom", "256.1.1.1/24", "1.2.3.4/33", "1.2.3/24", "1.2.3.4.5/24", "1.2.3.4/-1",
    "1.2.3.4/", "/24", "1.2.3.4/24/24", "1.2.3.4/024", "1.2.3.4/+24", "1.2.3.4/2a", "1.2.3.4 / 24",
    "1.2.3.4/255.0.255.0", "1.2.3.4/0.0.0.255", "01.2.3.4/24", "1.2.3.x/24", "1..3.4/24", "::1/64"];
  for (const input of bad) assert.equal(subnetInfo(input), null, JSON.stringify(input));
});

test("parseIpv4 qat’iy, formatIpv4 uning teskarisi", () => {
  for (const input of [" 1.2.3.4", "1.2.3.4 ", "1.2.3.4\n", "00.1.2.3", "0x1.2.3.4", "1e1.2.3.4"]) {
    assert.equal(parseIpv4(input), null, JSON.stringify(input));
  }
  assert.equal(formatIpv4(0), "0.0.0.0");
  for (const ip of ["0.0.0.0", "128.0.0.1", "192.168.1.10", "255.255.255.255"]) {
    assert.equal(formatIpv4(parseIpv4(ip)!), ip);
  }
});

test("maskToPrefix faqat uzluksiz niqobni oladi", () => {
  assert.equal(maskToPrefix(parseIpv4("255.255.255.0")!), 24);
  assert.equal(maskToPrefix(0), 0);
  assert.equal(maskToPrefix(0xffffffff), 32);
  assert.equal(maskToPrefix(parseIpv4("255.0.255.0")!), null);
  assert.equal(maskToPrefix(parseIpv4("0.0.0.255")!), null);
});
