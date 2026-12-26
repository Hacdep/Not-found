// components/Footer.tsx

export function Footer() {
  return (
    <footer className="mt-20 border-t border-neon/20">
      <div className="mx-auto max-w-6xl px-5 py-8 text-sm leading-relaxed text-muted">
        <p className="max-w-[64ch]">
          Pentest Toolkit faqat o‘rgatadi: begona tizimlarga hujum qilmaydi va parol,
          hash yoki Wi-Fi himoyasini buzmaydi. Bu ishlarni faqat o‘zingizning
          tizimingizda yoki ruxsat berilgan laboratoriyada bajaring. Terminal
          oynalaridagi natijalar — oldindan yozilgan namunalar.
        </p>
      </div>
    </footer>
  );
}
