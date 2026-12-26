// lib/cheatsheet.ts
// Qo‘llanma sahifasidagi jadvallar: ko‘p kerak bo‘ladigan parametr, kod va portlar.

export type CheatSection = {
  id: string;
  title: string;
  intro: string;
  rows: { key: string; text: string }[];
};

export const CHEATSHEET: CheatSection[] = [
  {
    id: "nmap",
    title: "Nmap",
    intro:
      "Tarmoq va portlarni tekshiradi. Faqat o‘zingizning yoki yozma ruxsat berilgan tizimda ishlating.",
    rows: [
      { key: "-sn", text: "Faqat yoqilgan qurilmalarni topadi, portlarga tegmaydi." },
      { key: "-Pn", text: "Qurilma yoqilganini tekshirmaydi, birdaniga portlarga o‘tadi. Ping to‘silgan bo‘lsa kerak." },
      { key: "-p 22,80,443", text: "Faqat ko‘rsatilgan portlarni tekshiradi." },
      { key: "-p-", text: "1 dan 65535 gacha hamma TCP portni tekshiradi. Uzoq davom etadi." },
      { key: "-F", text: "Eng ko‘p uchraydigan 100 ta portni tekshiradi." },
      { key: "-sT", text: "To‘liq TCP ulanish bilan tekshiradi, administrator huquqi kerak emas." },
      { key: "-sU", text: "UDP portlarni tekshiradi: DNS, DHCP, SNMP kabi xizmatlar." },
      { key: "-sV", text: "Ochiq portdagi dastur nomi va versiyasini aniqlaydi." },
      { key: "-O", text: "Operatsion tizimni taxmin qiladi. Administrator huquqi kerak." },
      { key: "--open", text: "Natijada faqat ochiq portlarni ko‘rsatadi." },
      { key: "-n", text: "IP manzillarning nomini DNS’dan so‘ramaydi, shuning uchun tezroq ishlaydi." },
      { key: "-oN natija.txt", text: "Natijani oddiy matn faylga yozadi. Keyingi tekshiruv bilan solishtirishga qulay." },
    ],
  },
  {
    id: "tshark",
    title: "tshark",
    intro: "Wireshark’ning terminaldagi ko‘rinishi. Trafikni ushlaydi yoki tayyor pcap faylni o‘qiydi.",
    rows: [
      { key: "tshark -D", text: "Trafik ushlash mumkin bo‘lgan tarmoq interfeyslari ro‘yxati." },
      { key: "-i eth0", text: "Qaysi interfeysdan ushlashni tanlaydi." },
      { key: "-c 100", text: "100 ta paketdan keyin to‘xtaydi." },
      { key: "-w fayl.pcap", text: "Paketlarni ekranga emas, faylga yozadi." },
      { key: "-r fayl.pcap", text: "Tarmoqqa tegmaydi, saqlangan faylni o‘qiydi." },
      { key: "-f 'port 53'", text: "Ushlash filtri (capture filter): mos kelmagan paket umuman olinmaydi." },
      { key: "-Y 'http.request'", text: "Ko‘rsatish filtri (display filter): olingan paketlardan faqat moslarini chiqaradi." },
      { key: "-T fields -e ip.src", text: "Paketning faqat kerakli maydonini chiqaradi, bu yerda yuboruvchi manzil." },
      { key: "-q -z io,phs", text: "Paketlar o‘rniga protokollar bo‘yicha jamlanmani ko‘rsatadi." },
    ],
  },
  {
    id: "http",
    title: "HTTP status kodlari",
    intro:
      "Birinchi raqam guruhni bildiradi: 2 muvaffaqiyatli, 3 yo‘naltirish, 4 so‘rovda xato, 5 serverda xato.",
    rows: [
      { key: "200", text: "OK: so‘rov bajarildi." },
      { key: "201", text: "Created: yangi yozuv yaratildi." },
      { key: "301", text: "Moved Permanently: manzil butunlay o‘zgargan." },
      { key: "302", text: "Found: vaqtincha boshqa manzilga yo‘naltirildi." },
      { key: "304", text: "Not Modified: sahifa o‘zgarmagan, brauzer keshdagisini oladi." },
      { key: "400", text: "Bad Request: server so‘rovni tushunmadi." },
      { key: "401", text: "Unauthorized: avval tizimga kirish kerak." },
      { key: "403", text: "Forbidden: kimligingiz ma’lum bo‘lsa ham, ruxsat yo‘q." },
      { key: "404", text: "Not Found: so‘ralgan narsa topilmadi." },
      { key: "429", text: "Too Many Requests: so‘rovlar juda ko‘p, biroz kutish kerak." },
      { key: "500", text: "Internal Server Error: serverdagi dasturda xato." },
      { key: "503", text: "Service Unavailable: server band yoki ta’mirda." },
    ],
  },
  {
    id: "portlar",
    title: "Ko‘p uchraydigan portlar",
    intro:
      "Xizmat boshqa portga ham sozlanishi mumkin, shuning uchun raqam faqat taxmin beradi. Aniq javobni enumeration ko‘rsatadi.",
    rows: [
      { key: "21", text: "FTP: fayl almashish, shifrlanmagan. O‘rniga SFTP ishlating." },
      { key: "22", text: "SSH: serverga shifrlangan masofaviy kirish. SFTP ham shu portda." },
      { key: "23", text: "Telnet: shifrlanmagan masofaviy kirish. Ochiq bo‘lsa, SSH’ga almashtiring." },
      { key: "25", text: "SMTP: pochta serverlari orasida xat yuborish." },
      { key: "53", text: "DNS: domen nomini IP manzilga aylantirish (UDP va TCP)." },
      { key: "67", text: "DHCP: qurilmalarga IP manzil berish (UDP)." },
      { key: "80", text: "HTTP: shifrlanmagan veb-sayt." },
      { key: "110", text: "POP3: xatlarni yuklab olish, shifrlanmagan." },
      { key: "143", text: "IMAP: xatlarni serverda o‘qish, shifrlanmagan." },
      { key: "389", text: "LDAP: tashkilotdagi foydalanuvchilar katalogi." },
      { key: "443", text: "HTTPS: shifrlangan veb-sayt." },
      { key: "445", text: "SMB: Windows’da umumiy papka va printerlar. Internetga ochilmaydi." },
      { key: "993", text: "IMAPS: shifrlangan IMAP." },
      { key: "1433", text: "Microsoft SQL Server ma’lumotlar bazasi." },
      { key: "3306", text: "MySQL va MariaDB ma’lumotlar bazasi. Internetga ochilmaydi." },
      { key: "3389", text: "RDP: Windows’ga masofadan kirish. Faqat VPN orqali oching." },
      { key: "5432", text: "PostgreSQL ma’lumotlar bazasi. Internetga ochilmaydi." },
      { key: "6379", text: "Redis: tezkor ma’lumotlar ombori. Internetga ochilmaydi." },
      { key: "8080", text: "Qo‘shimcha veb-port: test sayti, proksi yoki boshqaruv paneli." },
    ],
  },
  {
    id: "curl",
    title: "curl",
    intro: "Terminaldan HTTP so‘rov yuboradi. Server aslida nima qaytarayotganini ko‘rish uchun qulay.",
    rows: [
      { key: "-I", text: "Sahifaning o‘zini emas, faqat javob sarlavhalarini so‘raydi." },
      { key: "-v", text: "So‘rov, javob va TLS ulanishining tafsilotlarini ko‘rsatadi." },
      { key: "-L", text: "Server boshqa manzilga yo‘naltirsa, o‘sha yerga o‘tadi." },
      { key: "-o sahifa.html", text: "Javobni ekranga emas, faylga yozadi." },
      { key: "-H 'Accept: text/html'", text: "So‘rovga sarlavha qo‘shadi." },
      { key: "-d 'ism=Ali'", text: "Ma’lumotni POST so‘rovi bilan yuboradi." },
      { key: "-s", text: "Yuklash jarayoni va xato xabarlarini yashiradi." },
      { key: "-k", text: "Sertifikatni tekshirmaydi. Faqat o‘zingizning sinov serveringizda ishlating." },
    ],
  },
  {
    id: "openssl",
    title: "OpenSSL",
    intro: "Sertifikat, hash va tasodifiy qiymatlar bilan ishlaydi.",
    rows: [
      { key: "openssl version", text: "O‘rnatilgan versiyani ko‘rsatadi." },
      {
        key: "openssl s_client -connect example.com:443 -servername example.com",
        text: "Saytga TLS orqali ulanadi, sertifikat zanjiri va tanlangan shifrni ko‘rsatadi.",
      },
      { key: "openssl x509 -in sert.pem -noout -text", text: "Sertifikatning hamma maydonini o‘qiladigan ko‘rinishda chiqaradi." },
      { key: "openssl x509 -in sert.pem -noout -dates", text: "Faqat amal qilish muddatini chiqaradi." },
      {
        key: "openssl x509 -in sert.pem -noout -checkend 604800",
        text: "Muddat 7 kun (604800 soniya) ichida tugashini tekshiradi. Monitoring skripti uchun qulay.",
      },
      { key: "openssl dgst -sha256 fayl.iso", text: "Faylning SHA-256 hashini hisoblaydi." },
      { key: "openssl rand -hex 32", text: "32 ta tasodifiy bayt yaratadi, masalan maxfiy kalit uchun." },
    ],
  },
];
