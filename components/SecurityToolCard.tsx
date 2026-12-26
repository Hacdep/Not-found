// components/SecurityToolCard.tsx
// /toollar katalogidagi karta.
import Link from "next/link";
import { ToolIcon } from "@/components/ToolIcon";
import { type SecurityTool, getCategory } from "@/lib/tools";

export function SecurityToolCard({ tool }: { tool: SecurityTool }) {
  return (
    <Link
      href={`/toollar/${tool.slug}`}
      className="card flex h-full gap-4 p-5 transition-[border-color,box-shadow] hover:border-neon hover:shadow-glow-strong"
    >
      <ToolIcon slug={tool.slug} className="size-9 text-neon" />
      <div>
        <h3 className="text-lg font-bold text-neon">{tool.name}</h3>
        <p className="mt-1 text-sm text-muted">{getCategory(tool.category).title}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink">{tool.tagline}</p>
      </div>
    </Link>
  );
}
