// components/CvssTool.tsx
// CVSS 3.1 kalkulyatori: sakkiz mezon tanlanadi, ball va vektor shu zahoti yangilanadi.
"use client";

import { useState } from "react";
import { Choice } from "@/components/Choice";
import { CopyButton } from "@/components/CopyButton";
import { type CvssMetrics, METRIC_IDS, SEVERITY_LABELS, type Severity, cvss31 } from "@/lib/cvss";

type MetricId = keyof CvssMetrics;
type Metric<K extends MetricId> = {
  legend: string;
  options: { value: CvssMetrics[K]; label: string }[];
};

/** Maxfiylik, yaxlitlik va mavjudlik uchun variantlar bir xil. */
const LOSS_OPTIONS: Metric<"C" | "I" | "A">["options"] = [
  { value: "N", label: "Ta’sir yo‘q (N)" },
  { value: "L", label: "Past (L)" },
  { value: "H", label: "Yuqori (H)" },
];

const METRICS: { [K in MetricId]: Metric<K> } = {
  AV: {
    legend: "Hujum vektori (AV)",
    options: [
      { value: "N", label: "Tarmoq (N)" },
      { value: "A", label: "Qo‘shni tarmoq (A)" },
      { value: "L", label: "Lokal (L)" },
      { value: "P", label: "Jismoniy (P)" },
    ],
  },
  AC: {
    legend: "Hujum murakkabligi (AC)",
    options: [
      { value: "L", label: "Oson (L)" },
      { value: "H", label: "Qiyin (H)" },
    ],
  },
  PR: {
    legend: "Kerakli huquq (PR)",
    options: [
      { value: "N", label: "Yo‘q (N)" },
      { value: "L", label: "Past (L)" },
      { value: "H", label: "Yuqori (H)" },
    ],
  },
  UI: {
    legend: "Foydalanuvchi ishtiroki (UI)",
    options: [
      { value: "N", label: "Kerak emas (N)" },
      { value: "R", label: "Kerak (R)" },
    ],
  },
  S: {
    legend: "Qamrov (S)",
    options: [
      { value: "U", label: "O‘zgarmaydi (U)" },
      { value: "C", label: "O‘zgaradi (C)" },
    ],
  },
  C: { legend: "Maxfiylik (C)", options: LOSS_OPTIONS },
  I: { legend: "Yaxlitlik (I)", options: LOSS_OPTIONS },
  A: { legend: "Mavjudlik (A)", options: LOSS_OPTIONS },
};

const SEVERITY_CLASS: Record<Severity, string> = {
  none: "text-muted",
  low: "text-neon",
  medium: "text-info",
  high: "text-danger",
  critical: "text-danger font-bold",
};

const WORST_CASE: CvssMetrics = {
  AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "H", I: "H", A: "H",
};

function MetricChoice<K extends MetricId>(props: {
  id: K;
  metrics: CvssMetrics;
  onChange: (metrics: CvssMetrics) => void;
}) {
  const { id, metrics, onChange } = props;
  return (
    <Choice
      legend={METRICS[id].legend}
      name={`cvss-${id}`}
      options={METRICS[id].options}
      value={metrics[id]}
      onChange={(value) => onChange({ ...metrics, [id]: value })}
    />
  );
}

export function CvssTool() {
  const [metrics, setMetrics] = useState(WORST_CASE);
  const { score, severity, vector } = cvss31(metrics);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">
        {METRIC_IDS.map((id) => (
          <MetricChoice key={id} id={id} metrics={metrics} onChange={setMetrics} />
        ))}
      </div>

      <div className="mt-6 space-y-4 border-t border-neon/20 pt-5">
        <p role="status" className={SEVERITY_CLASS[severity]}>
          <span className="text-5xl">{score.toFixed(1)}</span>{" "}
          <span className="ml-2 text-lg">{SEVERITY_LABELS[severity]}</span>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <code className="min-w-0 text-sm text-output wrap-anywhere">{vector}</code>
          <CopyButton text={vector} label="Vektorni nusxalash" />
        </div>
        <p className="text-sm leading-relaxed text-muted">
          CVSS texnik jiddiylikni ko‘rsatadi; biznes ta’sirini alohida baholang.
        </p>
      </div>
    </div>
  );
}
