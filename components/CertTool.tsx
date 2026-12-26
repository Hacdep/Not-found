// components/CertTool.tsx
// Sertifikat tahlilchisi: PEM matni shu yerda, brauzerda o‘qiladi.
"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { ResultList } from "@/components/ResultList";
import { type CertState, type ParsedCert, certStatus, parseCertificate } from "@/lib/cert";

type Status = ReturnType<typeof certStatus>;
type View = { step: "idle" } | { step: "failed" } | { step: "done"; cert: ParsedCert; status: Status };

const STATE_CLASS: Record<CertState, string> = {
  valid: "text-neon",
  expiring: "text-info",
  expired: "text-danger",
  "not-yet-valid": "text-danger",
};

function statusText({ state, daysLeft }: Status): string {
  if (state === "not-yet-valid") return "Hali kuchga kirmagan";
  if (state === "expired") return `Muddati o‘tgan (${-daysLeft} kun oldin)`;
  return `Amal qiladi: ${daysLeft} kun qoldi`;
}

const formatDate = (iso: string) => `${iso.slice(0, 16).replace("T", " ")} UTC`;
const yesNo = (value: boolean) => (value ? "Ha" : "Yo‘q");

function rowsOf(cert: ParsedCert, status: Status): [string, ReactNode][] {
  const { algorithm, bits } = cert.publicKey;
  return [
    ["Mavzu (subject)", cert.subject],
    ["Bergan tashkilot (issuer)", cert.issuer],
    ["Amal qilish", `${formatDate(cert.notBefore)} — ${formatDate(cert.notAfter)}`],
    ["Holat", <strong key="state" className={STATE_CLASS[status.state]}>{statusText(status)}</strong>],
    ["Imzo algoritmi", cert.signatureAlgorithm],
    ["Ochiq kalit", bits ? `${algorithm}, ${bits} bit` : algorithm],
    ["CA", yesNo(cert.isCa)],
    [
      "SAN",
      cert.san.length > 0 ? (
        <ul key="san">
          {cert.san.map((name, index) => (
            <li key={index}>{name}</li>
          ))}
        </ul>
      ) : (
        "Ko‘rsatilmagan"
      ),
    ],
    ["O‘zini imzolagan", yesNo(cert.selfSigned)],
  ];
}

export function CertTool() {
  const [pem, setPem] = useState("");
  const [view, setView] = useState<View>({ step: "idle" });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cert = parseCertificate(pem);
    setView(cert ? { step: "done", cert, status: certStatus(cert) } : { step: "failed" });
  }

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="cert-input" className="mb-2 block text-sm">
            Sertifikat (PEM)
          </label>
          <textarea
            id="cert-input"
            value={pem}
            onChange={(event) => setPem(event.target.value)}
            rows={8}
            placeholder="-----BEGIN CERTIFICATE----- ..."
            spellCheck={false}
            aria-invalid={view.step === "failed"}
            aria-describedby="cert-hint"
            className="block w-full rounded border border-neon/60 bg-base p-3 aria-invalid:border-danger"
          />
          <p id="cert-hint" className="mt-2 text-sm leading-relaxed text-muted">
            Sertifikat brauzeringizda tahlil qilinadi, hech qayerga yuborilmaydi.
          </p>
        </div>
        <button type="submit" className="btn-primary">Tahlil qilish</button>
        {view.step === "failed" && (
          <p role="alert" className="text-sm leading-relaxed text-danger">
            PEM ko‘rinishidagi sertifikat o‘qilmadi. Sertifikat -----BEGIN CERTIFICATE-----
            qatoridan boshlanishi va to‘liq nusxalangan bo‘lishi kerak.
          </p>
        )}
      </form>

      <p role="status" className="sr-only">
        {view.step === "done" && "Sertifikat o‘qildi, natija pastda."}
      </p>
      {view.step === "done" && <ResultList rows={rowsOf(view.cert, view.status)} />}
    </div>
  );
}
