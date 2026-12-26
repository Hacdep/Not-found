// components/ToolCard.tsx
// Kalkulyator kartasi: bosh sahifadan /vositalar dagi kerakli kalkulyatorga olib boradi.
import Link from "next/link";
import type { Tool } from "@/lib/site";

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      href={`/vositalar#${tool.id}`}
      className="card block h-full p-5 transition-[border-color,box-shadow] hover:border-neon hover:shadow-glow-strong"
    >
      <h3 className="text-lg font-bold text-neon">{tool.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink">{tool.description}</p>
      <p className="mt-4 text-sm text-muted">{tool.formats.join(", ")}</p>
    </Link>
  );
}
