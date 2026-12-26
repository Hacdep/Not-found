// lib/pcap.ts
// Mashq uchun namuna trafik fayli: DNS so‘rovi, TCP ulanishi, bitta HTTP sahifa va ping.
// Paketlar shu yerda yasaladi, hech kimning haqiqiy trafigi yozib olinmagan.

type Ip = [number, number, number, number];

const CLIENT: Ip = [192, 168, 1, 10];
const ROUTER: Ip = [192, 168, 1, 1];
const SERVER: Ip = [93, 184, 216, 34];
/** 02 bilan boshlangan MAC o‘quv maqsadida, hech bir ishlab chiqaruvchiga tegishli emas. */
const CLIENT_MAC = [0x02, 0, 0, 0, 0, 0x0a];
const ROUTER_MAC = [0x02, 0, 0, 0, 0, 0x01];

const PROTOCOL = { icmp: 1, tcp: 6, udp: 17 };
const FLAG = { syn: 0x02, push: 0x08, ack: 0x10 };

const u16 = (value: number) => [(value >>> 8) & 0xff, value & 0xff];
const u32 = (value: number) => [...u16(value >>> 16), ...u16(value & 0xffff)];
/** pcap sarlavhalari little-endian, paketlarning o‘zi esa big-endian yoziladi. */
const u16le = (value: number) => u16(value).reverse();
const u32le = (value: number) => u32(value).reverse();
const text = (value: string) => [...new TextEncoder().encode(value)];

/** Internet checksum (RFC 1071): 16 bitli bo‘laklar yig‘indisining teskarisi. */
function checksum(bytes: number[]): number {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 2) sum += (bytes[i] << 8) | (bytes[i + 1] ?? 0);
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  return ~sum & 0xffff;
}

/** Checksum maydoni nol turgan baytlarga hisoblangan qiymatni yozib qaytaradi. */
function seal(bytes: number[], at: number, prefix: number[] = []): number[] {
  const value = u16(checksum([...prefix, ...bytes]));
  return [...bytes.slice(0, at), ...value, ...bytes.slice(at + 2)];
}

/** TCP va UDP checksum’iga IP manzillar ham qo‘shiladi. */
const pseudoHeader = (from: Ip, to: Ip, protocol: number, length: number) => [
  ...from, ...to, 0, protocol, ...u16(length),
];

let packetId = 0;

/** Ethernet kadri va IPv4 sarlavhasi. Mijozdan boshqa hamma manzil router orqali ko‘rinadi. */
function frame(from: Ip, to: Ip, protocol: number, data: number[]): number[] {
  packetId += 1;
  const fromClient = from === CLIENT;
  const header = [
    0x45, 0, ...u16(20 + data.length), // versiya, uzunlik
    ...u16(packetId), 0x40, 0, // raqam, bo‘laklanmasin
    from === SERVER ? 56 : 64, protocol, 0, 0, // TTL, protokol, checksum
    ...from, ...to,
  ];
  const macs = fromClient ? [...ROUTER_MAC, ...CLIENT_MAC] : [...CLIENT_MAC, ...ROUTER_MAC];
  return [...macs, 0x08, 0x00, ...seal(header, 10), ...data];
}

function udp(from: Ip, fromPort: number, to: Ip, toPort: number, data: number[]): number[] {
  const length = 8 + data.length;
  const datagram = [...u16(fromPort), ...u16(toPort), ...u16(length), 0, 0, ...data];
  return frame(from, to, PROTOCOL.udp, seal(datagram, 6, pseudoHeader(from, to, PROTOCOL.udp, length)));
}

type Segment = { seq: number; ack: number; flags: number; data?: number[] };

function tcp(from: Ip, fromPort: number, to: Ip, toPort: number, segment: Segment): number[] {
  const { seq, ack, flags, data = [] } = segment;
  const bytes = [
    ...u16(fromPort), ...u16(toPort), ...u32(seq), ...u32(ack),
    0x50, flags, ...u16(64240), // sarlavha uzunligi, bayroqlar, oyna
    0, 0, 0, 0, // checksum, urgent
    ...data,
  ];
  return frame(from, to, PROTOCOL.tcp, seal(bytes, 16, pseudoHeader(from, to, PROTOCOL.tcp, bytes.length)));
}

function ping(from: Ip, to: Ip, type: 0 | 8): number[] {
  const data = text("Pentest Toolkit namuna ping xabari");
  return frame(from, to, PROTOCOL.icmp, seal([type, 0, 0, 0, ...u16(1), ...u16(1), ...data], 2));
}

function dnsPackets(): number[][] {
  const id = 0x1a2b;
  // example.com, A, IN
  const question = [7, ...text("example"), 3, ...text("com"), 0, ...u16(1), ...u16(1)];
  // 0xc00c: nom yuqorida, 12-baytda yozilgan
  const answer = [0xc0, 0x0c, ...u16(1), ...u16(1), ...u32(300), ...u16(4), ...SERVER];
  const query = [...u16(id), 0x01, 0x00, ...u16(1), 0, 0, 0, 0, 0, 0, ...question];
  const response = [...u16(id), 0x81, 0x80, ...u16(1), ...u16(1), 0, 0, 0, 0, ...question, ...answer];
  return [
    udp(CLIENT, 53124, ROUTER, 53, query),
    udp(ROUTER, 53, CLIENT, 53124, response),
  ];
}

function httpPackets(): number[][] {
  const body = "<!doctype html><title>Namuna</title><h1>Salom!</h1>";
  const request = text("GET / HTTP/1.1\r\nHost: example.com\r\nUser-Agent: namuna/1.0\r\nAccept: */*\r\n\r\n");
  const response = text(
    `HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nContent-Length: ${body.length}\r\n\r\n${body}`,
  );
  const up = (segment: Segment) => tcp(CLIENT, 50432, SERVER, 80, segment);
  const down = (segment: Segment) => tcp(SERVER, 80, CLIENT, 50432, segment);
  const [mine, theirs] = [1000, 5000]; // boshlang‘ich tartib raqamlari
  return [
    up({ seq: mine, ack: 0, flags: FLAG.syn }),
    down({ seq: theirs, ack: mine + 1, flags: FLAG.syn | FLAG.ack }),
    up({ seq: mine + 1, ack: theirs + 1, flags: FLAG.ack }),
    up({ seq: mine + 1, ack: theirs + 1, flags: FLAG.push | FLAG.ack, data: request }),
    down({ seq: theirs + 1, ack: mine + 1 + request.length, flags: FLAG.push | FLAG.ack, data: response }),
  ];
}

/** Fayl formati: https://wiki.wireshark.org/Development/LibpcapFileFormat */
export function buildSamplePcap(): Uint8Array {
  packetId = 0;
  const frames = [...dnsPackets(), ...httpPackets(), ping(CLIENT, SERVER, 8), ping(SERVER, CLIENT, 0)];

  const start = Date.UTC(2026, 0, 5, 4, 0, 0) / 1000;
  const file = [
    ...u32le(0xa1b2c3d4), ...u16le(2), ...u16le(4), // belgi va versiya 2.4
    ...u32le(0), ...u32le(0), ...u32le(65535), ...u32le(1), // vaqt farqi, aniqlik, snaplen, Ethernet
  ];
  frames.forEach((bytes, index) => {
    // Paketlar orasida 20 ms, hammasi bitta soniya ichida
    file.push(...u32le(start), ...u32le(index * 20_000), ...u32le(bytes.length), ...u32le(bytes.length), ...bytes);
  });
  return Uint8Array.from(file);
}
