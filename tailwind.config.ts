// tailwind.config.ts
// Saytning barcha ranglari, shrifti va glow effektlari shu yerda.
// app/globals.css bu faylni @config orqali ulaydi.
import type { Config } from "tailwindcss";

export const colors = {
  base: "#0A0E0A", // sahifa foni
  panel: "#0D1117", // karta va terminal foni
  neon: "#00FF41", // asosiy rang: tugma, chegara, faol holat
  info: "#00E5FF", // ikkilamchi rang: matndagi havola, focus ring
  ink: "#C8D3C8", // paragraf matni: ko'zni charchatmaydigan och kulrang
  output: "#D3E0D3", // terminal natijasi
  muted: "#A3B5A3", // yordamchi matn (WCAG AA dan ancha yuqori)
  danger: "#FF6B6B", // xato xabarlari
};

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.ts"],
  theme: {
    extend: {
      colors,
      lineHeight: {
        reading: "1.75", // dars matni uchun qator oralig'i
      },
      fontFamily: {
        mono: ["var(--font-jetbrains)", "ui-monospace", "Consolas", "monospace"],
      },
      boxShadow: {
        glow: "0 0 18px rgb(0 255 65 / 0.07)",
        "glow-strong": "0 0 26px rgb(0 255 65 / 0.18)",
      },
      backgroundImage: {
        // Bosh sahifa foni: har 3px'da xira scanline + 44px'lik to'r
        "hero-grid":
          "repeating-linear-gradient(0deg, rgb(0 255 65 / 0.018) 0 1px, transparent 1px 3px), linear-gradient(rgb(0 255 65 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(0 255 65 / 0.05) 1px, transparent 1px)",
      },
    },
  },
};

export default config;
