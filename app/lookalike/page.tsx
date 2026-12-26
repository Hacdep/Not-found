// app/lookalike/page.tsx
// "Lookalike domenlar" sahifasi: brendga o'xshash domenlarni topish va tekshirish — himoya uchun.
import type { Metadata } from "next";
import { LookalikeTool } from "@/components/LookalikeTool";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Lookalike domenlar",
  description:
    "O‘z brendingizga o‘xshash (typosquatting, homograf) domenlarni toping va ularning DNS A yozuvlarini tekshiring. Himoyaviy vosita.",
};

export default function LookalikePage() {
  return (
    <div className="mx-auto max-w-4xl px-5">
      <PageIntro title="Lookalike domenlar">
        Brendingizga o‘xshash domenlarni oldindan toping — ulardan foydalanuvchilaringizni
        aldashga urinishlari mumkin. Faqat ommaviy DNS A yozuvlari tekshiriladi; domenlarga
        HTTP so‘rov yuborilmaydi.
      </PageIntro>

      <LookalikeTool />

      <div className="mt-12 space-y-8">
        <section aria-labelledby="homograf">
          <h2 id="homograf" className="text-xl font-bold">Homograf hujum</h2>
          <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">
            Lotin harflariga o‘xshab ko‘rinadigan boshqa alifbo harflari (masalan, kirill
            «а», «е», «о») domenda ishlatiladi. Ko‘zga bir xil, lekin manzil butunlay boshqa.
            Brauzer bunday domenni <span className="text-info">Punycode</span> (xn--…)
            ko‘rinishida saqlaydi — shuning uchun jadvalda har bir variantning Punycode shakli
            ko‘rsatiladi.
          </p>
        </section>

        <section aria-labelledby="typo">
          <h2 id="typo" className="text-xl font-bold">Typosquatting</h2>
          <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">
            Terishda tez-tez uchraydigan xatolardan foydalaniladi: harf tushib qolishi
            (yandx.com), takrorlanishi (yanndex.com), o‘rin almashishi (yadnex.com) yoki
            yondosh klavishga bosilishi. Foydalanuvchi adashib yozsa, o‘sha domenga tushadi.
          </p>
        </section>

        <section aria-labelledby="tld">
          <h2 id="tld" className="text-xl font-bold">TLD, prefiks va suffiks</h2>
          <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">
            Bir xil nom boshqa zona bilan olinadi (yandex.net, yandex.org) yoki nomga qo‘shimcha
            so‘z qo‘shiladi (login-yandex.com, yandex-secure.com). Bunday nomlar rasmiyday
            tuyuladi, lekin sizga tegishli emas.
          </p>
        </section>
      </div>

      <div className="mt-10 rounded-md border border-info/50 p-5 text-sm leading-relaxed">
        <h3 className="font-bold text-info">Mas’uliyat bilan ishlating</h3>
        <p className="mt-2 text-muted">
          Bu vosita faqat <span className="text-ink">o‘z brendingizni himoya qilish</span> uchun:
          o‘xshash domenlarni oldindan ko‘rib, ro‘yxatdan o‘tkazish yoki kuzatuvga olish mumkin.
          Boshqa birovning nomiga o‘xshash domen ro‘yxatdan o‘tkazish, fishing yoki aldash
          uchun ishlatish qonunga xilof. Vosita hech qanday hujum qilmaydi — faqat domen
          nomlarini hisoblaydi va ommaviy DNS yozuvlarini so‘raydi.
        </p>
      </div>
    </div>
  );
}
