// components/LessonDone.tsx
// Darsni o‘qilgan deb belgilash tugmasi. Belgi faqat shu brauzerda saqlanadi.
"use client";

import { saveDoneLessons, useDoneLessons } from "@/components/useDoneLessons";
import type { LessonSlug } from "@/lib/lessonSlugs";
import { toggleDone } from "@/lib/progress";

export function LessonDone({ slug }: { slug: LessonSlug }) {
  const done = useDoneLessons();
  const isDone = done.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={isDone}
      onClick={() => saveDoneLessons(toggleDone(done, slug))}
      className="btn-secondary aria-pressed:border-neon aria-pressed:bg-neon/15"
    >
      {isDone ? "O‘qilgan" : "O‘qildi deb belgilash"}
    </button>
  );
}
