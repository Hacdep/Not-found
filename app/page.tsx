// app/page.tsx
// Bosh sahifa: hero, nimani o'rganasiz, darslar va kalkulyatorlar.
import Link from "next/link";
import { HeroTerminal } from "@/components/HeroTerminal";
import { LessonCard } from "@/components/LessonCard";
import { ToolCard } from "@/components/ToolCard";
import { lessons } from "@/lib/lessons";
import { tools } from "@/lib/site";

const SKILLS = [
  {
    title: "Tarmoqni ko‘rish",
    text: "Qaysi qurilma yoqilgan, qaysi port ochiq va bu nimani anglatishini tushunasiz.",
  },
  {
    title: "Skaner natijasini o‘qish",
    text: "open, closed va filtered so‘zlarini ko‘rib, qaysi himoya yetishmayotganini aytasiz.",
  },
  {
    title: "Hash va kodlashni ajratish",
    text: "Nega Base64 parolni himoya qilmasligini va parol qanday saqlanishini bilib olasiz.",
  },
  {
    title: "Qonuniy mashq qilish",
    text: "Bilimni kimgadir zarar yetkazmasdan sinaydigan laboratoriyalarni topasiz.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="border-b border-neon/20 bg-hero-grid bg-size-[auto,44px_44px,44px_44px]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-3xl font-extrabold leading-tight text-neon sm:text-4xl xl:text-5xl xl:leading-tight">
              Hujumni tushunsangiz, himoyani qura olasiz
            </h1>
            <p className="mt-6 max-w-[52ch] leading-relaxed">
              Tarmoq xavfsizligi asoslari o‘zbek tilida: 6 ta qisqa dars, sxemalar va
              brauzerning o‘zida ishlaydigan kalkulyatorlar. Oldindan bilim talab qilinmaydi.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={`/darslar/${lessons[0].slug}`} className="btn-primary">
                Birinchi darsni boshlash
              </Link>
              <Link href="/vositalar" className="btn-secondary">
                Kalkulyatorlarni ochish
              </Link>
            </div>
          </div>
          <HeroTerminal />
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-5 pt-16">
        <section>
          <h2 className="text-2xl font-bold">Nimani o‘rganasiz</h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {SKILLS.map(({ title, text }) => (
              <div key={title} className="border-l-2 border-neon/50 pl-5">
                <dt className="font-bold text-neon">{title}</dt>
                <dd className="mt-2 max-w-[52ch] text-sm leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Darslar</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Birinchi marta o‘qiyotgan bo‘lsangiz, 1-darsdan boshlang.
          </p>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((lesson, index) => (
              <li key={lesson.slug}>
                <LessonCard lesson={lesson} order={index + 1} />
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Kalkulyatorlar</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Yozgan matningiz brauzerdan tashqariga chiqmaydi.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>

        <section className="max-w-[68ch]">
          <h2 className="text-2xl font-bold">Bilimni qayerda sinash mumkin</h2>
          <p className="mt-3 leading-relaxed">
            Faqat ruxsat berilgan joyda.{" "}
            <Link href="/amaliyot" className="link">Qonuniy mashq joylari</Link> ro‘yxatini
            ko‘ring.
          </p>
        </section>
      </div>
    </>
  );
}
