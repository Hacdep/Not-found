// lib/site.ts
// Bir nechta sahifada ishlatiladigan havolalar: sayt manzili, navigatsiya va kalkulyatorlar.

/** robots.txt va sitemap.xml uchun. Productionda NEXT_PUBLIC_SITE_URL ni o‘rnatish kerak. */
export const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const navLinks = [
  { href: "/darslar", label: "Darslar" },
  { href: "/toollar", label: "Toollar" },
  { href: "/lookalike", label: "Domen" },
  { href: "/vositalar", label: "Kalkulyatorlar" },
  { href: "/amaliyot", label: "Amaliyot" },
  { href: "/cheatsheet", label: "Qo‘llanma" },
];

export type Tool = {
  id:
    | "subnet"
    | "hash"
    | "encoder"
    | "cert"
    | "jwt"
    | "cvss"
    | "password"
    | "filehash"
    | "mail"
    | "log";
  title: string;
  description: string;
  formats: string[];
};

export const tools: Tool[] = [
  {
    id: "subnet",
    title: "Subnet kalkulyatori",
    description: "IP manzil va niqobdan tarmoq, broadcast va hostlar oralig‘ini hisoblaydi.",
    formats: ["IPv4", "CIDR", "Maska"],
  },
  {
    id: "hash",
    title: "Hash kalkulyatori",
    description: "Matn yozasiz, uning hashi shu zahoti chiqadi.",
    formats: ["MD5", "SHA-1", "SHA-256"],
  },
  {
    id: "encoder",
    title: "Encoder / Decoder",
    description: "Matnni kodlaydi va kodlangan matnni asliga qaytaradi.",
    formats: ["Base64", "URL", "Hex"],
  },
  {
    id: "cert",
    title: "Sertifikat tahlilchisi",
    description: "PEM sertifikatdan domen, muddat va imzo algoritmini o‘qiydi.",
    formats: ["PEM", "X.509"],
  },
  {
    id: "jwt",
    title: "JWT dekoderi",
    description: "JWT tokenining header va payload qismini brauzerda ochadi.",
    formats: ["Base64url", "JSON"],
  },
  {
    id: "cvss",
    title: "CVSS 3.1 kalkulyatori",
    description: "Zaiflik jiddiyligini 8 mezon bo‘yicha hisoblaydi.",
    formats: ["CVSS 3.1", "Vektor"],
  },
  {
    id: "password",
    title: "Parol entropiyasi",
    description: "Parolning entropiyasini hisoblaydi va tasodifiy passphrase yaratadi.",
    formats: ["Entropiya", "Passphrase"],
  },
  {
    id: "filehash",
    title: "Fayl hashi",
    description: "Katta faylning SHA-256 hashini brauzerda hisoblaydi, fayl yuklanmaydi.",
    formats: ["SHA-256", "Fayl"],
  },
  {
    id: "mail",
    title: "Xat sarlavhalari tahlilchisi",
    description: "Phishing xatining From, Reply-To, SPF, DKIM va DMARC belgilarini tekshiradi.",
    formats: ["SPF", "DKIM", "DMARC"],
  },
  {
    id: "log",
    title: "Access log tahlilchisi",
    description: "Nginx yoki Apache access.log dan IP, yo‘l va xatolarni jamlaydi.",
    formats: ["Nginx", "Apache"],
  },
];
