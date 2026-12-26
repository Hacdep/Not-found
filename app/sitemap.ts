// app/sitemap.ts
// Qidiruv tizimlari uchun sahifalar ro‘yxati: menyudagi sahifalar, darslar va toollar.
import type { MetadataRoute } from "next";
import { LESSON_SLUGS } from "@/lib/lessonSlugs";
import { BASE_URL, navLinks } from "@/lib/site";
import { securityTools } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...navLinks.map(({ href }) => href),
    ...LESSON_SLUGS.map((slug) => `/darslar/${slug}`),
    ...securityTools.map(({ slug }) => `/toollar/${slug}`),
  ];
  return paths.map((path) => ({ url: `${BASE_URL}${path}` }));
}
