// components/LookalikeTool.tsx
// Lookalike domenlar vositasi: variant yaratish va domenni brend bilan solishtirish.
// Barcha hisob-kitob serverda; bu komponent faqat so'rov yuboradi va natijani ko'rsatadi.
"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  type Inspection,
  KIND_LABELS,
  MAX_CHECKED,
  type VariantKind,
  VERDICT_LABELS,
  type Verdict,
} from "@/lib/lookalike";

type Mode = "generate" | "inspect";
type Status = "found" | "not_found" | "error" | "unchecked";
type ResultVariant = { domain: string; ascii: string; kind: VariantKind; status: Status; addresses?: string[] };
type GenerateResult = { kind: "generate"; domain: string; brand: string; variants: ResultVariant[]; total: number; checked: number };
type InspectResult = { kind: "inspect"; inspection: Inspection };
type Result = GenerateResult | InspectResult;

const MODES: { value: Mode; label: string }[] = [
  { value: "generate", label: "Variantlar" },
  { value: "inspect", label: "Domenni tekshirish" },
];

const STATUS_LABELS: Record<Status, string> = {
  found: "A yozuv bor",
  not_found: "Topilmadi",
  error: "Xato",
  unchecked: "Tekshirilmadi",
};

const VERDICT_CLASS: Record<Verdict, string> = {
  exact: "text-neon border-neon/50",
  homograph: "text-danger border-danger/50",
  typo: "text-info border-info/50",
  similar: "text-info border-info/50",
  none: "text-muted border-neon/25",
};

/** Bir nechta variantdan bittasini tanlash (radio tugmalar guruhi). */
function Choice(props: { value: Mode; onChange: (value: Mode) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm">Rejim</legend>
      <div className="flex flex-wrap gap-2">
        {MODES.map(({ value, label }) => (
          <label
            key={value}
            className="cursor-pointer rounded border border-neon/60 px-3 py-2 text-sm transition-colors hover:bg-neon/10 has-checked:border-neon has-checked:bg-neon/15 has-checked:text-neon has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-info"
          >
            <input
              type="radio"
              name="lookalike-mode"
              checked={props.value === value}
              onChange={() => props.onChange(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function StatusCell({ status, addresses }: { status: Status; addresses?: string[] }) {
  return (
    <>
      <span className={status === "found" ? "text-neon" : "text-muted"}>{STATUS_LABELS[status]}</span>
      {addresses && addresses.length > 0 && (
        <span className="block text-xs text-muted">{addresses.join(", ")}</span>
      )}
    </>
  );
}

function VariantTable({ result }: { result: GenerateResult }) {
  return (
    <div className="mt-5">
      <p role="status" className="mb-3 text-sm text-muted">
        Jami: {result.total} ta variant. DNS tekshirildi: {result.checked} ta.
      </p>
      <div className="overflow-x-auto rounded border border-neon/25">
        <div className="max-h-128 overflow-y-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">
              {result.brand} brendiga o‘xshash domenlar va ularning DNS holati
            </caption>
            <thead className="sticky top-0 bg-panel text-left text-muted">
              <tr>
                <th scope="col" className="border-b border-neon/25 px-3 py-2 font-normal">Domen</th>
                <th scope="col" className="border-b border-neon/25 px-3 py-2 font-normal">Punycode</th>
                <th scope="col" className="border-b border-neon/25 px-3 py-2 font-normal">Tur</th>
                <th scope="col" className="border-b border-neon/25 px-3 py-2 font-normal">Holat</th>
              </tr>
            </thead>
            <tbody>
              {result.variants.map((variant) => (
                <tr key={variant.ascii} className="align-top">
                  <td className="border-b border-neon/10 px-3 py-2">
                    <bdi dir="auto">{variant.domain}</bdi>
                  </td>
                  <td className="border-b border-neon/10 px-3 py-2 text-muted">{variant.ascii}</td>
                  <td className="border-b border-neon/10 px-3 py-2 text-muted">{KIND_LABELS[variant.kind]}</td>
                  <td className="border-b border-neon/10 px-3 py-2">
                    <StatusCell status={variant.status} addresses={variant.addresses} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function InspectReport({ inspection }: { inspection: Inspection }) {
  const rows: [string, string][] = [
    ["Unicode domen", inspection.domain],
    ["Punycode", inspection.ascii],
    ["Brend", inspection.brand],
    ["Levenshtein masofasi", String(inspection.distance)],
    ["Aralash skript", inspection.mixedScript ? "Ha" : "Yo‘q"],
  ];
  return (
    <div className="mt-5" role="status">
      <span
        className={`inline-block rounded border px-3 py-1 text-sm font-bold ${VERDICT_CLASS[inspection.verdict]}`}
      >
        {VERDICT_LABELS[inspection.verdict]}
      </span>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd className="break-all">
              <bdi dir="auto">{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-4 text-sm font-bold">Sabablar</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
        {inspection.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </div>
  );
}

export function LookalikeTool() {
  const [mode, setMode] = useState<Mode>("generate");
  const [domain, setDomain] = useState("");
  const [target, setTarget] = useState("");
  const [brand, setBrand] = useState("");
  const [check, setCheck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  // Komponent yopilganda ketayotgan so'rovni bekor qiladi.
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setBusy(true);
    setError("");
    setResult(null);
    const payload =
      mode === "generate"
        ? { mode, domain, check }
        : { mode, domain: target, brand };
    try {
      const response = await fetch("/api/lookalike", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "So‘rov bajarilmadi.");
      } else if (data.mode === "generate") {
        setResult({ kind: "generate", ...data });
      } else {
        setResult({ kind: "inspect", inspection: data.inspection });
      }
    } catch (failure) {
      if ((failure as Error).name !== "AbortError") {
        setError("Tarmoq xatosi. Qayta urinib ko‘ring.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-5">
        <Choice value={mode} onChange={(value) => { setMode(value); setResult(null); setError(""); }} />

        {mode === "generate" ? (
          <>
            <div>
              <label htmlFor="lookalike-domain" className="mb-2 block text-sm">
                Brend domeni
              </label>
              <input
                id="lookalike-domain"
                value={domain}
                onChange={(event) => setDomain(event.target.value)}
                placeholder="yandex.com"
                spellCheck={false}
                autoCapitalize="none"
                aria-describedby="lookalike-hint"
                className="block w-full rounded border border-neon/60 bg-base p-3 text-sm"
              />
              <p id="lookalike-hint" className="mt-2 text-sm leading-relaxed text-muted">
                O‘z brendingizning domenini kiriting. Unga o‘xshash domenlar hosil qilinadi.
              </p>
            </div>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={check}
                onChange={(event) => setCheck(event.target.checked)}
                className="mt-1 accent-neon"
              />
              <span>DNS A yozuvlarini tekshirish (birinchi {MAX_CHECKED} variant)</span>
            </label>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="lookalike-target" className="mb-2 block text-sm">
                Tekshirilayotgan domen
              </label>
              <input
                id="lookalike-target"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder="xn--... yoki уаndех.com"
                spellCheck={false}
                autoCapitalize="none"
                className="block w-full rounded border border-neon/60 bg-base p-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lookalike-brand" className="mb-2 block text-sm">
                Haqiqiy brend domeni
              </label>
              <input
                id="lookalike-brand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                placeholder="yandex.com"
                spellCheck={false}
                autoCapitalize="none"
                className="block w-full rounded border border-neon/60 bg-base p-3 text-sm"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          aria-disabled={busy}
          className="btn-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
        >
          {mode === "generate" ? "Variantlarni yaratish" : "Tekshirish"}
        </button>

        {busy && <progress aria-label="Yuklanmoqda" className="progress" />}
        {error && (
          <p role="alert" className="text-sm leading-relaxed text-danger">
            {error}
          </p>
        )}
      </form>

      {result?.kind === "generate" && <VariantTable result={result} />}
      {result?.kind === "inspect" && <InspectReport inspection={result.inspection} />}
    </div>
  );
}
