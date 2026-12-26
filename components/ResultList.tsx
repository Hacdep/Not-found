// components/ResultList.tsx
// Kalkulyator natijasi: nom va qiymat qatorlari. Telefonda qiymat nomning ostiga tushadi.
import type { ReactNode } from "react";

export function ResultList({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="divide-y divide-neon/15 text-sm leading-relaxed">
      {rows.map(([label, value]) => (
        <div key={label} className="py-2.5 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-muted">{label}</dt>
          <dd className="min-w-0 wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
