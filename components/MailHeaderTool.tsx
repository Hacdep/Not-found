// components/MailHeaderTool.tsx
// Xat sarlavhalari tahlilchisi: yopishtirilgan matndan manzillar va SPF/DKIM/DMARC natijalarini ko‘rsatadi.
"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { IssueList } from "@/components/IssueList";
import { ResultList } from "@/components/ResultList";
import { type MailAnalysis, analyzeMail } from "@/lib/mailheaders";

type View = { step: "idle" } | { step: "failed" } | { step: "done"; mail: MailAnalysis };

function authResult(result: string | null): ReactNode {
  if (result === null) return "Noma’lum";
  if (result === "pass") return <strong className="text-neon">pass</strong>;
  const failed = result === "fail" || result === "softfail";
  return <strong className={failed ? "text-danger" : "text-info"}>{result}</strong>;
}

const rowsOf = (mail: MailAnalysis): [string, ReactNode][] => [
  ["Kimdan", mail.from || "Yo‘q"],
  ["Reply-To", mail.replyTo ?? "Yo‘q"],
  ["Return-Path", mail.returnPath ?? "Yo‘q"],
  ["Mavzu", mail.subject || "Yo‘q"],
  ["Message-ID", mail.messageId ?? "Yo‘q"],
  ["Received soni", mail.receivedCount],
  ["SPF", authResult(mail.auth.spf)],
  ["DKIM", authResult(mail.auth.dkim)],
  ["DMARC", authResult(mail.auth.dmarc)],
];

export function MailHeaderTool() {
  const [raw, setRaw] = useState("");
  const [view, setView] = useState<View>({ step: "idle" });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mail = analyzeMail(raw);
    setView(mail ? { step: "done", mail } : { step: "failed" });
  }

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="mail-input" className="mb-2 block text-sm">
            Xat sarlavhalari (raw)
          </label>
          <textarea
            id="mail-input"
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            rows={10}
            placeholder="Received: from ..."
            spellCheck={false}
            autoComplete="off"
            aria-invalid={view.step === "failed"}
            aria-describedby="mail-hint"
            className="block w-full rounded border border-neon/60 bg-base p-3 text-sm aria-invalid:border-danger"
          />
          <p id="mail-hint" className="mt-2 text-sm leading-relaxed text-muted">
            Tahlil brauzeringizda bajariladi, xat hech qayerga yuborilmaydi.
          </p>
        </div>
        <button type="submit" className="btn-primary">Tahlil qilish</button>
        {view.step === "failed" && (
          <p role="alert" className="text-sm leading-relaxed text-danger">
            Sarlavhalar topilmadi. Xatning asl matnini boshidan nusxalang: qatorlar “From: ...” yoki
            “Received: ...” ko‘rinishida bo‘ladi.
          </p>
        )}
      </form>

      <p role="status" className="sr-only">
        {view.step === "done" && "Xat tahlil qilindi, natija pastda."}
      </p>
      {view.step === "done" && (
        <>
          <ResultList rows={rowsOf(view.mail)} />
          <IssueList
            issues={view.mail.issues}
            empty="Aniq nomuvofiqlik topilmadi. Bu xat xavfsiz degani emas."
          />
          <p className="text-sm leading-relaxed text-muted">
            Return-Path farqining o‘zi hali xavf belgisi emas: ommaviy xatlarni ko‘pincha boshqa
            xizmat yuboradi. Bir nechta belgi birga uchrasa, ehtiyot bo‘ling.
          </p>
        </>
      )}
    </div>
  );
}
