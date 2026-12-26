// components/LogTool.tsx
// Access log tahlilchisi: yopishtirilgan qatorlardan faol IP’lar, xatolar va shubhali so‘rovlar jadvali.
"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { ResultList } from "@/components/ResultList";
import { LINE_LIMIT, type LogSummary, analyzeAccessLog } from "@/lib/logs";

type View = { step: "idle" } | { step: "failed" } | { step: "done"; summary: LogSummary };

function LogTable(props: {
  id: string;
  title: string;
  /** Oxirgi ustunda doim so‘rovlar soni turadi. */
  columns: string[];
  rows: { cells: string[]; count: number }[];
  empty: string;
  note?: ReactNode;
}) {
  const { id, title, columns, rows, empty, note } = props;
  return (
    <div>
      <h3 id={id} className="mb-2 font-bold">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <>
          <div role="region" aria-labelledby={id} tabIndex={0} className="overflow-x-auto">
            <table aria-labelledby={id} className="w-full text-left text-sm leading-relaxed">
              <thead className="text-muted">
                <tr className="border-b border-neon/25">
                  {columns.map((column) => (
                    <th key={column} scope="col" className="py-2 pr-4 font-normal">{column}</th>
                  ))}
                  <th scope="col" className="py-2 text-right font-normal">Soni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neon/15">
                {rows.map(({ cells, count }) => (
                  <tr key={cells[0]} className="align-top">
                    {cells.map((cell, index) => (
                      <td key={index} className="min-w-32 py-2 pr-4 wrap-anywhere">{cell}</td>
                    ))}
                    <td className="py-2 text-right">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {note && <p className="mt-3 text-sm leading-relaxed text-muted">{note}</p>}
        </>
      )}
    </div>
  );
}

function Summary({ summary }: { summary: LogSummary }) {
  const { total, parsed, skipped, uniqueIps, status } = summary;
  const byPath = ({ path, count }: { path: string; count: number }) => ({ cells: [path], count });
  return (
    <div className="space-y-8">
      <div className="grid gap-x-10 md:grid-cols-2">
        <ResultList
          rows={[
            ["Jami qator", total],
            ["Tahlil qilindi", parsed],
            ["O‘tkazib yuborildi", skipped],
            ["Noyob IP", uniqueIps],
          ]}
        />
        <ResultList
          rows={[
            ["2xx: muvaffaqiyatli", status.s2],
            ["3xx: yo‘naltirish", status.s3],
            ["4xx: so‘rov xatosi", status.s4],
            ["5xx: server xatosi", status.s5],
          ]}
        />
      </div>
      {total === LINE_LIMIT && (
        <p className="text-sm leading-relaxed text-info">
          Faqat birinchi {LINE_LIMIT.toLocaleString("ru")} ta qator tahlil qilindi.
        </p>
      )}
      <LogTable
        id="log-suspicious"
        title="Shubhali so‘rovlar"
        columns={["Yo‘l", "Sabab"]}
        rows={summary.suspicious.map(({ path, reason, count }) => ({ cells: [path, reason], count }))}
        empty="Shubhali so‘rov topilmadi"
        note="Bu faqat urinish belgisi, hujum muvaffaqiyatli bo‘lgan degani emas."
      />
      <LogTable
        id="log-ips"
        title="Eng faol IP lar"
        columns={["IP"]}
        rows={summary.topIps.map(({ ip, count }) => ({ cells: [ip], count }))}
        empty="IP topilmadi"
      />
      <LogTable
        id="log-paths"
        title="Eng ko‘p so‘ralgan yo‘llar"
        columns={["Yo‘l"]}
        rows={summary.topPaths.map(byPath)}
        empty="Yo‘l topilmadi"
      />
      <LogTable
        id="log-errors"
        title="Xatolar (4xx/5xx)"
        columns={["Yo‘l"]}
        rows={summary.topErrors.map(byPath)}
        empty="Xato topilmadi"
      />
    </div>
  );
}

export function LogTool() {
  const [text, setText] = useState("");
  const [view, setView] = useState<View>({ step: "idle" });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const summary = analyzeAccessLog(text);
    setView(summary ? { step: "done", summary } : { step: "failed" });
  }

  return (
    <div className="card space-y-6 p-5 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="log-input" className="mb-2 block text-sm">
            Access log qatorlari
          </label>
          <textarea
            id="log-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            placeholder={'192.168.1.10 - - [10/Oct/2025:13:55:36 +0500] "GET /login HTTP/1.1" 200 1043'}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={view.step === "failed"}
            aria-describedby="log-hint"
            className="block w-full rounded border border-neon/60 bg-base p-3 text-sm aria-invalid:border-danger"
          />
          <p id="log-hint" className="mt-2 text-sm leading-relaxed text-muted">
            Log brauzeringizda tahlil qilinadi.
          </p>
        </div>
        <button type="submit" className="btn-primary">Tahlil qilish</button>
        {view.step === "failed" && (
          <p role="alert" className="text-sm leading-relaxed text-danger">
            Mos qator topilmadi. Nginx yoki Apache’ning access.log faylidan qatorlarni o‘zgartirmasdan
            nusxalang.
          </p>
        )}
      </form>

      <p role="status" className="sr-only">
        {view.step === "done" && "Log tahlil qilindi, natija pastda."}
      </p>
      {view.step === "done" && <Summary summary={view.summary} />}
    </div>
  );
}
