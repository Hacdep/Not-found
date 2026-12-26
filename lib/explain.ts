// lib/explain.ts
// O'rnatish va tayyorgarlik buyruqlarini oddiy tilda tushuntiradi.
// Bu buyruqlar deyarli har bir tool'da takrorlanadi, shuning uchun izohlar
// lib/tools.ts da emas, shu yerda bir marta yoziladi.

export type CommandPart = {
  /** Buyruqning ekranda ko'rinadigan qismi */
  part: string;
  /** U nima qilishi */
  meaning: string;
};

type Rule = {
  pattern: RegExp;
  meaning: (match: RegExpMatchArray) => string;
  /** Juda uzun buyruqning qisqa ko'rinishi */
  short?: string;
};

const CONFIRM = "Tasdiq so‘rasa, Y yozib, Enter bosing.";

const RULES: Rule[] = [
  {
    pattern: /^brew install --cask (\S+)$/,
    meaning: ([, name]) =>
      `Homebrew ${name} dasturini yuklab oladi va Applications papkasiga joylaydi.`,
  },
  {
    pattern: /^brew install (\S+)$/,
    meaning: ([, name]) => `Homebrew ${name} paketini yuklab oladi va o‘rnatadi.`,
  },
  {
    pattern: /^choco install (\S+)$/,
    meaning: ([, name]) =>
      `Chocolatey ${name} paketini yuklab oladi va o‘rnatadi. ${CONFIRM} Avval Chocolatey’ning o‘zi o‘rnatilgan bo‘lishi kerak.`,
  },
  {
    pattern: /^winget install \S+$/,
    meaning: () =>
      "Windows’ning o‘z paket menejeri (winget) dasturni yuklab oladi va o‘rnatadi.",
  },
  {
    pattern: /^wsl --install$/,
    meaning: () => "Windows ichida ishlaydigan Linux muhitini (Ubuntu) o‘rnatadi.",
  },
  {
    pattern: /^sudo apt update$/,
    meaning: () => "Paketlar ro‘yxatini yangilaydi. Hali hech narsa o‘rnatmaydi.",
  },
  {
    pattern: /^sudo apt install (\S+)$/,
    meaning: ([, name]) => `${name} paketini yuklab oladi va o‘rnatadi. ${CONFIRM}`,
  },
  {
    pattern: /^sudo dnf install (\S+)$/,
    meaning: ([, name]) =>
      `Fedora omboridan ${name} paketini yuklab oladi va o‘rnatadi. ${CONFIRM}`,
  },
  {
    pattern: /^sudo pacman -S (\S+)$/,
    meaning: ([, name]) =>
      `Arch omboridan ${name} paketini yuklab oladi va o‘rnatadi. ${CONFIRM}`,
  },
  {
    pattern: /^go install \S+@latest$/,
    meaning: () =>
      "Go dasturning eng yangi rasmiy kodini yuklab oladi va undan tayyor dastur yig‘adi. Avval Go tili o‘rnatilgan bo‘lishi kerak.",
  },
  {
    pattern: /^docker pull \S+$/,
    meaning: () =>
      "Dasturning tayyor Docker nusxasini yuklab oladi. Hali ishga tushirmaydi.",
  },
  {
    pattern: /^git clone --depth 1 \S+ (\S+)$/,
    meaning: ([, folder]) =>
      `Rasmiy kodni ${folder} papkasiga yuklab oladi. --depth 1 faqat oxirgi versiyani olishni bildiradi.`,
  },
  {
    pattern: /^curl \S+ > (\S+)$/,
    meaning: ([, file]) =>
      `Rasmiy o‘rnatish skriptini internetdan olib, ${file} fayliga saqlaydi.`,
    short: "curl ... > msfinstall",
  },
  {
    pattern: /^chmod 755 (\S+)$/,
    meaning: ([, file]) => `${file} fayliga ishga tushirish ruxsatini beradi.`,
  },
  {
    pattern: /^\.\/(\S+)$/,
    meaning: ([, file]) => `${file} skriptini ishga tushiradi, u dasturni o‘rnatadi.`,
  },
  {
    pattern: /^mkdir -p ([^/\s]+)\/(\S+)$/,
    meaning: ([, parent, child]) =>
      `${parent} papkasini va uning ichida ${child} papkasini yaratadi.`,
  },
  {
    pattern: /^cd (\S+)$/,
    meaning: ([, folder]) => `${folder} papkasiga kiradi.`,
  },
  {
    pattern: /^printf '.+' > (\S+)$/,
    meaning: ([, file]) =>
      `So‘zlar ro‘yxatini ${file} fayliga yozadi, har birini alohida qatorga.`,
  },
  {
    pattern: /^python3 -m http\.server (\d+) --bind 127\.0\.0\.1$/,
    meaning: ([, port]) =>
      `Shu papkani 127.0.0.1:${port} manzilida kichik sayt qilib ochadi. U faqat o‘z kompyuteringizda ko‘rinadi.`,
  },
];

/**
 * Buyruqni "&&" bo'yicha qismlarga ajratib, har birining izohini qaytaradi.
 * Notanish qism tashlab ketiladi: noto'g'ri izohdan izohsiz qolgani yaxshi.
 */
export function explainCommand(command: string): CommandPart[] {
  return command.split(" && ").flatMap((part) => {
    for (const { pattern, meaning, short } of RULES) {
      const match = part.match(pattern);
      if (match) return [{ part: short ?? part, meaning: meaning(match) }];
    }
    return [];
  });
}
