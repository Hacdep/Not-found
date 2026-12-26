// components/LessonCard.tsx
// Dars kartasi: bosh sahifa va /darslar ro‘yxatida ishlatiladi.
import Link from "next/link";
import { LessonDoneBadge } from "@/components/LessonDoneBadge";
import type { Lesson } from "@/lib/lessons";

export function LessonCard({ lesson, order }: { lesson: Lesson; order: number }) {
  return (
    <Link
      href={`/darslar/${lesson.slug}`}
      className="card flex h-full gap-4 p-5 transition-[border-color,box-shadow] hover:border-neon hover:shadow-glow-strong"
    >
      {/* Darslar ketma-ket o'qiladi, raqam shu tartibni bildiradi */}
      <span className="text-2xl font-bold leading-7 text-neon/75">{order}</span>
      <div>
        <h3 className="text-lg font-bold text-neon">{lesson.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink">{lesson.summary}</p>
        <LessonDoneBadge slug={lesson.slug} />
      </div>
    </Link>
  );
}
