// app/darslar/page.tsx
// Darslar ro‘yxati: kartalar o‘qish tartibida turadi.
import type { Metadata } from "next";
import { LessonCard } from "@/components/LessonCard";
import { PageIntro } from "@/components/PageIntro";
import { lessons } from "@/lib/lessons";

export const metadata: Metadata = {
  title: "Darslar",
  description: "Tarmoq skaneridan encoding’gacha: 8 ta dars, sxema va misollar bilan.",
};

export default function LessonsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <PageIntro title="Darslar">
        Birinchi oltita dars tarmoqni o‘rganish yo‘lini ko‘rsatadi: qurilmani topishdan DNS,
        HTTP va TLS orqali xizmatni aniqlashgacha. Oxirgi ikkitasi ma’lumotning o‘zi haqida.
      </PageIntro>
      <h2 className="sr-only">Darslar ro‘yxati</h2>
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson, index) => (
          <li key={lesson.slug}>
            <LessonCard lesson={lesson} order={index + 1} />
          </li>
        ))}
      </ol>
    </div>
  );
}
