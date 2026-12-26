<!-- README.md -->
# Pentest Toolkit

Tarmoq xavfsizligi asoslarini o‘zbek tilida o‘rgatadigan statik sayt. Hech narsani skan qilmaydi: terminal natijalari oldindan yozilgan namunalar, kalkulyatorlar esa faqat brauzerda ishlaydi. Ixtiyoriy sandbox ham tarmoqqa ulanmaydi, u faqat o‘quvchi yuklagan faylni o‘qiydi.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # barcha testlar
npm run typecheck  # TypeScript tekshiruvi
npm run build      # barcha sahifalarni statik HTML qilib tayyorlaydi
npm start          # tayyor saytni ochish
```

Node.js 22.18 yoki undan yangi versiya kerak (testlar TypeScript’ni to‘g‘ridan-to‘g‘ri ishga tushiradi).

## Vercel’ga joylash

Loyihani GitHub’ga yuklang va Vercel’da import qiling. Next.js avtomatik aniqlanadi, qo‘shimcha sozlama kerak emas.

Vercel’da konteyner ishlamaydi, shuning uchun u yerda sandbox bo‘limi ko‘rinmaydi.

## Sandbox (ixtiyoriy)

Wireshark sahifasidagi “Faylingizda sinab ko‘ring” bo‘limi: o‘quvchi pcap faylini yuklaydi, server uni Docker konteynerida tshark bilan o‘qiydi — faqat o‘qiydi, hech narsani buzmaydi.

Sandbox ataylab faqat fayl o‘qiydigan vositani (tshark) beradi. Parol, hash yoki Wi-Fi handshake buzadigan dasturlar (John, Hashcat, Aircrack-ng) ulanmagan: server yuklangan ma’lumot kimniki ekanini bila olmaydi, shuning uchun begona parollarni ham buzib berardi. O‘quvchi bunday vositalarni o‘z kompyuterida yoki ruxsat berilgan laboratoriyada sinaydi.

O‘z kompyuteringizda yoqish:

1. Docker’ni o‘rnating va ishga tushiring. Windows’da standart WSL 2 rejimi yetarli. Hyper-V yoki Docker VMM rejimida Settings > Resources > File sharing ro‘yxatiga `%TEMP%` papkasini ham qo‘shing.
2. `npm run sandbox:build` bilan tshark image’ini yig‘ing.
3. Loyiha papkasidagi `.env.local` fayliga `SANDBOX_ENABLED=1` deb yozing.
4. `npm run build`, keyin `npm start -- -H 127.0.0.1`. Shunda sayt faqat shu kompyuterda ochiladi.
5. `npm test` endi cheklovlarni haqiqiy konteynerda ham tekshiradi.

Ommaviy yoki davlat saytida sandbox’ni yoqmang. U o‘chiq turgani — standart holat (`SANDBOX_ENABLED` berilmaydi), shunda bo‘lim ham, API ham mavjud bo‘lmaydi. Sandbox’ni faqat alohida, himoyalangan, login talab qiladigan serverda yoqing.

Internetga ochishdan oldin:

- Kirish (login) va har bir foydalanuvchi uchun limit qo‘shing. Hozir faqat umumiy navbat bor.
- Docker’ni boshqaradigan jarayon serverda deyarli root huquqiga ega. Sandbox’ni saytdan alohida serverga chiqaring va rootless Docker yoki gVisor ishlating.
- Serverni bitta Node jarayonida ishlating, chunki navbat xotirada turadi.

## Nima qayerda

- `tailwind.config.ts`: ranglar, shrift, glow
- `lib/lessons.ts`: darslar matni
- `lib/tools.ts`: toollar katalogi
- `lib/explain.ts`: o‘rnatish buyruqlarining izohlari
- `lib/sandbox/`: fayl yuklash, navbat va konteyner; chegaralar `config.ts` da
- `components/LessonDiagram.tsx`: darslarning SVG sxemalari
- `lib/hash.ts`, `lib/md5.ts`, `lib/encoders.ts`: kalkulyatorlar mantig‘i
