// app/toollar/[slug]/page.tsx
// Hamma tool uchun bitta sahifa. Mazmuni lib/tools.ts dan olinadi.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { OsTabs } from "@/components/OsTabs";
import { SandboxRunner } from "@/components/SandboxRunner";
import { Terminal } from "@/components/Terminal";
import { ToolIcon } from "@/components/ToolIcon";
import { TsharkPresets } from "@/components/TsharkPresets";
import { explainCommand } from "@/lib/explain";
import { isSandboxEnabled } from "@/lib/sandbox/config";
import { type SecurityTool, getCategory, getSecurityTool, securityTools } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };

// Build paytida har bir tool uchun tayyor HTML yaratiladi.
export const dynamicParams = false;
export const generateStaticParams = () => securityTools.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getSecurityTool((await params).slug);
  return { title: tool?.name, description: tool?.tagline };
}

const SECTIONS = {
  "bu-nima": "Bu nima?",
  imkoniyatlar: "Nima qila oladi?",
  qachon: "Qachon ishlatiladi?",
  ornatish: "O‘rnatish va ishga tushirish",
  "birinchi-qadam": "Birinchi qadam",
  sinov: "Faylingizda sinab ko‘ring",
  mashq: "Qonuniy mashq",
  hujjat: "Rasmiy hujjat",
} as const;

function Section({ id, children }: { id: keyof typeof SECTIONS; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-5 leading-reading">
      <h2 id={id} className="text-2xl font-bold text-neon">{SECTIONS[id]}</h2>
      {children}
    </section>
  );
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-2 pl-5 marker:text-neon">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link wrap-anywhere">
    {children}
    <span className="sr-only"> (yangi oynada)</span>
  </a>
);

/** Mashq havolasi saytning o'z sahifasiga ham, tashqariga ham olib borishi mumkin. */
const PracticeLink = ({ url, label }: { url: string; label: string }) =>
  url.startsWith("/") ? (
    <Link href={url} className="link">{label}</Link>
  ) : (
    <ExternalLink href={url}>{label}</ExternalLink>
  );

/** O'rnatib bo'lgan o'quvchini keyingi bo'limlarga olib boradi. */
function AfterInstall({ tool }: { tool: SecurityTool }) {
  const checkedInTerminal = Object.values(tool.install).some(
    (guide) => typeof guide.verify === "string",
  );
  return (
    <>
      <h3 className="pt-2 text-lg font-bold">O‘rnatdim, endi nima?</h3>
      <ol className="list-decimal space-y-3 pl-7 marker:font-bold marker:text-neon">
        <li className="pl-1">
          Yuqoridagi “O‘rnatilganini tekshirish” qadamini bajaring.
          {checkedInTerminal &&
            " “Command not found” yoki “is not recognized” degan xato chiqsa, terminalni yopib, qayta oching va yana urinib ko‘ring."}
        </li>
        <li className="pl-1">
          <a href="#birinchi-qadam" className="link">Birinchi qadam</a> bo‘limidagi zararsiz
          misolni bajaring va natijaning izohini o‘qing.
        </li>
        <li className="pl-1">
          Keyin mashq qilishga o‘ting, masalan: <PracticeLink {...tool.practice[0]} />. Boshqa
          joylar <a href="#mashq" className="link">Qonuniy mashq</a> bo‘limida.
        </li>
        <li className="pl-1">
          Boshqa imkoniyatlarini{" "}
          <ExternalLink href={tool.docsUrl}>rasmiy hujjatdan</ExternalLink> o‘rganing.
        </li>
      </ol>
    </>
  );
}

export default async function SecurityToolPage({ params }: Props) {
  const tool = getSecurityTool((await params).slug);
  if (!tool) notFound();

  const { firstStep } = tool;
  // Konteyner Vercel'da ishlamaydi, shuning uchun bo'lim faqat sandbox yoqilgan serverda chiqadi.
  const sandbox = isSandboxEnabled() ? tool.sandbox : undefined;
  const sections = Object.entries(SECTIONS).filter(([id]) => id !== "sinov" || sandbox);

  return (
    <div className="mx-auto grid max-w-6xl gap-x-16 px-5 pt-12 sm:pt-16 lg:grid-cols-[13rem_minmax(0,70ch)]">
      <aside className="hidden lg:block">
        <nav aria-label="Sahifa bo‘limlari" className="sticky top-24 text-sm">
          <ul className="space-y-1 border-l border-neon/25">
            {sections.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`} className="block py-1.5 pl-4 text-muted transition-colors hover:text-neon">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <article className="min-w-0">
        <p className="text-sm text-muted">
          <Link href="/toollar" className="link">Toollar</Link>,{" "}
          <Link href={`/toollar#${tool.category}`} className="link">
            {getCategory(tool.category).title}
          </Link>
        </p>
        <div className="mt-4 flex items-center gap-4">
          <ToolIcon slug={tool.slug} className="size-11 text-neon" />
          <h1 className="text-3xl font-bold sm:text-4xl">{tool.name}</h1>
        </div>
        <p className="mt-4 text-lg leading-relaxed text-muted">{tool.tagline}</p>

        <div className="mt-12 space-y-14">
          <Section id="bu-nima">
            {tool.what.map((text) => <p key={text}>{text}</p>)}
          </Section>

          <Section id="imkoniyatlar">
            <Bullets items={tool.features} />
          </Section>

          <Section id="qachon">
            <p>
              <strong>Bosqich:</strong> {tool.when.stage}.
            </p>
            <p>
              <strong>Misol:</strong> {tool.when.scenario}
            </p>
          </Section>

          <Section id="ornatish">
            <OsTabs install={tool.install} />
            <AfterInstall tool={tool} />
          </Section>

          <Section id="birinchi-qadam">
            <p>{firstStep.intro}</p>
            {firstStep.steps && (
              <ol className="list-decimal space-y-3 pl-7 marker:font-bold marker:text-neon">
                {firstStep.steps.map((step) => (
                  <li key={step} className="pl-1">{step}</li>
                ))}
              </ol>
            )}
            {firstStep.setup && (
              <div className="space-y-2">
                <p>{firstStep.setup.label}</p>
                <CodeBlock
                  command={firstStep.setup.command}
                  parts={explainCommand(firstStep.setup.command)}
                />
              </div>
            )}
            {firstStep.command && (
              <Terminal
                lines={[
                  { kind: "cmd", text: firstStep.command },
                  ...(firstStep.output ?? []).map((text) => ({ kind: "out" as const, text })),
                ]}
              />
            )}
            <h3 className="pt-2 text-lg font-bold">Natijani o‘qiymiz</h3>
            <Bullets items={firstStep.explanation} />
            {tool.slug === "wireshark" && <TsharkPresets />}
          </Section>

          {sandbox && (
            <Section id="sinov">
              {sandbox.intro.map((text) => <p key={text}>{text}</p>)}
              <SandboxRunner tool={sandbox.tool} />
              <h3 className="pt-2 text-lg font-bold">Natijani o‘qiymiz</h3>
              <Bullets items={sandbox.explanation} />
              <h3 className="pt-2 text-lg font-bold">Server bajaradigan buyruq</h3>
              <CodeBlock command={sandbox.command} parts={sandbox.parts} />
            </Section>
          )}

          <Section id="mashq">
            <ul className="space-y-5">
              {tool.practice.map(({ label, url, text }) => (
                <li key={url}>
                  <PracticeLink url={url} label={label} />
                  <p className="mt-1">{text}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="hujjat">
            <p>
              Barcha parametrlar va eng yangi ma’lumot:{" "}
              <ExternalLink href={tool.docsUrl}>
                {tool.docsUrl.replace(/^https?:\/\//, "")}
              </ExternalLink>
            </p>
          </Section>
        </div>
      </article>
    </div>
  );
}
