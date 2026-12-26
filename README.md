<!-- README.md -->
# Pentest Toolkit

Tarmoq xavfsizligi asoslarini o‘zbek tilida o‘rgatadigan statik sayt. Hech narsani skan qilmaydi: terminal natijalari oldindan yozilgan namunalar, kalkulyatorlar esa faqat brauzerda ishlaydi.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # hash va encoder testlari
npm run typecheck  # TypeScript tekshiruvi
npm run build      # barcha sahifalarni statik HTML qilib tayyorlaydi
npm start          # tayyor saytni ochish
```

Node.js 22.18 yoki undan yangi versiya kerak (testlar TypeScript’ni to‘g‘ridan-to‘g‘ri ishga tushiradi).

## Vercel’ga joylash

Loyihani GitHub’ga yuklang va Vercel’da import qiling. Next.js avtomatik aniqlanadi, qo‘shimcha sozlama kerak emas.

## Nima qayerda

- `tailwind.config.ts`: ranglar, shrift, glow
- `lib/lessons.ts`: darslar matni
- `lib/tools.ts`: toollar katalogi
- `lib/explain.ts`: o‘rnatish buyruqlarining izohlari
- `components/LessonDiagram.tsx`: darslarning SVG sxemalari
- `lib/hash.ts`, `lib/md5.ts`, `lib/encoders.ts`: kalkulyatorlar mantig‘i
