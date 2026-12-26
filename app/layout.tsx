// app/layout.tsx
// Barcha sahifalarning umumiy qobig'i: shrift, Header va Footer.
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { colors } from "@/tailwind.config";
import "./globals.css";

// Shrift build paytida yuklab olinadi va saytning o'zidan beriladi.
const jetbrains = JetBrains_Mono({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Pentest Toolkit", template: "%s | Pentest Toolkit" },
  description:
    "Tarmoq xavfsizligi asoslari o‘zbek tilida: darslar, sxemalar va brauzerda ishlaydigan kalkulyatorlar.",
};

export const viewport: Viewport = { themeColor: colors.base };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz-Latn" className={jetbrains.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Asosiy matnga o‘tish
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
