// lib/site.ts
// Bir nechta sahifada ishlatiladigan havolalar: navigatsiya va kalkulyatorlar.

export const navLinks = [
  { href: "/darslar", label: "Darslar" },
  { href: "/toollar", label: "Toollar" },
  { href: "/lookalike", label: "Domen" },
  { href: "/vositalar", label: "Kalkulyatorlar" },
  { href: "/amaliyot", label: "Amaliyot" },
];

export type Tool = {
  id: "hash" | "encoder";
  title: string;
  description: string;
  formats: string[];
};

export const tools: Tool[] = [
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
];
