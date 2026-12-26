// components/HeroTerminal.tsx
// Bosh sahifadagi interaktiv terminal: port qatori tanlansa, ma'nosi pastda chiqadi.
// Barcha ma'lumot shu faylda yozilgan, tarmoqqa hech qanday so'rov ketmaydi.
"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

const COMMAND = "nmap 192.168.56.101";

const PORTS = [
  {
    port: "22/tcp",
    state: "open",
    service: "ssh",
    meaning:
      "SSH serverni masofadan boshqarish uchun ishlatiladi. Himoya: parol o‘rniga kalit bilan kirish va faqat kerakli manzillarga ruxsat berish.",
  },
  {
    port: "80/tcp",
    state: "open",
    service: "http",
    meaning:
      "Oddiy HTTP’da ma’lumot shifrlanmaydi, uni yo‘lda o‘qish mumkin. Himoya: barcha so‘rovlarni HTTPS’ga yo‘naltirish.",
  },
  {
    port: "443/tcp",
    state: "closed",
    service: "https",
    meaning:
      "Port yopiq, demak bu serverda HTTPS yo‘q. Himoya: sertifikat o‘rnatib, HTTPS’ni yoqish.",
  },
  {
    port: "3306/tcp",
    state: "filtered",
    service: "mysql",
    meaning:
      "Firewall bu portni to‘sgan. To‘g‘ri holat: ma’lumotlar bazasi internetdan ko‘rinmasligi kerak.",
  },
];

export function HeroTerminal() {
  const [selected, setSelected] = useState(0);

  return (
    <section aria-label="Port skan namunasi" className="card overflow-hidden text-sm">
      <div className="flex items-center justify-between gap-2 border-b border-neon/20 px-4 py-2">
        <p className="text-muted">Simulyatsiya: haqiqiy skan emas</p>
        <CopyButton text={COMMAND} label="Buyruqni nusxalash" />
      </div>
      <div className="px-2 py-4">
        <p className="px-2 text-neon">$ {COMMAND}</p>
        <p className="mt-3 grid grid-cols-[5.5rem_5.5rem_1fr] px-2 text-muted" aria-hidden="true">
          <span>PORT</span>
          <span>STATE</span>
          <span>SERVICE</span>
        </p>
        <ul>
          {PORTS.map((row, index) => (
            <li key={row.port}>
              <button
                type="button"
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className={`grid w-full grid-cols-[5.5rem_5.5rem_1fr] rounded px-2 py-2 text-left transition-colors ${
                  selected === index ? "bg-neon/15 text-neon" : "text-output hover:bg-neon/10"
                }`}
              >
                <span>{row.port}</span>
                <span>{row.state}</span>
                <span>{row.service}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="min-h-44 border-t border-neon/20 p-4 leading-relaxed sm:min-h-36">
        <p className="mb-2 text-muted">Qatorni tanlang, ma’nosi shu yerda chiqadi.</p>
        <p aria-live="polite">{PORTS[selected].meaning}</p>
      </div>
    </section>
  );
}
