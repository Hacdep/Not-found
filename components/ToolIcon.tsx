// components/ToolIcon.tsx
// Har bir tool uchun sayt uslubidagi oddiy ikonka. Rasmiy logotiplar emas:
// ular savdo belgisi, bu yerda faqat tool vazifasini bildiruvchi rasm.
import type { ReactNode } from "react";
import type { ToolSlug } from "@/lib/tools";

const ICONS: Record<ToolSlug, ReactNode> = {
  // Radar
  nmap: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="M12 12l6.4-6.4M12 1v4M12 19v4M1 12h4M19 12h4" /></>,
  // To'lqin ustidagi suzgich
  wireshark: <path d="M5 15c1-6 5-10 12-11-2 4-2 8 0 11M2 20c2-2 4-2 6 0s4 2 6 0 4-2 8 0" />,
  // Oradagi to'siqdan o'tadigan so'rov va javob
  "burp-suite": <path d="M12 3v18M2 8h7M7 6l2 2-2 2M15 8h7M20 6l2 2-2 2M22 16h-7M17 14l-2 2 2 2M9 16H2M4 14l-2 2 2 2" />,
  // Modullar
  metasploit: <><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /><rect x="13" y="13" width="8" height="8" rx="1" /><path d="M17 3v8M13 7h8" /></>,
  // Kalit
  "john-the-ripper": <><circle cx="7" cy="12" r="4" /><path d="M11 12h11M18 12v4M22 12v3" /></>,
  // Hash belgisi
  hashcat: <path d="M9 3L7 21M17 3l-2 18M4 9h17M3 15h17" />,
  // Ma'lumotlar bazasi
  sqlmap: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  // Bitta tanadan chiqqan uchta bosh
  hydra: <><circle cx="4" cy="5" r="2" /><circle cx="12" cy="4" r="2" /><circle cx="20" cy="5" r="2" /><path d="M12 22V6M4 7c0 5 8 4 8 9M20 7c0 5-8 4-8 9" /></>,
  // Server va lupa
  nikto: <><path d="M20 8V4H3v6h9M12 14H3v6h9M6 7h1M6 17h1" /><circle cx="17" cy="14" r="4" /><path d="M20 17l3 3" /></>,
  // Papka va lupa
  ffuf: <><path d="M10 20H2V4h7l2 3h10v4" /><circle cx="16" cy="16" r="4" /><path d="M19 19l3 3" /></>,
  // Papkalar daraxti
  gobuster: <><rect x="2" y="2" width="8" height="6" rx="1" /><rect x="14" y="8" width="8" height="5" rx="1" /><rect x="14" y="17" width="8" height="5" rx="1" /><path d="M6 8v11.5h8M6 10.5h8" /></>,
  // Ikki tomonga ulanish
  netcat: <><rect x="1" y="7" width="6" height="10" rx="1" /><rect x="17" y="7" width="6" height="10" rx="1" /><path d="M9 10h6M13 8l2 2-2 2M15 15H9M11 13l-2 2 2 2" /></>,
  // Wi-Fi
  "aircrack-ng": <><path d="M2 9c6-5.5 14-5.5 20 0M5.5 13c4-3.5 9-3.5 13 0M9 16.5c2-1.5 4-1.5 6 0" /><circle cx="12" cy="20" r="1" /></>,
};

export function ToolIcon({ slug, className }: { slug: ToolSlug; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none stroke-current ${className ?? ""}`}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[slug]}
    </svg>
  );
}
