// lib/lessonSlugs.ts
// Darslar tartibi. Alohida faylda turadi: brauzerdagi komponent butun dars matnini yuklab olmasin.

export const LESSON_SLUGS = [
  "tarmoq-skaneri",
  "port-skan",
  "dns",
  "http-sorovlar",
  "tls",
  "enumeration",
  "hashing",
  "encoding",
] as const;
export type LessonSlug = (typeof LESSON_SLUGS)[number];
