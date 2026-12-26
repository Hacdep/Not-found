// lib/subnet.ts
// IPv4 subnet hisobi. Manzil 32 bitli musbat son sifatida saqlanadi, shuning uchun ">>> 0" ko‘p uchraydi.

export type SubnetInfo = {
  ip: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  hosts: number;
  addresses: number;
  isPrivate: boolean;
};

/** Internetda yo‘naltirilmaydigan diapazonlar: ichki tarmoq, loopback, link-local va CGNAT. */
const PRIVATE_RANGES: [network: string, prefix: number][] = [
  ["10.0.0.0", 8],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["100.64.0.0", 10],
];

export function parseIpv4(input: string): number | null {
  const octets = input.split(".");
  if (octets.length !== 4) return null;
  let address = 0;
  for (const octet of octets) {
    // Bosh nol qabul qilinmaydi: ayrim dasturlar "010" ni sakkizlik son deb o‘qiydi
    if (!/^(?:0|[1-9]\d{0,2})$/.test(octet) || Number(octet) > 255) return null;
    address = address * 256 + Number(octet);
  }
  return address;
}

export function formatIpv4(n: number): string {
  return [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");
}

function prefixToMask(prefix: number): number {
  // JavaScript 32 bitga surishni 0 ga surish deb biladi, shuning uchun /0 alohida
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function maskToPrefix(mask: number): number | null {
  for (let prefix = 0; prefix <= 32; prefix++) {
    if (prefixToMask(prefix) === mask) return prefix;
  }
  return null;
}

/** "24" yoki "255.255.255.0" yozuvidan prefiksni oladi. */
function parsePrefix(input: string): number | null {
  if (/^(?:0|[1-9]\d?)$/.test(input)) return Number(input) <= 32 ? Number(input) : null;
  const mask = parseIpv4(input);
  return mask === null ? null : maskToPrefix(mask);
}

function isPrivate(address: number): boolean {
  return PRIVATE_RANGES.some(
    ([network, prefix]) => (address & prefixToMask(prefix)) >>> 0 === parseIpv4(network),
  );
}

export function subnetInfo(input: string): SubnetInfo | null {
  const [address, suffix, ...rest] = input.trim().split("/");
  const ip = parseIpv4(address);
  const prefix = suffix === undefined ? 32 : parsePrefix(suffix);
  if (ip === null || prefix === null || rest.length > 0) return null;

  const mask = prefixToMask(prefix);
  const wildcard = ~mask >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const addresses = 2 ** (32 - prefix);
  // /31 da ikkala manzil ham qurilmaga beriladi (RFC 3021), /32 da manzilning o‘zi bitta
  const reserved = prefix < 31 ? 1 : 0;

  return {
    ip: formatIpv4(ip),
    prefix,
    mask: formatIpv4(mask),
    wildcard: formatIpv4(wildcard),
    network: formatIpv4(network),
    broadcast: formatIpv4(broadcast),
    firstHost: formatIpv4(network + reserved),
    lastHost: formatIpv4(broadcast - reserved),
    hosts: addresses - 2 * reserved,
    addresses,
    isPrivate: isPrivate(ip),
  };
}
