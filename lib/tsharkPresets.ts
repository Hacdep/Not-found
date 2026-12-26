// lib/tsharkPresets.ts
// Ko‘p ishlatiladigan tshark filtrlari. Wireshark oynasidagi filtr qatoriga ham xuddi shunday yoziladi.

export type TsharkPreset = { title: string; filter: string; note: string };

export const TSHARK_PRESETS: TsharkPreset[] = [
  {
    title: "HTTP so‘rovlari",
    filter: "http.request",
    note: "Brauzer yuborgan hamma so‘rov: metod, manzil va sayt nomi.",
  },
  {
    title: "404 javoblari",
    filter: "http.response.code == 404",
    note: "Topilmagan sahifalar. Bitta manzildan ko‘p bo‘lsa, kimdir papkalarni qidirayotgan bo‘lishi mumkin.",
  },
  {
    title: "POST so‘rovlari",
    filter: 'http.request.method == "POST"',
    note: "Formadan yuborilgan ma’lumot. HTTP’da u ochiq matnda ko‘rinadi, HTTPS shuning uchun kerak.",
  },
  {
    title: "HTTP Authorization sarlavhasi",
    filter: "http.authorization",
    note: "Login shifrlanmasdan yuborilayotganini ko‘rsatadi. Natija chiqsa, xizmatni HTTPS’ga o‘tkazing.",
  },
  {
    title: "DNS so‘rovlari",
    filter: "dns.flags.response == 0",
    note: "Kompyuter qaysi domenlarni so‘ragani, javoblarsiz.",
  },
  {
    title: "TLS ClientHello",
    filter: "tls.handshake.type == 1",
    note: "Har bir HTTPS ulanishning boshi. Shifrlangan trafikda ham sayt nomi (SNI) shu yerda ko‘rinadi.",
  },
  {
    title: "Bitta IP manzil",
    filter: "ip.addr == 192.168.1.10",
    note: "Shu manzil yuborgan va qabul qilgan hamma paket. Manzilni o‘zingiznikiga almashtiring.",
  },
  {
    title: "Yangi TCP ulanishlar (SYN)",
    filter: "tcp.flags.syn == 1 && tcp.flags.ack == 0",
    note: "Ulanishga urinishlar. Bitta manzildan ko‘p portga ketsa, bu port skan belgisi.",
  },
  {
    title: "ICMP (ping)",
    filter: "icmp",
    note: "Ping so‘rovi va javobi hamda “manzilga yetib bo‘lmadi” kabi xabarlar.",
  },
  {
    title: "ARP",
    filter: "arp",
    note: "Mahalliy tarmoqda qaysi IP qaysi MAC manzilga tegishli ekani. Bitta IP ikki xil MAC bilan chiqsa, tekshirib ko‘ring.",
  },
];

export const tsharkCommand = (filter: string, file = "fayl.pcap") => `tshark -r ${file} -Y '${filter}'`;
