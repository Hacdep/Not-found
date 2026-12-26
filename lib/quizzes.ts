// lib/quizzes.ts
// Dars oxiridagi testlar. Har bir savolning javobi shu darsning matnida bor.
import type { LessonSlug } from "./lessonSlugs.ts";

export type QuizQuestion = {
  question: string;
  options: string[];
  /** To‘g‘ri variantning options ichidagi o‘rni, 0 dan boshlanadi. */
  answer: number;
  explanation: string;
};

export const quizzes: Record<LessonSlug, QuizQuestion[]> = {
  "tarmoq-skaneri": [
    {
      question: "Tarmoq skaneri natijasida nima chiqadi?",
      options: [
        "Faol qurilmalar ro‘yxati",
        "Qurilmalarning parollari",
        "Dasturlar va ularning versiyalari",
      ],
      answer: 0,
      explanation:
        "Skaner har bir manzilga so‘rov yuboradi va javob berganlarini ro‘yxatga oladi. Dastur versiyalari keyingi bosqichda, enumeration paytida aniqlanadi.",
    },
    {
      question: "Manzil so‘rovga javob bermadi. Bundan nima deyish mumkin?",
      options: [
        "Bu manzilda qurilma yo‘qligi aniq",
        "Qurilma o‘chiq yoki so‘rovni firewall to‘sgan",
        "Qurilmaning tarmoq kartasi buzilgan",
      ],
      answer: 1,
      explanation:
        "Jimlik aniq javob emas. Uydagi odam eshikni ochmagan bo‘lishi mumkin, xuddi shunday firewall ham so‘rovni jimgina to‘sadi.",
    },
    {
      question: "nmap buyrug‘idagi -sn parametri nimani bildiradi?",
      options: [
        "Hamma portni tekshir",
        "Dasturlarning versiyasini aniqla",
        "Portlarga tegma, faqat hostlarni top",
        "Natijani faylga yoz",
      ],
      answer: 2,
      explanation: "-sn bilan Nmap faqat qaysi qurilmalar yoqilganini aniqlaydi, portlarni tekshirmaydi.",
    },
  ],
  "port-skan": [
    {
      question: "SYN paketiga SYN-ACK javobi keldi. Port qanday holatda?",
      options: ["Yopiq", "Filtrlangan", "Ochiq"],
      answer: 2,
      explanation:
        "SYN-ACK “ha, ulaning” degani: portda dastur ishlayapti. Yopiq port RST qaytaradi, filtrlangani esa jim turadi.",
    },
    {
      question: "Natijada “3306/tcp filtered mysql” yozuvi chiqdi. Bu nimani anglatadi?",
      options: [
        "Portga borgan paketni firewall to‘sgan",
        "MySQL o‘chirib qo‘yilgan, port yopiq",
        "Port ochiq, lekin parol so‘rayapti",
      ],
      answer: 0,
      explanation:
        "Javob kelmasa, skaner portni filtered deb belgilaydi. Ma’lumotlar bazasi uchun bu to‘g‘ri holat: u internetdan ko‘rinmasligi kerak.",
    },
    {
      question: "Firewall’ni qanday sozlash to‘g‘ri?",
      options: [
        "Hammasini ochiq qoldirib, trafikni kuzatib borish",
        "Hammasini yopib, faqat kerakli portlarga ruxsat berish",
        "Faqat ma’lumotlar bazasi portlarini ochish",
      ],
      answer: 1,
      explanation:
        "Har bir ochiq port tashqaridan kelish mumkin bo‘lgan yo‘l. Shuning uchun boshida hammasi yopiladi, keyin faqat keraklisi ochiladi.",
    },
  ],
  dns: [
    {
      question: "DNS’ning asosiy vazifasi nima?",
      options: [
        "Brauzer bilan sayt orasidagi aloqani shifrlash",
        "Domen nomini IP manzilga aylantirish",
        "Zararli saytlarni to‘sish",
      ],
      answer: 1,
      explanation:
        "Odam nomni eslab qoladi, kompyuter esa IP manzilga ulanadi. DNS shu ikkalasini bog‘laydi.",
    },
    {
      question: "Domen egasi yozuvlarni qaysi serverda saqlaydi?",
      options: ["Root serverda", "TLD serverda", "Resolverda", "Autoritativ serverda"],
      answer: 3,
      explanation:
        "Root va TLD serverlar faqat keyingi manzilni ko‘rsatadi, resolver esa siz uchun qidiradi. Aniq javob domenning autoritativ serveridan keladi.",
    },
    {
      question: "Yozuv o‘zgartirildi, lekin ba’zi foydalanuvchilar hali eski manzilni ko‘ryapti. Nega?",
      options: [
        "Eski javob TTL tugaguncha keshda turadi",
        "Domenning muddati tugagan",
        "Root serverlar hali yangilanmagan",
      ],
      answer: 0,
      explanation:
        "TTL javobni necha soniya xotirada saqlash mumkinligini bildiradi. Shu vaqt o‘tmaguncha resolver savolni qayta bermaydi.",
    },
  ],
  "http-sorovlar": [
    {
      question: "404 status kodi nimani bildiradi?",
      options: [
        "Serverda xato yuz berdi",
        "Sahifani ko‘rishga ruxsat yo‘q",
        "So‘ralgan narsa topilmadi",
        "Manzil o‘zgargan",
      ],
      answer: 2,
      explanation: "Topilmasa 404, ruxsat bo‘lmasa 403, manzil o‘zgargan bo‘lsa 301, serverda xato bo‘lsa 500 qaytadi.",
    },
    {
      question: "Nega server kelgan har bir qiymatni o‘zi tekshirishi shart?",
      options: [
        "Foydalanuvchi so‘rovning istalgan qismini o‘zgartira oladi",
        "Brauzerdagi tekshiruv juda sekin ishlaydi",
        "HTTPS yo‘lda ma’lumotni o‘zgartirib yuboradi",
      ],
      answer: 0,
      explanation:
        "Brauzerdagi tekshiruvni chetlab o‘tib, so‘rovni qo‘lda yuborish mumkin. Shuning uchun u qulaylik beradi, himoya emas.",
    },
    {
      question: "Begona skriptlarni qaysi sarlavha cheklaydi?",
      options: ["Content-Type", "Content-Security-Policy", "X-Powered-By"],
      answer: 1,
      explanation:
        "Content-Security-Policy brauzerga skriptlarni qayerdan yuklash mumkinligini aytadi. X-Powered-By esa faqat server dasturini oshkor qiladi.",
    },
  ],
  tls: [
    {
      question: "Brauzer sertifikatda nimani tekshiradi?",
      options: [
        "Faqat domen nomini",
        "Sayt egasining niyatini",
        "CA imzosi, muddat va domenni",
      ],
      answer: 2,
      explanation:
        "Uchalasi ham to‘g‘ri kelishi kerak, bittasi mos kelmasa brauzer ogohlantiradi. Sayt egasining niyatini esa hech kim tekshirmaydi.",
    },
    {
      question: "Manzil qatorida qulf belgisi turibdi. Bu nimani bildiradi?",
      options: [
        "Shu domen bilan aloqa himoyalangan",
        "Sayt haqiqatan ham shu brendniki",
        "Saytda zararli dastur yo‘q",
      ],
      answer: 0,
      explanation:
        "Fishing sayt ham bepul sertifikat oladi va unda ham qulf turadi. Domenni o‘zingiz o‘qib tekshirishingiz kerak.",
    },
    {
      question: "ECDHE usulida umumiy kalit qanday hosil bo‘ladi?",
      options: [
        "Server uni sertifikat ichida yuboradi",
        "Har bir tomon uni o‘zida hisoblaydi",
        "Uni sertifikat markazi (CA) beradi",
      ],
      answer: 1,
      explanation:
        "Tomonlar bir-biriga faqat ochiq qismni yuboradi va bir xil kalitni alohida hisoblaydi. Kalitning o‘zi tarmoqdan o‘tmaydi.",
    },
  ],
  enumeration: [
    {
      question: "Banner nima?",
      options: [
        "Dastur ulanish paytida o‘zi haqida yuboradigan xabar",
        "Firewall to‘sgan portlar ro‘yxati",
        "Pentest hisobotining birinchi sahifasi",
      ],
      answer: 0,
      explanation: "Banner’da ko‘pincha dastur nomi va versiyasi yozilgan bo‘ladi, shuning uchun versiyani undan olib tashlash tavsiya qilinadi.",
    },
    {
      question: "Enumeration port skandan nimasi bilan farq qiladi?",
      options: [
        "Tarmoqdagi yoqilgan qurilmalarni sanaydi",
        "Topilgan zaifliklarni o‘zi tuzatadi",
        "Xizmatning nomi, versiyasi va sozlamalarini aniqlaydi",
      ],
      answer: 2,
      explanation:
        "Port skan “bu yerda eshik bor” deydi. Enumeration esa bu eshik qanaqa ekanini aniqlaydi.",
    },
    {
      question: "Juda eski versiya topildi. Hisobotga nima yoziladi?",
      options: [
        "Faqat port raqami",
        "Nima topilgani, xavfi va qanday tuzatilishi",
        "Hech narsa, chunki xizmat ishlab turibdi",
      ],
      answer: 1,
      explanation:
        "“80-port ochiq” degan gap kam narsa beradi. “Apache 2.2.8 ishlayapti, uni yangilash kerak” degani esa aniq vazifa.",
    },
  ],
  hashing: [
    {
      question: "SHA-256 natijasi necha belgidan iborat?",
      options: ["Matn uzunligiga bog‘liq", "32 ta", "64 ta", "256 ta"],
      answer: 2,
      explanation: "Bitta harfdan ham, butun kinodan ham 64 ta belgi chiqadi. 256 esa bitlar soni.",
    },
    {
      question: "Parolni saqlash uchun qaysi biri mos?",
      options: ["MD5", "SHA-256", "Base64", "Argon2id"],
      answer: 3,
      explanation:
        "Argon2id ataylab sekin ishlaydi va parolni sinab topishni qiyinlashtiradi. SHA-256 juda tez, MD5 eskirgan, Base64 esa umuman hash emas.",
    },
    {
      question: "Parolga salt nima uchun qo‘shiladi?",
      options: [
        "Bir xil parollarning hashi har xil bo‘lishi uchun",
        "Hashni asl parolga qaytarish uchun",
        "Hashni qisqaroq qilish uchun",
      ],
      answer: 0,
      explanation:
        "Salt har bir parolga qo‘shiladigan tasodifiy qiymat. Usiz bir xil parol tanlagan ikki odamning hashi ham bir xil chiqadi.",
    },
  ],
  encoding: [
    {
      question: "Base64 bilan kodlangan matnni kim asliga qaytara oladi?",
      options: ["Faqat maxfiy kaliti bor odam", "Istagan odam", "Hech kim"],
      answer: 1,
      explanation: "Kodlashda maxfiy kalit yo‘q, shuning uchun u himoya emas. Maxfiylik uchun shifrlash kerak.",
    },
    {
      question: "Base64 matn oxiridagi = belgisi nimani bildiradi?",
      options: [
        "Baytlar soni uchga bo‘linmagan, oxiri to‘ldirilgan",
        "Matn parol bilan himoyalangan",
        "Matnning bir qismi yo‘qolgan",
      ],
      answer: 0,
      explanation: "Base64 uch baytni to‘rtta belgiga aylantiradi. Oxirida bayt yetmasa, o‘rni = bilan to‘ldiriladi.",
    },
    {
      question: "JWT token ichiga nimani yozmaslik kerak?",
      options: [
        "Tokenning amal qilish muddatini",
        "Foydalanuvchining raqamini",
        "Parol kabi maxfiy ma’lumotni",
      ],
      answer: 2,
      explanation: "Token mazmuni odatda faqat Base64 bilan kodlangan, uni qo‘lga kiritgan odam bemalol o‘qiydi.",
    },
  ],
};
