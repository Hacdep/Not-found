// app/amaliyot/page.tsx
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Amaliyot",
  description: "TryHackMe, Hack The Box, DVWA va Metasploitable: qonuniy mashq joylari.",
};

type Lab = { name: string; url: string; fit: string; text: string };

const ONLINE: Lab[] = [
  {
    name: "TryHackMe",
    url: "https://tryhackme.com/",
    fit: "Birinchi qadam uchun",
    text: "Topshiriqlar tushuntirish bilan birga beriladi va qadam-baqadam olib boradi. Mashq mashinasi brauzerda ochiladi.",
  },
  {
    name: "Hack The Box",
    url: "https://www.hackthebox.com/",
    fit: "Asoslarni bilganlar uchun",
    text: "Mashinalar kam ko‘rsatma bilan beriladi, yechimni o‘zingiz qidirasiz. O‘qish uchun alohida Academy bo‘limi bor.",
  },
];

const LOCAL: Lab[] = [
  {
    name: "DVWA",
    url: "https://github.com/digininja/DVWA",
    fit: "Veb xavfsizlik uchun",
    text: "Damn Vulnerable Web Application: ataylab zaif yozilgan veb-ilova. Qiyinlik darajasini o‘zingiz tanlaysiz va himoyalangan kodni ham ko‘rasiz.",
  },
  {
    name: "Metasploitable 2",
    url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
    fit: "Tarmoq va enumeration uchun",
    text: "Eski va zaif xizmatlar o‘rnatilgan Linux virtual mashinasi. Darslardagi misollar shunday serverga asoslangan.",
  },
];

const LabList = ({ labs }: { labs: Lab[] }) => (
  <ul className="mt-6 grid gap-5 sm:grid-cols-2">
    {labs.map(({ name, url, fit, text }) => (
      <li key={name} className="card flex flex-col p-5">
        <h3 className="text-lg font-bold text-neon">{name}</h3>
        <p className="mt-1 text-sm text-muted">{fit}</p>
        <p className="mb-5 mt-3 text-sm leading-relaxed">{text}</p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="link mt-auto self-start text-sm">
          {name} saytini ochish
          <span className="sr-only"> (yangi oynada)</span>
        </a>
      </li>
    ))}
  </ul>
);

export default function PracticePage() {
  return (
    <div className="mx-auto max-w-4xl px-5">
      <PageIntro title="Amaliyot">
        Bu joylar aynan mashq uchun yaratilgan, shuning uchun ularda sinab ko‘rish
        qonuniy. Har bir platformaning qoidalarini o‘qing va faqat sizga berilgan mashina
        bilan ishlang.
      </PageIntro>

      <div className="space-y-14">
        <section>
          <h2 className="text-2xl font-bold">Onlayn platformalar</h2>
          <LabList labs={ONLINE} />
        </section>

        <section>
          <h2 className="text-2xl font-bold">O‘z kompyuteringizda</h2>
          <LabList labs={LOCAL} />
          <div className="mt-6 rounded-md border border-info/50 p-5 text-sm leading-relaxed">
            <h3 className="font-bold text-info">Zaif mashinani internetga ulamang</h3>
            <p className="mt-2">
              DVWA va Metasploitable ataylab himoyasiz. Ularni virtual mashinada ishga
              tushiring va tarmoq turini Host-only qilib qo‘ying. Shunda ularga faqat o‘z
              kompyuteringizdan kirish mumkin bo‘ladi.
            </p>
          </div>
        </section>

        <section className="max-w-[68ch]">
          <h2 className="text-2xl font-bold">Boshqa saytlarda sinash mumkinmi?</h2>
          <p className="mt-4 leading-relaxed">
            Egasining yozma ruxsatisiz yo‘q. Ruxsatsiz tekshirish, niyatingiz yaxshi
            bo‘lsa ham, qonunbuzarlik bo‘lishi mumkin.
          </p>
        </section>
      </div>
    </div>
  );
}
