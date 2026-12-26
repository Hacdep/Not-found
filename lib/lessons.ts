// lib/lessons.ts
// Darslarning to‘liq matni. Yangi dars uchun: lib/lessonSlugs.ts ga nom, shu massivga yozuv,
// components/LessonDiagram.tsx ga sxema va lib/quizzes.ts ga savollar qo‘shiladi.
import type { LessonSlug } from "./lessonSlugs.ts";

export { LESSON_SLUGS, type LessonSlug } from "./lessonSlugs.ts";

/** Terminal oynasidagi bitta qator: buyruq yoki uning natijasi. */
export type TerminalLine = { kind: "cmd" | "out"; text: string };

export type Lesson = {
  slug: LessonSlug;
  title: string;
  summary: string;
  /** NIMA U */
  what: string[];
  /** QANDAY ISHLAYDI: ketma-ket qadamlar */
  how: { title: string; text: string }[];
  /** Sxemaning so'z bilan tavsifi (ekran o'quvchi dasturlar uchun ham) */
  diagramCaption: string;
  /** NEGA MUHIM */
  why: string[];
  defense: string[];
  /** MISOL */
  example: { intro: string; lines: TerminalLine[]; explanation: string[] };
  /** Darsga mos kalkulyator, bo'lsa */
  tool?: { href: string; label: string };
};

export const lessons: Lesson[] = [
  {
    slug: "tarmoq-skaneri",
    title: "Tarmoq skaneri",
    summary: "Tarmoqda qaysi qurilmalar yoqilganini aniqlash usuli.",
    what: [
      "Tarmoq skaneri tarmoqdagi har bir manzilga qisqa so‘rov yuboradi va kim javob berganini yozib boradi. Natijada faol qurilmalar ro‘yxati chiqadi: kompyuterlar, telefonlar, printerlar, serverlar. Tarmoqdagi har bir qurilma host deb ataladi.",
      "Buni ko‘p qavatli uyda eshik taqillatishga o‘xshatish mumkin. Javob bergan xonadonda kimdir bor. Javob bermagani esa bo‘sh bo‘lishi ham, shunchaki eshikni ochmagan bo‘lishi ham mumkin.",
    ],
    how: [
      {
        title: "Manzillar oralig‘i tanlanadi",
        text: "Masalan, 192.168.56.0/24 yozuvi 256 ta manzilni bildiradi. Ulardan 254 tasini qurilmalarga berish mumkin.",
      },
      {
        title: "Har bir manzilga so‘rov ketadi",
        text: "Mahalliy tarmoqda ARP so‘rovi ishlatiladi: “Bu IP manzil kimniki?” Boshqa tarmoqlarga esa ICMP echo, ya’ni oddiy ping yuboriladi.",
      },
      {
        title: "Javoblar yig‘iladi",
        text: "Javob bergan manzil faol deb belgilanadi. Javob bo‘lmasa, qurilma o‘chiq yoki firewall so‘rovni to‘sgan.",
      },
      {
        title: "Ro‘yxat tuziladi",
        text: "Skaner IP manzil, qurilma nomi va MAC manzilni ko‘rsatadi. MAC manzilning boshidan ishlab chiqaruvchini taxmin qilish mumkin.",
      },
    ],
    diagramCaption:
      "Skaner to‘rtta manzilga so‘rov yuboradi. .10 va .101 javob beradi, .55 va .200 jim qoladi.",
    why: [
      "Nima borligini bilmasangiz, uni himoya qila olmaysiz. Administrator skaner yordamida tarmoqdagi unutilgan server yoki begona qurilmani topadi.",
      "Pentest ham shu qadamdan boshlanadi: mutaxassis avval ruxsat berilgan hududda nimalar borligini aniqlaydi.",
    ],
    defense: [
      "Qurilmalar ro‘yxatini yuriting va uni skaner natijasi bilan muntazam solishtiring.",
      "Mehmonlar uchun Wi-Fi’ni ichki tarmoqdan ajrating.",
      "Bitta manzildan ko‘plab hostlarga ketgan so‘rovlarni kuzatadigan tizim (IDS) o‘rnating.",
    ],
    example: {
      intro:
        "O‘z kompyuteringizdagi virtual laboratoriya tarmog‘ida Nmap dasturi faol qurilmalarni qidiradi. -sn parametri “portlarga tegma, faqat hostlarni top” degani.",
      lines: [
        { kind: "cmd", text: "nmap -sn 192.168.56.0/24" },
        { kind: "out", text: "Nmap scan report for 192.168.56.10" },
        { kind: "out", text: "Host is up (0.00041s latency)." },
        { kind: "out", text: "Nmap scan report for 192.168.56.101" },
        { kind: "out", text: "Host is up (0.00063s latency)." },
        { kind: "out", text: "Nmap done: 256 IP addresses (2 hosts up)" },
      ],
      explanation: [
        "Host is up: qurilma javob berdi, demak u yoqilgan.",
        "Latency: javob kelguncha o‘tgan vaqt. Mahalliy tarmoqda u juda kichik bo‘ladi.",
        "2 hosts up: 256 ta manzildan faqat ikkitasi javob berdi.",
      ],
    },
    tool: { href: "/vositalar#subnet", label: "Subnet kalkulyatorini ochish" },
  },
  {
    slug: "port-skan",
    title: "Port skan",
    summary: "Qurilmada qaysi xizmatlar ulanishni kutayotganini bilish.",
    what: [
      "Port qurilmadagi xizmatning raqamlangan eshigi. Bitta IP manzilda 0 dan 65535 gacha TCP port bor va har bir xizmat o‘z portida kutib turadi: veb-sayt odatda 80 va 443-portda, SSH esa 22-portda.",
      "Port skan shu eshiklarning qaysi biri ochiq ekanini tekshiradi. U hech narsani buzib kirmaydi, faqat javobga qaraydi.",
    ],
    how: [
      {
        title: "SYN yuboriladi",
        text: "TCP ulanishi doim SYN paketi bilan boshlanadi. Bu “ulansam bo‘ladimi?” degan savol.",
      },
      {
        title: "SYN-ACK kelsa, port ochiq",
        text: "Xizmat “ha, ulaning” deb javob berdi. Demak, bu portda dastur ishlayapti.",
      },
      {
        title: "RST kelsa, port yopiq",
        text: "Qurilma yoqilgan, lekin bu portda hech qanday dastur kutmayapti.",
      },
      {
        title: "Javob kelmasa, port filtrlangan",
        text: "Odatda paketni firewall to‘sib qolgan. Skaner port ochiq yoki yopiqligini aniq ayta olmaydi.",
      },
    ],
    diagramCaption:
      "Uch xil holat: SYN-ACK javobi ochiq portni, RST yopiq portni, jimlik esa filtrlangan portni bildiradi.",
    why: [
      "Har bir ochiq port tashqaridan kelish mumkin bo‘lgan yo‘l. Keraksiz ochiq port ortida ko‘pincha yangilanmagan yoki unutilgan dastur turadi.",
      "Administrator o‘z serverini tekshirib, tashqariga faqat kerakli xizmatlar chiqqaniga ishonch hosil qiladi.",
    ],
    defense: [
      "Ishlatilmaydigan xizmatlarni o‘chiring.",
      "Firewall’da hammasini yoping, faqat kerakli portlarga ruxsat bering.",
      "Ma’lumotlar bazasi portini (3306, 5432) internetga ochmang.",
      "Serverni tashqaridan muntazam tekshirib, natijani avvalgisi bilan solishtiring.",
    ],
    example: {
      intro:
        "Laboratoriyadagi o‘quv serverining to‘rtta porti tekshirilmoqda. -p parametri qaysi portlarni tekshirishni bildiradi.",
      lines: [
        { kind: "cmd", text: "nmap -p 22,80,443,3306 192.168.56.101" },
        { kind: "out", text: "PORT     STATE    SERVICE" },
        { kind: "out", text: "22/tcp   open     ssh" },
        { kind: "out", text: "80/tcp   open     http" },
        { kind: "out", text: "443/tcp  closed   https" },
        { kind: "out", text: "3306/tcp filtered mysql" },
      ],
      explanation: [
        "open: 22 va 80-portda xizmat ishlayapti va ulanishni qabul qiladi.",
        "closed: 443-portda hech narsa yo‘q. Demak, sayt HTTPS’siz ishlayapti va buni tuzatish kerak.",
        "filtered: 3306-portni firewall to‘sgan. Ma’lumotlar bazasi uchun bu to‘g‘ri holat.",
      ],
    },
  },
  {
    slug: "dns",
    title: "DNS",
    summary: "Domen nomi IP manzilga qanday aylanishi va bu yo‘lni kim egallashi mumkinligi.",
    what: [
      "DNS (Domain Name System) domen nomini IP manzilga aylantiradi. Odam yandex.com degan nomni eslab qoladi, kompyuter esa 77.88.44.242 kabi manzilga ulanadi. DNS shu ikkalasini bog‘lagani uchun uni internetning telefon kitobi deyishadi.",
      "Bu kitob bitta joyda turmaydi, u pog‘onalarga bo‘lingan. Tepada root serverlar, ularning ostida .com yoki .uz kabi zonalar (TLD), eng pastda domenning o‘z serveri, ya’ni autoritativ server turadi. Kitobdagi yozuvlar (record) turlicha: A — IPv4 manzil, AAAA — IPv6 manzil, CNAME — boshqa nomga havola, MX — pochta serveri, TXT — erkin matn, NS — domenga javob beradigan serverlar.",
    ],
    how: [
      {
        title: "Avval kesh tekshiriladi",
        text: "Brauzer va operatsion tizim bu nomni yaqinda so‘ragan bo‘lsa, javob xotirada (cache) turadi. Unda so‘rov kompyuterdan tashqariga chiqmaydi.",
      },
      {
        title: "So‘rov resolverga boradi",
        text: "Resolver javobni siz uchun qidirib topadigan server. Uni odatda provayder beradi, 1.1.1.1 yoki 8.8.8.8 kabi ochiq xizmatni tanlash ham mumkin.",
      },
      {
        title: "Resolver root serverdan so‘raydi",
        text: "Root server IP manzilni bilmaydi, lekin .com zonasiga qaysi serverlar javob berishini aytadi.",
      },
      {
        title: "Keyin TLD serverdan so‘raydi",
        text: ".com serveri yandex.com domeni qaysi autoritativ serverlarda turganini ko‘rsatadi.",
      },
      {
        title: "Autoritativ server aniq javob beradi",
        text: "Domen egasi yozuvlarni aynan shu serverda saqlaydi, shuning uchun oxirgi so‘z uniki: “yandex.com manzili 77.88.44.242”.",
      },
      {
        title: "Javob qaytadi va keshlanadi",
        text: "Har bir javobda TTL bor: uni necha soniya xotirada saqlash mumkinligi. Shu vaqt tugaguncha resolver xuddi shu savolni qayta bermaydi.",
      },
    ],
    diagramCaption:
      "Brauzer nomni resolverga beradi. Resolver navbat bilan root, .com va autoritativ serverdan so‘raydi, topilgan IP manzilni brauzerga qaytaradi.",
    why: [
      "Foydalanuvchi qaysi serverga tushishini DNS hal qiladi. Javobni soxtalashtirgan (DNS spoofing) yoki domen sozlamasini egallagan (DNS hijacking) odam manzilni to‘g‘ri yozgan foydalanuvchini ham o‘z serveriga olib boradi. Eng og‘iri domen sotib olingan joydagi (registrar) akkauntning o‘g‘irlanishi: sayt ham, pochta ham birdaniga begona qo‘lga o‘tadi.",
      "DNS yozuvlari ochiq, ularni istagan odam so‘rab ko‘ra oladi. Pentest boshida shu yo‘l bilan test, dev yoki vpn kabi subdomenlar topiladi. Ular orasida unutilgan, yangilanmagan serverlar ko‘p uchraydi.",
    ],
    defense: [
      "Registrar akkauntida ikki bosqichli kirishni (2FA) va transfer lock’ni yoqing, shunda parol o‘g‘irlansa ham, domenni olib ketib bo‘lmaydi.",
      "DNSSEC’ni yoqing: javoblarga raqamli imzo qo‘yiladi va soxta javob rad etiladi.",
      "CAA yozuvida domeningizga qaysi sertifikat markazi (CA) sertifikat bera olishini ko‘rsating.",
      "Sertifikat monitoringini yoqing: domeningiz yoki unga o‘xshash nom uchun yangi sertifikat chiqsa, darhol xabar olasiz.",
    ],
    example: {
      intro:
        "dig dasturi DNS serverga so‘rov yuboradi. +short parametri tafsilotlarni tashlab, faqat javobning o‘zini chiqaradi.",
      lines: [
        { kind: "cmd", text: "dig yandex.com A +short" },
        { kind: "out", text: "77.88.44.242" },
        { kind: "out", text: "5.255.255.242" },
        { kind: "cmd", text: "dig yandex.com MX +short" },
        { kind: "out", text: "10 mx.yandex.net." },
      ],
      explanation: [
        "A: domenning IP manzili. Ikkita qator chiqdi, demak sayt ikkita manzilda javob beradi.",
        "MX: domenning pochta serveri. Oldidagi 10 navbatni bildiradi: server bir nechta bo‘lsa, soni kichigi birinchi sinaladi.",
        "mx.yandex.net. oxiridagi nuqta xato emas, u nom to‘liq yozilganini bildiradi.",
        "Javob TTL bilan keshlanadi. Shuning uchun yozuv o‘zgartirilgandan keyin ham eski manzil bir muddat ko‘rinib turishi mumkin.",
      ],
    },
    tool: { href: "/lookalike", label: "Lookalike domenlarni tekshirish" },
  },
  {
    slug: "http-sorovlar",
    title: "HTTP so‘rovlar",
    summary: "Brauzer va server o‘zaro qanday gaplashishi.",
    what: [
      "HTTP brauzer va veb-server gaplashadigan til. Sahifa ochganingizda brauzer so‘rov yuboradi, server esa javob qaytaradi. Bitta sahifa ochilishida bunday almashuv o‘nlab marta bo‘ladi.",
      "HTTP’ning o‘zi oddiy matn, uni yo‘lda istagan odam o‘qiy oladi. HTTPS shu gaplashuvni shifrlaydi, shuning uchun parol va shaxsiy ma’lumot faqat HTTPS orqali yuborilishi kerak.",
    ],
    how: [
      {
        title: "Brauzer so‘rov yuboradi",
        text: "So‘rovda metod (GET ma’lumot oladi, POST yuboradi), manzil va sarlavhalar (headers) bo‘ladi.",
      },
      {
        title: "Server so‘rovni ko‘rib chiqadi",
        text: "Kerakli sahifani topadi, foydalanuvchining ruxsatini tekshiradi va javob tayyorlaydi.",
      },
      {
        title: "Javob status kodi bilan qaytadi",
        text: "200 hammasi joyida, 301 manzil o‘zgargan, 403 ruxsat yo‘q, 404 topilmadi, 500 serverda xato degani.",
      },
      {
        title: "Brauzer sahifani ko‘rsatadi",
        text: "Javob sarlavhalaridagi xavfsizlik qoidalariga amal qiladi, so‘ng HTML’ni ekranga chizadi.",
      },
    ],
    diagramCaption:
      "Brauzer serverga GET so‘rovini yuboradi, server esa 200 OK kodi va HTML sahifani qaytaradi.",
    why: [
      "Veb-saytlardagi zaifliklarning ko‘pi so‘rov ichidagi ma’lumotga ortiqcha ishonishdan kelib chiqadi. Foydalanuvchi so‘rovning istalgan qismini o‘zgartira oladi, shuning uchun server har bir qiymatni o‘zi tekshirishi shart.",
      "Sarlavhalar sayt qanday himoyalanganini ham ko‘rsatadi. Tajribali odam bir necha qatorga qarab yetishmayotgan himoyani topadi.",
    ],
    defense: [
      "Saytni faqat HTTPS orqali ishlating va HSTS sarlavhasini yoqing.",
      "Kiritilgan har bir ma’lumotni serverda tekshiring, brauzerdagi tekshiruv yetarli emas.",
      "Content-Security-Policy sarlavhasi bilan begona skriptlarni cheklang.",
      "Sessiya cookie’lariga HttpOnly, Secure va SameSite belgilarini qo‘ying.",
    ],
    example: {
      intro:
        "curl dasturi terminaldan HTTP so‘rov yuboradi. -I parametri sahifaning o‘zini emas, faqat javob sarlavhalarini so‘raydi.",
      lines: [
        { kind: "cmd", text: "curl -I http://192.168.56.101" },
        { kind: "out", text: "HTTP/1.1 200 OK" },
        { kind: "out", text: "Server: Apache/2.2.8 (Ubuntu)" },
        { kind: "out", text: "X-Powered-By: PHP/5.2.4" },
        { kind: "out", text: "Content-Type: text/html" },
      ],
      explanation: [
        "200 OK: sahifa bor va u muvaffaqiyatli qaytdi.",
        "Server va X-Powered-By: server dastur versiyasini oshkor qilyapti. Bu versiyalar juda eski.",
        "Content-Security-Policy ko‘rinmayapti, demak begona skriptlarga cheklov qo‘yilmagan.",
        "Manzil http:// bilan boshlangan: ma’lumot shifrlanmaydi. HSTS ham faqat HTTPS yoqilgandan keyin ishlaydi.",
      ],
    },
    tool: { href: "/vositalar#encoder", label: "URL encoder’ni ochish" },
  },
  {
    slug: "tls",
    title: "TLS va HTTPS",
    summary: "Brauzer bilan sayt orasidagi aloqa qanday shifrlanadi va qulf belgisi nimani anglatadi.",
    what: [
      "TLS (Transport Layer Security) ikki dastur orasidagi aloqani shifrlaydigan protokol. HTTPS esa TLS ichidan o‘tadigan oddiy HTTP: so‘rov va javob o‘sha-o‘sha, lekin yo‘ldagi odam ularni o‘qiy ham, o‘zgartira ham olmaydi.",
      "Shifrlashdan oldin brauzer kim bilan gaplashayotganini bilishi kerak. Buning uchun server sertifikat ko‘rsatadi: unda domen nomi, ochiq kalit va amal qilish muddati yozilgan. Sertifikatni sertifikat markazi (Certificate Authority, CA) imzolaydi. Ishonchli CA’lar ro‘yxati brauzerda oldindan bor.",
    ],
    how: [
      {
        title: "Brauzer ClientHello yuboradi",
        text: "Unda brauzer biladigan TLS versiyalari va shifrlash usullari yoziladi. Sayt nomi ham qo‘shiladi, bu SNI (Server Name Indication) deb ataladi.",
      },
      {
        title: "Server ServerHello va sertifikat bilan javob beradi",
        text: "Server ikkalasi ham biladigan usulni tanlaydi va o‘zini tanishtirish uchun sertifikatini yuboradi.",
      },
      {
        title: "Brauzer sertifikatni tekshiradi",
        text: "Uchta savolga javob qidiradi: uni ishonchli CA imzolaganmi, muddati o‘tmaganmi va manzildagi domen sertifikatning SAN ro‘yxatida bormi? Bittasi to‘g‘ri kelmasa, ogohlantirish chiqadi.",
      },
      {
        title: "Umumiy kalit kelishiladi",
        text: "ECDHE usulida tomonlar bir-biriga faqat ochiq qismni yuboradi va bir xil kalitni har biri o‘zida hisoblaydi. Kalitning o‘zi tarmoqdan o‘tmaydi. TLS 1.3 bu qismni birinchi xabarlarga qo‘shib yuboradi, shuning uchun tezroq ulanadi.",
      },
      {
        title: "Shifrlangan kanal ochiladi",
        text: "Shundan keyingi hamma HTTP so‘rov va javob shu kalit bilan shifrlanadi. Har bir yangi ulanish uchun kalit ham yangi bo‘ladi.",
      },
    ],
    diagramCaption:
      "Brauzer ClientHello yuboradi, server ServerHello va sertifikat bilan javob beradi. Kalit kelishilgandan keyin HTTP so‘rov va javob shifrlangan kanal ichida yuradi.",
    why: [
      "HTTP ochiq matnda yuradi. Kafedagi Wi-Fi’ga ulangan boshqa odam parolni o‘qib olishi yoki sahifaga o‘z kodini qo‘shib yuborishi mumkin. TLS uchta narsa beradi: maxfiylik (begona o‘qiy olmaydi), yaxlitlik (yo‘lda o‘zgargani darhol bilinadi) va serverning haqiqiyligi.",
      "Qulf belgisi esa faqat shu domen bilan aloqa himoyalanganini bildiradi. U brendni isbotlamaydi: fishing sayt ham bepul sertifikat oladi va unda ham qulf turadi. Shuning uchun manzil qatoridagi domenni o‘zingiz o‘qib tekshiring.",
    ],
    defense: [
      "HSTS sarlavhasini yoqing, shunda brauzer saytga HTTP orqali ulanmaydi.",
      "Eskirgan TLS 1.0 va 1.1 ni o‘chiring, faqat 1.2 va 1.3 qolsin.",
      "Sertifikatni muddati tugashidan oldin yangilang. Eng ishonchlisi avtomatik yangilash.",
      "Sertifikat monitoringini yoqing: domeningizga siz so‘ramagan sertifikat chiqsa, darhol bilasiz.",
      "Ichki tarmoqdagi xizmatlarda ham TLS ishlating: ichkariga kirgan begona trafikni o‘qiy olmasin.",
    ],
    example: {
      intro: "Natija taxminiy ko‘rinishda, sanalar saytning hozirgi sertifikatiga bog‘liq.",
      lines: [
        {
          kind: "cmd",
          text: "openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates",
        },
        { kind: "out", text: "subject=CN = example.com" },
        { kind: "out", text: "issuer=C = US, O = DigiCert Inc, CN = DigiCert TLS RSA SHA256 2020 CA1" },
        { kind: "out", text: "notBefore=Jan 15 00:00:00 2025 GMT" },
        { kind: "out", text: "notAfter=Feb 16 23:59:59 2026 GMT" },
      ],
      explanation: [
        "subject: sertifikat qaysi domenga berilgani. Domenlarning to‘liq ro‘yxati SAN maydonida turadi, brauzer aynan o‘sha ro‘yxatga qaraydi.",
        "issuer: sertifikatni imzolagan CA, bu yerda DigiCert.",
        "notBefore va notAfter: amal qilish muddati. U o‘tib ketsa, brauzer saytni ogohlantirish bilan to‘sadi.",
        "-servername (SNI): bitta IP manzilda ko‘p sayt turganda server qaysi sertifikatni yuborishni shu nomdan biladi.",
        "Qulf belgisi faqat CA zanjiriga ishonishga tayanadi. Sayt egasining niyatini hech kim tekshirmaydi.",
      ],
    },
    tool: { href: "/vositalar#cert", label: "Sertifikat tahlilchisini ochish" },
  },
  {
    slug: "enumeration",
    title: "Enumeration",
    summary: "Topilgan xizmatlar haqida batafsil ma’lumot yig‘ish.",
    what: [
      "Enumeration topilgan xizmatlarni birma-bir o‘rganib, ular haqida aniq ma’lumot yig‘ish bosqichi: dastur nomi, versiyasi, sozlamalari, ochiq papkalari.",
      "Port skan “bu yerda eshik bor” desa, enumeration “eshik qanaqa, qulfi qaysi modelda, qachon o‘rnatilgan” degan savollarga javob beradi.",
    ],
    how: [
      {
        title: "Ochiq portlar olinadi",
        text: "Oldingi bosqichdagi ro‘yxat asos bo‘ladi. Masalan, 21, 22 va 80-port ochiq.",
      },
      {
        title: "Xizmatning o‘zidan so‘raladi",
        text: "Ko‘p dasturlar ulanish paytida o‘zini tanishtiradi. Bu xabar banner deb ataladi va unda ko‘pincha versiya yozilgan bo‘ladi.",
      },
      {
        title: "Versiya ma’lum zaifliklar bilan solishtiriladi",
        text: "Oshkor qilingan zaifliklar CVE bazasida raqam bilan saqlanadi. Eski versiya bo‘lsa, unga tegishli yozuvlar topiladi.",
      },
      {
        title: "Topilmalar hisobotga yoziladi",
        text: "Pentest natijasi hisobot: nima topildi, qanchalik xavfli va qanday tuzatiladi.",
      },
    ],
    diagramCaption:
      "Ma’lumot bosqichma-bosqich aniqlashadi: hostdan portga, portdan xizmat va versiyaga, oxirida tuzatish tavsiyasiga.",
    why: [
      "Aniq ma’lumotsiz xulosa taxmin bo‘lib qoladi. “80-port ochiq” degan gap kam narsa beradi, “Apache 2.2.8 ishlayapti, uni yangilash kerak” degani esa aniq vazifa.",
      "Himoyachi ham xuddi shu usul bilan o‘z tizimida nimani birinchi yangilash kerakligini tanlaydi.",
    ],
    defense: [
      "Dasturlarni o‘z vaqtida yangilang. Eng katta foyda shundan keladi.",
      "Banner va sarlavhalardan versiya raqamini olib tashlang.",
      "Standart loginlarni (admin/admin kabi) darhol almashtiring.",
      "Boshqaruv paneliga faqat ichki tarmoq yoki VPN orqali kirishga ruxsat bering.",
    ],
    example: {
      intro:
        "Metasploitable — ataylab zaif qilib tayyorlangan o‘quv serveri. -sV parametri ochiq portlardagi dasturlarning versiyasini aniqlaydi.",
      lines: [
        { kind: "cmd", text: "nmap -sV -p 21,22,80 192.168.56.101" },
        { kind: "out", text: "PORT   STATE SERVICE VERSION" },
        { kind: "out", text: "21/tcp open  ftp     vsftpd 2.3.4" },
        { kind: "out", text: "22/tcp open  ssh     OpenSSH 4.7p1 Debian" },
        { kind: "out", text: "80/tcp open  http    Apache httpd 2.2.8" },
      ],
      explanation: [
        "vsftpd 2.3.4: 2011-yilda bu versiyaning tarqatilgan fayliga yashirin kirish yo‘li qo‘shib qo‘yilgani aniqlangan (CVE-2011-2523).",
        "OpenSSH 4.7p1 va Apache 2.2.8: 2007–2008-yillarda chiqqan, hozir qo‘llab-quvvatlanmaydi.",
        "Hisobotdagi xulosa: uchala xizmatni yangilash, FTP o‘rniga SFTP ishlatish.",
      ],
    },
  },
  {
    slug: "hashing",
    title: "Hashing",
    summary: "Ma’lumotdan orqaga qaytmaydigan “barmoq izi” olish.",
    what: [
      "Hash funksiya istalgan hajmdagi ma’lumotni bir xil uzunlikdagi qatorga aylantiradi. SHA-256 bitta harfdan ham, butun kinodan ham 64 ta belgi hosil qiladi.",
      "Hash shifrlash emas. Uni orqaga qaytaradigan kalit yo‘q: hashdan asl matnni hisoblab chiqarib bo‘lmaydi, faqat turli matnlarni sinab, mos kelganini qidirish mumkin.",
    ],
    how: [
      {
        title: "Matn baytlarga aylanadi",
        text: "Kompyuter harflar bilan emas, sonlar bilan ishlaydi. “salom” so‘zi 5 ta bayt bo‘ladi.",
      },
      {
        title: "Baytlar bloklarga bo‘linadi",
        text: "SHA-256 ma’lumotni 64 baytlik bloklarga ajratadi va oxirgi blokni to‘ldiradi.",
      },
      {
        title: "Bloklar ko‘p marta aralashtiriladi",
        text: "Har bir blok 64 raunddan o‘tadi. Natija oldingi bloklarga ham bog‘liq bo‘ladi.",
      },
      {
        title: "Yakuniy hash chiqadi",
        text: "Bir xil matn doim bir xil hash beradi. Bitta harf o‘zgarsa, hash butunlay boshqacha bo‘ladi.",
      },
    ],
    diagramCaption:
      "“salom” va “Salom” faqat bitta harf bilan farq qiladi, lekin SHA-256 natijalari umuman o‘xshamaydi.",
    why: [
      "Saytlar parolning o‘zini emas, hashini saqlashi kerak. Shunda baza o‘g‘irlansa ham, parollar ochiq ko‘rinib qolmaydi.",
      "Yuklab olingan fayl yo‘lda o‘zgarmaganini ham hash bilan tekshiradi: sayt bergan hash siznikiga teng bo‘lsa, fayl o‘sha faylning o‘zi.",
    ],
    defense: [
      "Parol uchun Argon2id, scrypt yoki bcrypt ishlating. SHA-256 juda tez, shuning uchun parolni sinab topishni osonlashtiradi.",
      "Har bir parolga tasodifiy qo‘shimcha (salt) qo‘shing. Shunda bir xil parollarning hashi har xil bo‘ladi.",
      "Himoya uchun MD5 va SHA-1 ishlatmang: ularda ikki xil ma’lumotdan bir xil hash olish usuli topilgan.",
    ],
    example: {
      intro:
        "Linux terminalida bitta harfi farq qiladigan ikki so‘zning hashi olinadi. Xuddi shu natijani saytdagi hash kalkulyatorida ham ko‘rasiz.",
      lines: [
        { kind: "cmd", text: "printf 'salom' | sha256sum" },
        { kind: "out", text: "038f270ca678c66f5bf393f958e8eebcf98b049e5a0d32a69cabf46b576cabbf  -" },
        { kind: "cmd", text: "printf 'Salom' | sha256sum" },
        { kind: "out", text: "441f71d48aacacdc18293201da2bfda40a421c4f93d8e509fcd2d0440b007b46  -" },
      ],
      explanation: [
        "Ikkala natija ham 64 ta belgi, matn uzunligi bunga ta’sir qilmaydi.",
        "Faqat “s” harfi kattalashdi, lekin hash butunlay o‘zgardi. Bu ko‘chki effekti (avalanche effect) deyiladi.",
        "printf ishlatilgani bejiz emas: echo matn oxiriga yangi qator belgisini qo‘shadi va hash boshqacha chiqadi.",
      ],
    },
    tool: { href: "/vositalar#hash", label: "Hash kalkulyatorini ochish" },
  },
  {
    slug: "encoding",
    title: "Encoding",
    summary: "Ma’lumotni boshqa ko‘rinishda yozish va uning shifrlashdan farqi.",
    what: [
      "Encoding (kodlash) ma’lumotni boshqa tizim to‘g‘ri qabul qiladigan ko‘rinishga o‘tkazadi. Masalan, rasmni faqat matn qabul qiladigan joydan o‘tkazish uchun Base64 ishlatiladi.",
      "Kodlash himoya emas. Unda maxfiy kalit yo‘q, shuning uchun kodlangan matnni istagan odam bir soniyada asliga qaytaradi. Maxfiylik uchun shifrlash (encryption) kerak.",
    ],
    how: [
      {
        title: "Matn baytlarga aylanadi",
        text: "“Hi!” matni uchta bayt: 48, 69, 21 (hex ko‘rinishida).",
      },
      {
        title: "Bitlar qayta guruhlanadi",
        text: "Uch bayt 24 bit bo‘ladi. Base64 ularni 6 bitdan to‘rtta guruhga bo‘ladi.",
      },
      {
        title: "Har bir guruhga belgi qo‘yiladi",
        text: "6 bit 64 xil qiymat beradi va har biriga bitta belgi mos keladi: A–Z, a–z, 0–9, + va /.",
      },
      {
        title: "Kerak bo‘lsa, oxiri to‘ldiriladi",
        text: "Baytlar soni uchga bo‘linmasa, oxiriga = belgisi qo‘yiladi. Shuning uchun Base64 matn ko‘pincha = bilan tugaydi.",
      },
    ],
    diagramCaption:
      "“Hi!” matnidagi 24 bit 6 bitdan to‘rt guruhga bo‘linadi va Base64’da SGkh bo‘lib chiqadi.",
    why: [
      "Base64, URL va Hex veb-ilovalarda har qadamda uchraydi: havolalarda, tokenlarda, sertifikatlarda. Ularni ko‘zdan tanish ma’lumot qayerda yurganini tushunishga yordam beradi.",
      "Dasturchilar ba’zan parolni Base64’ga o‘girib, uni himoyalangan deb o‘ylaydi. Bu keng tarqalgan va xavfli xato.",
    ],
    defense: [
      "Parol yoki kalitni kodlangan holda ham kod ichida saqlamang.",
      "Maxfiy ma’lumot uchun shifrlash, parol uchun Argon2id kabi hash ishlating.",
      "JWT tokenining ichiga maxfiy narsa yozmang: odatda uning mazmuni faqat Base64 bilan kodlangan bo‘ladi.",
      "Kiritilgan ma’lumotni avval decode qiling, keyin tekshiring. Aks holda kodlangan zararli matn tekshiruvdan o‘tib ketadi.",
    ],
    example: {
      intro: "Matn Base64’ga o‘giriladi va hech qanday kalitsiz asliga qaytariladi.",
      lines: [
        { kind: "cmd", text: "printf 'salom' | base64" },
        { kind: "out", text: "c2Fsb20=" },
        { kind: "cmd", text: "printf 'c2Fsb20=' | base64 -d" },
        { kind: "out", text: "salom" },
      ],
      explanation: [
        "5 bayt uchga bo‘linmaydi, shuning uchun natija oxirida bitta = turibdi.",
        "Qaytarish uchun parol so‘ralmadi. Base64 hech narsani yashirmasligining isboti shu.",
        "“salom” URL kodlashda o‘zgarmaydi, hex’da esa 73 61 6c 6f 6d bo‘ladi.",
      ],
    },
    tool: { href: "/vositalar#encoder", label: "Encoder’ni ochish" },
  },
];

export const getLesson = (slug: string) =>
  lessons.find((lesson) => lesson.slug === slug);
