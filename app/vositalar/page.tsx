// app/vositalar/page.tsx
// Hamma kalkulyatorlar bitta sahifada. Bo‘lim id lari lib/site.ts dagi tools bilan bir xil.
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CertTool } from "@/components/CertTool";
import { CvssTool } from "@/components/CvssTool";
import { EncoderTool } from "@/components/EncoderTool";
import { FileHashTool } from "@/components/FileHashTool";
import { HashTool } from "@/components/HashTool";
import { JwtTool } from "@/components/JwtTool";
import { LogTool } from "@/components/LogTool";
import { MailHeaderTool } from "@/components/MailHeaderTool";
import { PageIntro } from "@/components/PageIntro";
import { PasswordTool } from "@/components/PasswordTool";
import { SubnetTool } from "@/components/SubnetTool";
import type { Tool } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kalkulyatorlar",
  description:
    "Brauzerda ishlaydigan kalkulyatorlar: subnet, hash, encoder, sertifikat, JWT, CVSS, parol, fayl hashi, xat sarlavhalari va access log tahlili.",
};

type SectionProps = { id: Tool["id"]; title: string; intro: ReactNode; children: ReactNode };

function ToolSection({ id, title, intro, children }: SectionProps) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-2xl font-bold">{title}</h2>
      <p className="mb-6 mt-3 max-w-[68ch] leading-relaxed text-muted">{intro}</p>
      {children}
    </section>
  );
}

const LessonLink = ({ slug, children }: { slug: string; children: ReactNode }) => (
  <Link href={`/darslar/${slug}`} className="link">{children}</Link>
);

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-4xl px-5">
      <PageIntro title="Kalkulyatorlar">
        Ko‘pchilik vosita yozishingiz bilan yangilanadi. Hamma hisob-kitob brauzeringizda
        bajariladi: matn, sertifikat, log yoki fayl hech qayerga yuborilmaydi.
      </PageIntro>

      <div className="space-y-16">
        <ToolSection
          id="subnet"
          title="Subnet kalkulyatori"
          intro={
            <>
              Manzil va niqobni yozing: tarmoq qayerda boshlanib, qayerda tugashi va unga nechta
              qurilma sig‘ishi chiqadi. Tushuntirish:{" "}
              <LessonLink slug="tarmoq-skaneri">Tarmoq skaneri darsi</LessonLink>.
            </>
          }
        >
          <SubnetTool />
        </ToolSection>

        <ToolSection
          id="hash"
          title="Hash kalkulyatori"
          intro={
            <>
              Bitta harfni o‘zgartirib, hash qanday o‘zgarishini kuzating. Tushuntirish:{" "}
              <LessonLink slug="hashing">Hashing darsi</LessonLink>.
            </>
          }
        >
          <HashTool />
        </ToolSection>

        <ToolSection
          id="encoder"
          title="Encoder / Decoder"
          intro={
            <>
              Kodlash shifrlash emas, uni istagan odam asliga qaytaradi. Tushuntirish:{" "}
              <LessonLink slug="encoding">Encoding darsi</LessonLink>.
            </>
          }
        >
          <EncoderTool />
        </ToolSection>

        <ToolSection
          id="cert"
          title="Sertifikat tahlilchisi"
          intro={
            <>
              Saytning sertifikatini yopishtiring: u kimga, kim tomonidan va qachongacha
              berilganini ko‘rasiz. Tushuntirish:{" "}
              <LessonLink slug="tls">TLS va HTTPS darsi</LessonLink>.
            </>
          }
        >
          <CertTool />
        </ToolSection>

        <ToolSection
          id="jwt"
          title="JWT dekoderi"
          intro={
            <>
              JWT (JSON Web Token) saytga kirganingizdan keyin kimligingizni tasdiqlab yuradi. Uning
              ichi shifrlanmagan, faqat kodlangan, shuning uchun istagan odam o‘qiy oladi.
              Tushuntirish: <LessonLink slug="encoding">Encoding darsi</LessonLink>.
            </>
          }
        >
          <JwtTool />
        </ToolSection>

        <ToolSection
          id="cvss"
          title="CVSS 3.1 kalkulyatori"
          intro="CVSS (Common Vulnerability Scoring System) zaiflikka 0 dan 10 gacha ball beradi. Sakkizta mezonni tanlang: ball va uning qisqa yozuvi, ya’ni vektor, shu zahoti yangilanadi."
        >
          <CvssTool />
        </ToolSection>

        <ToolSection
          id="password"
          title="Parol entropiyasi"
          intro={
            <>
              Entropiya (entropy) parolni topish qanchalik qiyinligini bitlarda o‘lchaydi: har bir
              qo‘shimcha bit urinishlar sonini ikki barobar oshiradi. Parollar serverda qanday
              saqlanishi: <LessonLink slug="hashing">Hashing darsi</LessonLink>.
            </>
          }
        >
          <PasswordTool />
        </ToolSection>

        <ToolSection
          id="filehash"
          title="Fayl hashi (SHA-256)"
          intro={
            <>
              Yuklab olgan faylingiz hashini rasmiy saytda yozilgani bilan solishtiring. Bitta bayt
              farq qilsa ham, hash butunlay boshqa chiqadi. Tushuntirish:{" "}
              <LessonLink slug="hashing">Hashing darsi</LessonLink>.
            </>
          }
        >
          <FileHashTool />
        </ToolSection>

        <ToolSection
          id="mail"
          title="Xat sarlavhalari tahlilchisi"
          intro="Xatda ko‘rinadigan ism va manzilni soxtalashtirish oson, texnik sarlavhalarni esa qiyinroq. Gmail’da xatni ochib, uch nuqta menyusidan “Show original”ni tanlang va matnni shu yerga yopishtiring."
        >
          <MailHeaderTool />
        </ToolSection>

        <ToolSection
          id="log"
          title="Access log tahlilchisi"
          intro={
            <>
              Veb-server har bir so‘rovni access.log fayliga yozib boradi. Qatorlarni yopishtiring:
              kim ko‘p so‘rov yuborgani, qayerda xato chiqqani va hujum urinishlari ko‘rinadi.
              Tushuntirish: <LessonLink slug="http-sorovlar">HTTP darsi</LessonLink>.
            </>
          }
        >
          <LogTool />
        </ToolSection>
      </div>
    </div>
  );
}
