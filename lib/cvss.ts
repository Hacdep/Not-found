// lib/cvss.ts
// CVSS 3.1 asosiy (base) balli. Formula va vaznlar FIRST standartidan:
// https://www.first.org/cvss/v3-1/specification-document

export type Severity = "none" | "low" | "medium" | "high" | "critical";

export const SEVERITY_LABELS: Record<Severity, string> = {
  none: "Yo‘q",
  low: "Past",
  medium: "O‘rtacha",
  high: "Yuqori",
  critical: "Kritik",
};

export type CvssMetrics = {
  AV: "N" | "A" | "L" | "P";
  AC: "L" | "H";
  PR: "N" | "L" | "H";
  UI: "N" | "R";
  S: "U" | "C";
  C: "N" | "L" | "H";
  I: "N" | "L" | "H";
  A: "N" | "L" | "H";
};

/** Vektor satridagi tartib. */
export const METRIC_IDS = ["AV", "AC", "PR", "UI", "S", "C", "I", "A"] as const;

const AV = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 };
const AC = { L: 0.77, H: 0.44 };
/** Qamrov o‘zgarsa (S:C), kerakli huquqning vazni boshqacha. */
const PR = { U: { N: 0.85, L: 0.62, H: 0.27 }, C: { N: 0.85, L: 0.68, H: 0.5 } };
const UI = { N: 0.85, R: 0.62 };
/** Maxfiylik, yaxlitlik va mavjudlik uchun bitta jadval. */
const LOSS = { N: 0, L: 0.22, H: 0.56 };

/** Bir kasr xonagacha yuqoriga yaxlitlaydi. 4.000002 kabi hisob xatosi 4.1 bo‘lib ketmaydi. */
function roundup(value: number): number {
  const scaled = Math.round(value * 100_000);
  return scaled % 10_000 === 0 ? scaled / 100_000 : (Math.floor(scaled / 10_000) + 1) / 10;
}

function severityOf(score: number): Severity {
  if (score === 0) return "none";
  if (score < 4) return "low";
  if (score < 7) return "medium";
  return score < 9 ? "high" : "critical";
}

export function cvss31(m: CvssMetrics): { score: number; severity: Severity; vector: string } {
  const loss = 1 - (1 - LOSS[m.C]) * (1 - LOSS[m.I]) * (1 - LOSS[m.A]);
  const changed = m.S === "C";
  const impact = changed ? 7.52 * (loss - 0.029) - 3.25 * (loss - 0.02) ** 15 : 6.42 * loss;
  const exploitability = 8.22 * AV[m.AV] * AC[m.AC] * PR[m.S][m.PR] * UI[m.UI];
  const total = (changed ? 1.08 : 1) * (impact + exploitability);
  const score = impact <= 0 ? 0 : roundup(Math.min(total, 10));

  return {
    score,
    severity: severityOf(score),
    vector: `CVSS:3.1/${METRIC_IDS.map((id) => `${id}:${m[id]}`).join("/")}`,
  };
}
