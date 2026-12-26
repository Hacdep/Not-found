// app/toollar/page.tsx
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { SecurityToolCard } from "@/components/SecurityToolCard";
import { categories, securityTools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Toollar",
  description: "Kiberxavfsizlik mutaxassislari ishlatadigan dasturlar katalogi, o‘zbek tilida.",
};

export default function ToolCatalogPage() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <PageIntro title="Toollar">
        Kiberxavfsizlik mutaxassislari ishlatadigan dasturlar. Har birining sahifasida u
        nima ekani, qachon kerak bo‘lishi va qanday o‘rnatilishi tushuntiriladi.
      </PageIntro>

      <div className="space-y-14">
        {categories.map(({ id, title, description }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id} className="text-2xl font-bold">{title}</h2>
            <p className="mt-2 max-w-[70ch] leading-relaxed text-muted">{description}</p>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {securityTools
                .filter((tool) => tool.category === id)
                .map((tool) => (
                  <li key={tool.slug}>
                    <SecurityToolCard tool={tool} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
