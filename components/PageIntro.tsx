// components/PageIntro.tsx
// Ichki sahifalarning bir xil sarlavha qismi.
import type { ReactNode } from "react";

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-10 pt-12 sm:pt-16">
      <h1 className="text-3xl font-bold text-neon sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-[68ch] leading-relaxed text-ink">{children}</p>
    </div>
  );
}
