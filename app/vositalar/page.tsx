// app/vositalar/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { EncoderTool } from "@/components/EncoderTool";
import { HashTool } from "@/components/HashTool";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Kalkulyatorlar",
  description: "Brauzerda ishlaydigan hash kalkulyatori va Base64, URL, Hex encoder.",
};

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-4xl px-5">
      <PageIntro title="Kalkulyatorlar">
        Natija yozishingiz bilan yangilanadi. Hamma hisob-kitob brauzeringizda bajariladi,
        matn hech qayerga yuborilmaydi.
      </PageIntro>

      <div className="space-y-16">
        <section aria-labelledby="hash">
          <h2 id="hash" className="text-2xl font-bold">Hash kalkulyatori</h2>
          <p className="mb-6 mt-3 max-w-[68ch] leading-relaxed text-muted">
            Bitta harfni o‘zgartirib, hash qanday o‘zgarishini kuzating. Tushuntirish:{" "}
            <Link href="/darslar/hashing" className="link">Hashing darsi</Link>.
          </p>
          <HashTool />
        </section>

        <section aria-labelledby="encoder">
          <h2 id="encoder" className="text-2xl font-bold">Encoder / Decoder</h2>
          <p className="mb-6 mt-3 max-w-[68ch] leading-relaxed text-muted">
            Kodlash shifrlash emas, uni istagan odam asliga qaytaradi. Tushuntirish:{" "}
            <Link href="/darslar/encoding" className="link">Encoding darsi</Link>.
          </p>
          <EncoderTool />
        </section>
      </div>
    </div>
  );
}
