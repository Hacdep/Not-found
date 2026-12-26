// components/LessonDoneBadge.tsx
// Dars kartasidagi "O‘qilgan" belgisi. Dars belgilanmagan bo‘lsa, hech narsa chiqmaydi.
"use client";

import { useDoneLessons } from "@/components/useDoneLessons";
import type { LessonSlug } from "@/lib/lessonSlugs";

export function LessonDoneBadge({ slug }: { slug: LessonSlug }) {
  if (!useDoneLessons().includes(slug)) return null;
  return (
    <span className="mt-3 inline-block rounded border border-neon/50 px-2 py-0.5 text-xs text-neon">
      O‘qilgan
    </span>
  );
}
