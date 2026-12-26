// app/darslar/[slug]/page.tsx
// Dars sahifasi. Tuzilishi hamma darsda bir xil:
// Nima u, Qanday ishlaydi, Nega muhim, Misol, Test.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LessonDiagram } from "@/components/LessonDiagram";
import { LessonDone } from "@/components/LessonDone";
import { LessonQuiz } from "@/components/LessonQuiz";
import { Terminal } from "@/components/Terminal";
import { getLesson, lessons } from "@/lib/lessons";
import { quizzes } from "@/lib/quizzes";

type Props = { params: Promise<{ slug: string }> };

// Build paytida har bir dars uchun tayyor HTML yaratiladi.
export const dynamicParams = false;
export const generateStaticParams = () => lessons.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lesson = getLesson((await params).slug);
  return { title: lesson?.title, description: lesson?.summary };
}

const SECTIONS = [
  { id: "nima-u", title: "Nima u" },
  { id: "qanday-ishlaydi", title: "Qanday ishlaydi" },
  { id: "nega-muhim", title: "Nega muhim" },
  { id: "misol", title: "Misol" },
  { id: "test", title: "Test" },
] as const;

function Section({ index, children }: { index: number; children: ReactNode }) {
  const { id, title } = SECTIONS[index];
  return (
    <section aria-labelledby={id} className="space-y-5 leading-reading">
      <h2 id={id} className="text-2xl font-bold text-neon">{title}</h2>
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

export default async function LessonPage({ params }: Props) {
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();

  const index = lessons.indexOf(lesson);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <div className="mx-auto grid max-w-6xl gap-x-16 px-5 pt-12 sm:pt-16 lg:grid-cols-[13rem_minmax(0,70ch)]">
      <aside className="hidden lg:block">
        <nav aria-label="Dars bo‘limlari" className="sticky top-24 text-sm">
          <ul className="space-y-1 border-l border-neon/25">
            {SECTIONS.map(({ id, title }) => (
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
          <Link href="/darslar" className="link">Darslar</Link>, {index + 1}/{lessons.length}
        </p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{lesson.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{lesson.summary}</p>

        <div className="mt-12 space-y-14">
          <Section index={0}>
            {lesson.what.map((text) => <p key={text}>{text}</p>)}
          </Section>

          <Section index={1}>
            <LessonDiagram slug={lesson.slug} caption={lesson.diagramCaption} />
            <ol className="list-decimal space-y-4 pl-7 marker:font-bold marker:text-neon">
              {lesson.how.map(({ title, text }) => (
                <li key={title} className="pl-1">
                  <strong>{title}.</strong> {text}
                </li>
              ))}
            </ol>
          </Section>

          <Section index={2}>
            {lesson.why.map((text) => <p key={text}>{text}</p>)}
            <h3 className="pt-2 text-lg font-bold">Qanday himoyalanish kerak</h3>
            <Bullets items={lesson.defense} />
          </Section>

          <Section index={3}>
            <p>{lesson.example.intro}</p>
            <Terminal lines={lesson.example.lines} />
            <h3 className="pt-2 text-lg font-bold">Natijani o‘qiymiz</h3>
            <Bullets items={lesson.example.explanation} />
            {lesson.tool && (
              <Link href={lesson.tool.href} className="btn-secondary">{lesson.tool.label}</Link>
            )}
          </Section>

          <Section index={4}>
            <LessonQuiz questions={quizzes[lesson.slug]} />
          </Section>

          <LessonDone slug={lesson.slug} />
        </div>

        <nav
          aria-label="Boshqa darslar"
          className="mt-16 grid gap-4 border-t border-neon/20 pt-8 sm:grid-cols-2"
        >
          {previous && (
            <Link
              href={`/darslar/${previous.slug}`}
              className="card block p-4 transition-colors hover:border-neon"
            >
              <span className="block text-sm text-muted">
                <span aria-hidden="true">← </span>Oldingi dars
              </span>
              <span className="mt-1 block font-bold text-neon">{previous.title}</span>
            </Link>
          )}
          <Link
            href={next ? `/darslar/${next.slug}` : "/amaliyot"}
            className="card block p-4 text-right transition-colors hover:border-neon sm:col-start-2"
          >
            <span className="block text-sm text-muted">
              {next ? "Keyingi dars" : "Darslar tugadi"}
              <span aria-hidden="true"> →</span>
            </span>
            <span className="mt-1 block font-bold text-neon">
              {next ? next.title : "Amaliyotga o‘tish"}
            </span>
          </Link>
        </nav>
      </article>
    </div>
  );
}
