// lib/progress.ts
// O‘qilgan darslar ro‘yxati. Brauzer xotirasida (localStorage) JSON massiv ko‘rinishida turadi.
import { LESSON_SLUGS, type LessonSlug } from "./lessonSlugs.ts";

export const PROGRESS_KEY = "pt:done:v1";

/** Xotiradagi matnga ishonilmaydi: undan faqat mavjud darslar, har biri bir marta olinadi. */
export function parseDone(raw: string | null): LessonSlug[] {
  try {
    const saved: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(saved) ? LESSON_SLUGS.filter((slug) => saved.includes(slug)) : [];
  } catch {
    return [];
  }
}

export function toggleDone(done: LessonSlug[], slug: LessonSlug): LessonSlug[] {
  return done.includes(slug) ? done.filter((item) => item !== slug) : [...done, slug];
}

export function donePercent(done: LessonSlug[], total: number): number {
  return total > 0 ? Math.round((done.length / total) * 100) : 0;
}
