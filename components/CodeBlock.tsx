// components/CodeBlock.tsx
// Bitta buyruq, uni nusxalash tugmasi va buyruq nima qilishining izohi.
import { CopyButton } from "@/components/CopyButton";
import type { CommandPart } from "@/lib/explain";

export function CodeBlock({ command, parts = [] }: { command: string; parts?: CommandPart[] }) {
  return (
    <div className="rounded border border-neon/25 bg-base">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3">
        <code className="min-w-0 text-sm text-neon wrap-anywhere">
          <span aria-hidden="true" className="select-none">$ </span>
          {command}
        </code>
        <div className="ml-auto">
          <CopyButton text={command} label={`Nusxalash: ${command}`} />
        </div>
      </div>

      {/* Bitta amal bo'lsa izohning o'zi yetarli, bir nechta bo'lsa har biri alohida yoziladi */}
      {parts.length === 1 && (
        <p className="border-t border-neon/15 p-3 text-sm leading-relaxed">{parts[0].meaning}</p>
      )}
      {parts.length > 1 && (
        <dl className="space-y-3 border-t border-neon/15 p-3 text-sm leading-relaxed">
          {parts.map(({ part, meaning }) => (
            <div key={part} className="sm:grid sm:grid-cols-[13rem_1fr] sm:gap-4">
              <dt>
                <code className="text-neon wrap-anywhere">{part}</code>
              </dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
