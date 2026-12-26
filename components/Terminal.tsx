// components/Terminal.tsx
// Dars misollari uchun terminal oynasi. Buyruqlar ishga tushmaydi, bu faqat matn.
import { CopyButton } from "@/components/CopyButton";
import type { TerminalLine } from "@/lib/lessons";

export function Terminal({ lines }: { lines: TerminalLine[] }) {
  // Faqat buyruqlar nusxalanadi: "$" belgisi va natijasiz, terminalga tayyor holda.
  const commands = lines
    .filter((line) => line.kind === "cmd")
    .map((line) => line.text)
    .join("\n");

  return (
    <figure className="card overflow-hidden">
      <figcaption className="flex items-center justify-between gap-2 border-b border-neon/20 px-4 py-2 text-sm text-muted">
        Namuna: natija oldindan yozilgan
        <CopyButton text={commands} label="Buyruqni nusxalash" />
      </figcaption>
      {/* Uzun qatorlar (masalan, hash) yon tomonga surilmaydi, keyingi qatorga o'tadi */}
      <pre className="whitespace-pre-wrap p-4 text-xs leading-6 wrap-anywhere sm:text-sm sm:leading-7">
        {lines.map((line, index) => (
          <div key={index} className={line.kind === "cmd" ? "text-neon" : "text-output"}>
            {line.kind === "cmd" ? `$ ${line.text}` : line.text}
          </div>
        ))}
      </pre>
    </figure>
  );
}
