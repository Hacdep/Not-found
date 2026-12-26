// components/Header.tsx
// Tepadagi navigatsiya. Telefonda havolalar logotip ostidagi qatorga tushadi.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/site";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-neon/20 bg-base">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5">
        <Link href="/" className="py-3 font-bold text-neon">
          <span aria-hidden="true">&gt;_ </span>Pentest Toolkit
        </Link>
        <nav aria-label="Asosiy menyu" className="w-full sm:w-auto">
          {/* Juda tor ekranda sig'magan havola keyingi qatorga o'tadi */}
          <ul className="flex flex-wrap justify-between gap-x-2 text-xs tracking-tight min-[350px]:tracking-normal min-[390px]:text-sm sm:gap-x-7">
            {navLinks.map(({ href, label }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`block border-b-2 py-3 transition-colors hover:text-neon ${
                      active ? "border-neon text-neon" : "border-transparent text-ink"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
