// app/cheatsheet/page.tsx
// Qo‘llanma: buyruq, kod va portlar jadvali. Mazmuni lib/cheatsheet.ts dan olinadi.
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { CHEATSHEET } from "@/lib/cheatsheet";

export const metadata: Metadata = {
  title: "Qo‘llanma",
  description:
    "Nmap, tshark, curl va OpenSSL buyruqlari, HTTP status kodlari va ko‘p uchraydigan portlar bitta sahifada.",
};

export default function CheatSheetPage() {
  return (
    <div className="mx-auto max-w-4xl px-5">
      <PageIntro title="Qo‘llanma">
        Ko‘p kerak bo‘ladigan buyruq, kod va portlar bitta joyda. Ma’nosi esdan chiqqanda qarab
        olish uchun, batafsil tushuntirish esa darslarda.
      </PageIntro>

      <div className="space-y-14">
        {CHEATSHEET.map(({ id, title, intro, rows }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`} className="text-2xl font-bold">{title}</h2>
            <p className="mb-5 mt-3 max-w-[68ch] leading-relaxed text-muted">{intro}</p>
            <div
              role="region"
              aria-labelledby={`${id}-title`}
              tabIndex={0}
              className="card overflow-x-auto"
            >
              <table className="w-full text-left text-sm leading-relaxed">
                <caption className="sr-only">{title}</caption>
                <thead className="text-muted">
                  <tr className="border-b border-neon/25">
                    <th scope="col" className="px-4 py-3 font-normal">Buyruq / parametr</th>
                    <th scope="col" className="px-4 py-3 font-normal">Nima qiladi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neon/15">
                  {rows.map(({ key, text }) => (
                    <tr key={key} className="align-top">
                      <th scope="row" className="min-w-32 px-4 py-3 font-normal sm:w-64">
                        <code className="text-neon wrap-anywhere">{key}</code>
                      </th>
                      <td className="min-w-48 px-4 py-3">{text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
