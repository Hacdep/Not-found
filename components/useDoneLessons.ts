// components/useDoneLessons.ts
// O‘qilgan darslarni localStorage bilan bog‘laydi. LessonDone va LessonDoneBadge shundan foydalanadi.
"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { LessonSlug } from "@/lib/lessonSlugs";
import { PROGRESS_KEY, parseDone } from "@/lib/progress";

const CHANGED = "pt:progress";

/** Xususiy rejimda localStorage yopiq bo‘lishi mumkin, u holda dars o‘qilmagan deb ko‘rinadi. */
function read(): string | null {
  try {
    return localStorage.getItem(PROGRESS_KEY);
  } catch {
    return null;
  }
}

/** storage hodisasi boshqa tabdagi o‘zgarishni, pt:progress esa shu sahifadagisini bildiradi. */
function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useDoneLessons(): LessonSlug[] {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => parseDone(raw), [raw]);
}

export function saveDoneLessons(done: LessonSlug[]) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(done));
  } catch {
    // Saqlab bo‘lmadi: belgi qo‘yilmaydi, darsni o‘qishga bu xalaqit bermaydi
  }
  window.dispatchEvent(new Event(CHANGED));
}
