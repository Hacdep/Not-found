// app/not-found.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Sahifa topilmadi" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-4xl px-5">
      <PageIntro title="404: sahifa topilmadi">
        Manzil noto‘g‘ri yozilgan yoki sahifa ko‘chirilgan. HTTP darsida aytilganidek, 404
        kodi server ishlayapti, lekin so‘ralgan narsa yo‘q degani.
      </PageIntro>
      <Link href="/darslar" className="btn-primary">Darslarga o‘tish</Link>
    </div>
  );
}
