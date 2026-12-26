// components/OsTabs.tsx
// O'rnatish yo'riqnomasi: macOS, Windows va Linux tablari.
// Klaviatura: chap/o'ng strelka, Home va End tablar orasida yuradi.
"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { explainCommand } from "@/lib/explain";
import type { InstallGuide, OsName } from "@/lib/tools";

/** terminal: buyruq qayerga yozilishini bilmaydigan o'quvchi uchun ko'rsatma. */
const OS_LIST: { id: OsName; label: string; terminal: string }[] = [
  {
    id: "mac",
    label: "macOS",
    terminal:
      "Buyruqlar Terminal dasturida yoziladi: Cmd + Space bosing, Terminal deb yozing va Enter bosing.",
  },
  {
    id: "windows",
    label: "Windows",
    terminal:
      "Buyruqlar PowerShell’da yoziladi: Start menyusini ochib, PowerShell deb yozing. Administrator huquqi kerak bo‘lsa, topilgan dasturni o‘ng tugma bilan bosib, “Run as administrator”ni tanlang.",
  },
  {
    id: "linux",
    label: "Linux",
    terminal:
      "Buyruqlar terminalda yoziladi, uni ko‘p tizimlarda Ctrl + Alt + T ochadi. Quyidagi usullardan faqat o‘z tizimingizga mosini bajaring.",
  },
];

const VERIFY_MEANING = "Versiya yoki yordam matni chiqsa, dastur o‘rnatilgan.";

export function OsTabs({ install }: { install: Record<OsName, InstallGuide> }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  function onKeyDown(event: KeyboardEvent) {
    const last = OS_LIST.length - 1;
    const target = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActive(target);
    tabs.current[target]?.focus();
  }

  return (
    <div className="card">
      <div
        role="tablist"
        aria-label="Operatsion tizim"
        onKeyDown={onKeyDown}
        className="flex border-b border-neon/20 px-2 sm:px-4"
      >
        {OS_LIST.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${id}`}
            aria-controls={`${baseId}-panel-${id}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            className={`-mb-px border-b-2 px-3 py-3 text-sm transition-colors hover:text-neon sm:px-5 ${
              active === index ? "border-neon text-neon" : "border-transparent text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {OS_LIST.map(({ id, terminal }, index) => {
        const guide = install[id];
        const hasCommand =
          typeof guide.verify === "string" || guide.steps.some((step) => step.command);
        const usesSudo = guide.steps.some((step) => step.command?.includes("sudo "));
        return (
          <div
            key={id}
            role="tabpanel"
            id={`${baseId}-panel-${id}`}
            aria-labelledby={`${baseId}-tab-${id}`}
            hidden={active !== index}
            className="space-y-6 p-4 sm:p-6"
          >
            {hasCommand && (
              <p className="text-sm leading-relaxed text-muted">
                {terminal} Buyruq boshidagi $ belgisi yozilmaydi.
              </p>
            )}
            {guide.steps.map(({ label, command, link }) => (
              <div key={label} className="space-y-2">
                <p className="text-sm">{label}</p>
                {command && <CodeBlock command={command} parts={explainCommand(command)} />}
                {link && (
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="link text-sm">
                    {link.label}
                    <span className="sr-only"> (yangi oynada)</span>
                  </a>
                )}
              </div>
            ))}
            <div className="space-y-2">
              <p className="text-sm">O‘rnatilganini tekshirish</p>
              {typeof guide.verify === "string" ? (
                <CodeBlock
                  command={guide.verify}
                  parts={[{ part: guide.verify, meaning: VERIFY_MEANING }]}
                />
              ) : (
                <p className="text-sm leading-relaxed text-muted">{guide.verify.text}</p>
              )}
            </div>
            {usesSudo && (
              <p className="text-sm leading-relaxed text-muted">
                sudo buyruqni administrator huquqi bilan bajaradi va parolingizni so‘raydi.
                Parol yozilayotganda ekranda hech narsa ko‘rinmaydi, bu normal.
              </p>
            )}
            {guide.note && <p className="text-sm leading-relaxed text-muted">{guide.note}</p>}
          </div>
        );
      })}
    </div>
  );
}
