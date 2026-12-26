// lib/tools.ts
// Toollar katalogining barcha ma'lumoti. /toollar va /toollar/[slug] sahifalari
// faqat shu fayldan o'qiydi: yangi tool uchun securityTools'ga yozuv qo'shish kifoya.
import type { CommandPart } from "./explain.ts";
import type { SandboxToolId } from "./sandbox/shared.ts";

export type ToolCategory = "recon" | "web" | "password" | "network" | "framework";
export type OsName = "mac" | "windows" | "linux";

/** Har birining ikonkasi components/ToolIcon.tsx da chizilgan. */
export type ToolSlug =
  | "nmap"
  | "wireshark"
  | "burp-suite"
  | "metasploit"
  | "john-the-ripper"
  | "hashcat"
  | "sqlmap"
  | "hydra"
  | "nikto"
  | "ffuf"
  | "gobuster"
  | "netcat"
  | "aircrack-ng";

/** O'rnatishning bitta usuli: buyruq yoki yuklab olish havolasi bilan. */
export type InstallStep = {
  label: string;
  command?: string;
  link?: { label: string; url: string };
};

export type InstallGuide = {
  steps: InstallStep[];
  /** O'rnatilganini tekshirish: buyruq yoki oynali dastur uchun izoh */
  verify: string | { text: string };
  note?: string;
};

export type SecurityTool = {
  slug: ToolSlug;
  name: string;
  category: ToolCategory;
  /** Bir qatorlik tavsif */
  tagline: string;
  /** Bu nima? */
  what: string[];
  /** Nima qila oladi? */
  features: string[];
  /** Qachon ishlatiladi? */
  when: { stage: string; scenario: string };
  /** O'rnatish va ishga tushirish */
  install: Record<OsName, InstallGuide>;
  /** Birinchi qadam: zararsiz misol, faqat o'z kompyuterida */
  firstStep: {
    intro: string;
    /** Oynali dastur uchun: ketma-ket bajariladigan qadamlar */
    steps?: string[];
    /** Asosiy buyruqdan oldin, alohida terminalda bajariladi */
    setup?: { label: string; command: string };
    command?: string;
    output?: string[];
    explanation: string[];
  };
  /** O'z faylini server sandboxida sinash (lib/sandbox). Hozircha faqat Wireshark'da bor. */
  sandbox?: {
    tool: SandboxToolId;
    intro: string[];
    explanation: string[];
    /** Server bajaradigan buyruq, fayl nomi o'quvchi uchun tushunarli qilib yozilgan */
    command: string;
    parts: CommandPart[];
  };
  /** Qonuniy mashq */
  practice: { label: string; url: string; text: string }[];
  /** Rasmiy hujjat */
  docsUrl: string;
};

export const categories: { id: ToolCategory; title: string; description: string }[] = [
  {
    id: "recon",
    title: "Razvedka va skanerlash",
    description: "Tarmoqda nimalar borligini va qaysi xizmatlar ishlayotganini aniqlaydi.",
  },
  {
    id: "web",
    title: "Veb-ilova testi",
    description: "Sayt va veb-serverlardagi zaif joylarni topishga yordam beradi.",
  },
  {
    id: "password",
    title: "Parol",
    description: "Parollar qanchalik mustahkam ekanini tekshiradi.",
  },
  {
    id: "network",
    title: "Tarmoq",
    description: "Tarmoqdagi ma’lumot oqimini ko‘rsatadi va ulanishlarni sinaydi.",
  },
  {
    id: "framework",
    title: "Ekspluatatsiya freymvorki",
    description: "Topilgan zaiflik haqiqatan xavfli ekanini laboratoriyada isbotlaydi.",
  },
];

export const securityTools: SecurityTool[] = [
  {
    slug: "nmap",
    name: "Nmap",
    category: "recon",
    tagline: "Tarmoqdagi qurilmalar, ochiq portlar va xizmatlarni aniqlaydi.",
    what: [
      "Nmap (Network Mapper) tarmoqni o‘rganadigan bepul va ochiq kodli dastur. U qurilmalarga maxsus paketlar yuboradi va qaytgan javobga qarab tarmoq xaritasini tuzadi.",
      "Dastur terminalda ishlaydi. Buyruq yozishni yoqtirmaydiganlar uchun uning Zenmap nomli oynali ko‘rinishi ham bor. Tizim administratorlari Nmap’dan o‘z serverlarini tekshirishda, xavfsizlik mutaxassislari esa ruxsat berilgan testning birinchi qadamida foydalanadi.",
    ],
    features: [
      "Tarmoqda qaysi qurilmalar yoqilganini topadi",
      "Qaysi portlar ochiq, yopiq yoki firewall bilan to‘silganini ko‘rsatadi",
      "Portda ishlayotgan dastur nomi va versiyasini aniqlaydi",
      "Qurilmaning operatsion tizimini taxmin qiladi",
      "Tayyor skriptlar (NSE) bilan qo‘shimcha tekshiruv o‘tkazadi",
      "Natijani fayl qilib saqlaydi, keyingi skan bilan solishtirish mumkin",
    ],
    when: {
      stage: "Razvedka va skanerlash, ya’ni testning boshlanishi",
      scenario:
        "Kompaniya o‘z serverini yangiladi va tashqariga faqat veb-sayt ochiq qolganiga ishonch hosil qilmoqchi. Administrator serverni Nmap bilan tekshiradi va 3306-port ham ochiqligini ko‘radi: ma’lumotlar bazasi internetga chiqib qolgan. U portni firewall’da yopadi va skanni takrorlab, natijani tasdiqlaydi.",
    },
    install: {
      mac: {
        steps: [
          { label: "Homebrew orqali", command: "brew install nmap" },
          {
            label: "Yoki rasmiy .dmg installer",
            link: { label: "nmap.org’dan yuklab olish", url: "https://nmap.org/download.html#macosx" },
          },
        ],
        verify: "nmap --version",
        note: "Homebrew o‘rnatilmagan bo‘lsa, avval brew.sh saytidagi yo‘riqnomaga qarang.",
      },
      windows: {
        steps: [
          {
            label: "Rasmiy installer (tavsiya etiladi)",
            link: { label: "nmap.org’dan yuklab olish", url: "https://nmap.org/download.html#windows" },
          },
          {
            label: "Yoki Chocolatey orqali, administrator huquqi bilan ochilgan PowerShell’da",
            command: "choco install nmap",
          },
        ],
        verify: "nmap --version",
        note: "Nmap’ga Npcap drayveri kerak. Rasmiy installer uni o‘zi taklif qiladi, rozilik bering. O‘rnatib bo‘lgach, terminalni yopib qayta oching.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install nmap" },
          { label: "Fedora", command: "sudo dnf install nmap" },
          { label: "Arch Linux", command: "sudo pacman -S nmap" },
        ],
        verify: "nmap --version",
        note: "Kali Linux’da Nmap odatda oldindan o‘rnatilgan bo‘ladi.",
      },
    },
    firstStep: {
      intro:
        "O‘z kompyuteringizni tekshiring. 127.0.0.1 manzili doim o‘zingizni bildiradi, so‘rovlar kompyuterdan tashqariga chiqmaydi.",
      command: "nmap 127.0.0.1",
      output: [
        "Nmap scan report for localhost (127.0.0.1)",
        "Host is up (0.00010s latency).",
        "Not shown: 998 closed tcp ports (conn-refused)",
        "PORT    STATE SERVICE",
        "22/tcp  open  ssh",
        "631/tcp open  ipp",
        "Nmap done: 1 IP address (1 host up) scanned in 0.08 seconds",
      ],
      explanation: [
        "Not shown: 998 closed: Nmap odatda eng ko‘p uchraydigan 1000 ta portni tekshiradi. Ulardan 998 tasi yopiq ekan.",
        "22/tcp open ssh: kompyuterga masofadan kirish xizmati yoqilgan. Undan foydalanmasangiz, o‘chirib qo‘ying.",
        "631/tcp open ipp: printer xizmati. Linux va macOS’da ko‘p uchraydi.",
        "Sizda boshqa portlar chiqishi yoki birorta ham ochiq port bo‘lmasligi mumkin, bu normal holat.",
      ],
    },
    practice: [
      {
        label: "TryHackMe: Nmap xonasi",
        url: "https://tryhackme.com/room/furthernmap",
        text: "Nmap’ni bosqichma-bosqich o‘rgatadi, skan qilinadigan mashinani o‘zi beradi.",
      },
      {
        label: "scanme.nmap.org",
        url: "https://nmap.org/book/man-examples.html",
        text: "Nmap jamoasi mashq uchun ochgan server. Uni faqat Nmap bilan, kuniga ko‘pi bilan 12 marta skan qilishga ruxsat berilgan. Boshqa turdagi testlar taqiqlangan. Qoidasi havoladagi rasmiy hujjatda.",
      },
      {
        label: "Metasploitable 2",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        text: "O‘z kompyuteringizdagi virtual laboratoriya. Ochiq portlari ko‘p, natijani o‘qishni mashq qilishga qulay.",
      },
    ],
    docsUrl: "https://nmap.org/book/man.html",
  },
  {
    slug: "burp-suite",
    name: "Burp Suite",
    category: "web",
    tagline: "Brauzer va sayt orasidagi so‘rovlarni ko‘rsatadi va o‘zgartiradi.",
    what: [
      "Burp Suite veb-ilovalarni tekshirish uchun oynali dastur. U brauzer va sayt o‘rtasida vositachi (proxy) bo‘lib turadi: har bir so‘rov va javob avval Burp’dan o‘tadi, siz esa ularni o‘qiysiz.",
      "Uni PortSwigger kompaniyasi ishlab chiqadi. Community nashri bepul va o‘rganish uchun yetarli. Pullik Professional nashrida avtomatik skaner ham bor.",
    ],
    features: [
      "Proxy: so‘rov va javoblarni ushlab, tarixini saqlaydi",
      "Repeater: bitta so‘rovni o‘zgartirib, qayta-qayta yuboradi",
      "Intruder: so‘rovning bir qismiga turli qiymatlarni qo‘yib sinaydi (bepul nashrda sekin)",
      "Decoder: Base64, URL va boshqa kodlarni o‘giradi",
      "Comparer: ikki javob orasidagi farqni ko‘rsatadi",
    ],
    when: {
      stage: "Veb-ilova testi, sayt tuzilishi o‘rganilgandan keyin",
      scenario:
        "Dasturchi do‘kon saytini yozdi va narx serverda tekshirilishiga ishonch hosil qilmoqchi. U test nusxasida so‘rovni Repeater’ga yuboradi va narxni 1 so‘mga o‘zgartiradi. Server buni qabul qilsa, xato topildi: narx brauzerdan emas, bazadan olinishi kerak.",
    },
    install: {
      mac: {
        steps: [
          { label: "Homebrew orqali", command: "brew install --cask burp-suite" },
          {
            label: "Yoki rasmiy installer",
            link: { label: "portswigger.net’dan yuklab olish", url: "https://portswigger.net/burp/communitydownload" },
          },
        ],
        verify: { text: "Burp Suite’ni oching. Boshlang‘ich oynada nashr nomi va versiya ko‘rinadi." },
      },
      windows: {
        steps: [
          {
            label: "Rasmiy installer",
            link: { label: "portswigger.net’dan yuklab olish", url: "https://portswigger.net/burp/communitydownload" },
          },
        ],
        verify: { text: "Start menyusidan Burp Suite’ni oching. Boshlang‘ich oynada nashr nomi va versiya ko‘rinadi." },
        note: "Java’ni alohida o‘rnatish shart emas, u installer ichida bor.",
      },
      linux: {
        steps: [
          {
            label: "Rasmiy installer (hamma distributiv uchun)",
            link: { label: "portswigger.net’dan yuklab olish", url: "https://portswigger.net/burp/communitydownload" },
          },
          { label: "Kali Linux", command: "sudo apt update && sudo apt install burpsuite" },
        ],
        verify: { text: "Dasturlar menyusidan Burp Suite’ni oching. Boshlang‘ich oynada nashr nomi va versiya ko‘rinadi." },
        note: "Yuklab olingan .sh faylga avval ishga tushirish ruxsatini bering (chmod +x), keyin uni oching.",
      },
    },
    firstStep: {
      intro: "Burp’ning o‘z brauzerida mashq saytini ochib, bitta so‘rovni ko‘rib chiqing. Hech narsani o‘zgartirmaysiz, faqat o‘qiysiz.",
      steps: [
        "Dasturni oching, Temporary project’ni tanlang va Start Burp’ni bosing.",
        "Proxy bo‘limiga o‘ting va Open browser tugmasini bosing. Burp’ning brauzeri ochiladi.",
        "Unda o‘z kompyuteringizdagi DVWA’ni yoki portswigger.net/web-security sahifasini oching.",
        "Burp’da Proxy ichidagi HTTP history’ga o‘ting va ro‘yxatdagi birinchi so‘rovni bosing.",
      ],
      explanation: [
        "Request oynasi: brauzer nima so‘raganini ko‘rsatadi. Birinchi qatorda metod (GET) va manzil turadi.",
        "Response oynasi: server javobi. Birinchi qatordagi 200 hammasi joyida ekanini bildiradi.",
        "Bitta sahifa uchun o‘nlab so‘rov chiqishi normal: rasm, uslub va skriptlar alohida yuklanadi.",
        "Sahifa ochilmay qolsa, Intercept yoqilgan bo‘lishi mumkin. Uni Intercept off holatiga o‘tkazing.",
      ],
    },
    practice: [
      {
        label: "PortSwigger Web Security Academy",
        url: "https://portswigger.net/web-security",
        text: "Burp’ni yaratganlarning bepul kursi. Har mavzuda brauzerda ochiladigan laboratoriya bor.",
      },
      {
        label: "TryHackMe: Burp Suite Basics",
        url: "https://tryhackme.com/room/burpsuitebasics",
        text: "Dastur oynalari bilan birma-bir tanishtiradi.",
      },
      {
        label: "DVWA",
        url: "https://github.com/digininja/DVWA",
        text: "O‘z kompyuteringizda ishlaydigan, ataylab zaif yozilgan veb-ilova.",
      },
    ],
    docsUrl: "https://portswigger.net/burp/documentation/desktop",
  },
  {
    slug: "sqlmap",
    name: "sqlmap",
    category: "web",
    tagline: "Saytda SQL injection zaifligi bor-yo‘qligini tekshiradi.",
    what: [
      "sqlmap SQL injection zaifligini topadigan bepul va ochiq kodli dastur. Bu zaiflikda foydalanuvchi yozgan matn bazaga yuboriladigan buyruqning bir qismiga aylanib qoladi.",
      "Dastur Python’da yozilgan va terminalda ishlaydi. U tekshirilayotgan parametrga turli qiymatlar yuborib, server javobidagi farqdan zaiflik bor yoki yo‘qligini aniqlaydi.",
    ],
    features: [
      "Parametr SQL injection’ga zaifligini avtomatik tekshiradi",
      "MySQL, PostgreSQL, Oracle, SQL Server va boshqa bazalarni taniydi",
      "Baza turi va versiyasini aniqlaydi",
      "Zaiflikning haqiqiy ta’sirini ko‘rsatadi: qaysi ma’lumot ochilib qolishi mumkin",
      "Tekshiruv jarayonini saqlaydi va keyin davom ettiradi",
    ],
    when: {
      stage: "Veb-ilova testi, bazaga murojaat qiladigan parametrlar topilgandan keyin",
      scenario:
        "Jamoa eski saytning qidiruv sahifasini xavfsiz usulga (parametrli so‘rov) o‘tkazdi. Tester saytning test nusxasida shu sahifani sqlmap bilan tekshiradi. Dastur zaiflik topmasa, tuzatish ishlagan. Topsa, hisobotda qaysi parametr ekani ko‘rsatiladi.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install sqlmap" }],
        verify: "sqlmap --version",
      },
      windows: {
        steps: [
          { label: "Python kerak", link: { label: "python.org’dan yuklab olish", url: "https://www.python.org/downloads/" } },
          {
            label: "Rasmiy usul: Git bilan yuklab olish",
            command: "git clone --depth 1 https://github.com/sqlmapproject/sqlmap.git sqlmap-dev",
          },
        ],
        verify: "python sqlmap-dev/sqlmap.py --version",
        note: "Windows’da quyidagi misoldagi sqlmap o‘rniga python sqlmap-dev/sqlmap.py deb yozing. Antivirus ogohlantirishi mumkin, shuning uchun faqat rasmiy repodan yuklang.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install sqlmap" },
          { label: "Arch Linux", command: "sudo pacman -S sqlmap" },
          {
            label: "Fedora va boshqalar: Git bilan",
            command: "git clone --depth 1 https://github.com/sqlmapproject/sqlmap.git sqlmap-dev",
          },
        ],
        verify: "sqlmap --version",
        note: "Git bilan yuklagan bo‘lsangiz, tekshirish buyrug‘i: python3 sqlmap-dev/sqlmap.py --version",
      },
    },
    firstStep: {
      intro: "Yordam sahifasini oching. Bu buyruq hech qayerga so‘rov yubormaydi, faqat dastur parametrlarini ko‘rsatadi.",
      command: "sqlmap -h",
      output: [
        "Usage: python3 sqlmap [options]",
        "",
        "Options:",
        "  -h, --help          Show basic help message and exit",
        "  --version           Show program's version number and exit",
        "",
        "  Target:",
        "    At least one of these options has to be provided to define the",
        "    target(s)",
        "",
        "  Detection:",
        "    --level=LEVEL     Level of tests to perform (1-5, default 1)",
        "    --risk=RISK       Risk of tests to perform (1-3, default 1)",
      ],
      explanation: [
        "Target: qaysi manzil tekshirilishi. Bu yerga faqat o‘zingizning yoki ruxsat berilgan tizim yoziladi.",
        "level: nechta test o‘tkazilishi. Raqam katta bo‘lsa, tekshiruv chuqurroq va sekinroq.",
        "risk: testning xavflilik darajasi. Yuqori darajada bazadagi ma’lumot o‘zgarib ketishi mumkin, shuning uchun ishlab turgan saytda oshirilmaydi.",
        "Bu qisqartirilgan namuna. To‘liq ro‘yxat uchun -hh parametri bor.",
      ],
    },
    practice: [
      {
        label: "DVWA",
        url: "https://github.com/digininja/DVWA",
        text: "O‘z kompyuteringizda ochiladi, SQL Injection bo‘limi bor va himoyalangan kodni ham ko‘rsatadi.",
      },
      {
        label: "PortSwigger: SQL injection laboratoriyalari",
        url: "https://portswigger.net/web-security/sql-injection",
        text: "Avval zaiflikni qo‘lda tushunib oling, shunda sqlmap nima qilayotgani aniq bo‘ladi.",
      },
      {
        label: "TryHackMe: sqlmap xonasi",
        url: "https://tryhackme.com/room/sqlmap",
        text: "Dasturni tayyor mashq mashinasida ishlatishni o‘rgatadi.",
      },
    ],
    docsUrl: "https://github.com/sqlmapproject/sqlmap/wiki/Usage",
  },
  {
    slug: "nikto",
    name: "Nikto",
    category: "web",
    tagline: "Veb-serverdagi eskirgan dastur va xato sozlamalarni topadi.",
    what: [
      "Nikto veb-serverni tekshiradigan ochiq kodli skaner. U serverga ko‘p sonli tayyor so‘rovlarni yuborib, ma’lum muammolar ro‘yxati bilan solishtiradi.",
      "Dastur yashirin ishlamaydi: server jurnalida minglab yozuv qoldiradi. Shuning uchun u o‘z serveringizni tez ko‘rikdan o‘tkazishga mos.",
    ],
    features: [
      "Eskirgan server dasturlarini aniqlaydi",
      "Unutilgan va xavfli fayllarni topadi (masalan, zaxira nusxalar)",
      "Yetishmayotgan himoya sarlavhalarini ko‘rsatadi",
      "HTTPS sozlamalari haqida ma’lumot beradi",
      "Natijani HTML, CSV yoki JSON fayl qilib saqlaydi",
    ],
    when: {
      stage: "Veb-server skanerlash, veb-ilova testining boshlanishi",
      scenario:
        "Yangi server ishga tushirilishidan oldin administrator uni Nikto bilan tekshiradi. Skaner standart o‘rnatish sahifasi o‘chirilmaganini va bitta himoya sarlavhasi yo‘qligini ko‘rsatadi. Ikkalasi sayt ochilishidan oldin tuzatiladi.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install nikto" }],
        verify: "nikto -Version",
      },
      windows: {
        steps: [
          {
            label: "Avval Docker Desktop kerak",
            link: { label: "docker.com’dan yuklab olish", url: "https://www.docker.com/products/docker-desktop/" },
          },
          { label: "Nikto’ning rasmiy Docker nusxasi", command: "docker pull ghcr.io/sullo/nikto:latest" },
        ],
        verify: "docker run --rm ghcr.io/sullo/nikto:latest -Version",
        note: "Docker ichidan o‘z kompyuteringizga murojaat qilish uchun 127.0.0.1 o‘rniga host.docker.internal deb yoziladi.",
      },
      linux: {
        steps: [
          { label: "Kali Linux", command: "sudo apt update && sudo apt install nikto" },
          { label: "Arch Linux", command: "sudo pacman -S nikto" },
          { label: "Ubuntu, Fedora va boshqalar: rasmiy Docker nusxasi", command: "docker pull ghcr.io/sullo/nikto:latest" },
        ],
        verify: "nikto -Version",
        note: "Debian va Ubuntu omborlaridagi versiya ancha eski. Docker bilan o‘rnatgan bo‘lsangiz, buyruq boshida nikto o‘rniga docker run --rm --network host ghcr.io/sullo/nikto:latest deb yozing.",
      },
    },
    firstStep: {
      intro: "O‘z kompyuteringizda kichik veb-server ochib, faqat uni tekshirasiz.",
      setup: {
        label: "Birinchi terminalda, bo‘sh papka ichida serverni yoqing:",
        command: "python3 -m http.server 8000 --bind 127.0.0.1",
      },
      command: "nikto -h http://127.0.0.1:8000",
      output: [
        "+ Target IP:          127.0.0.1",
        "+ Target Port:        8000",
        "+ Server: SimpleHTTP/0.6 Python/3.12.3",
        "+ /: The X-Content-Type-Options header is not set.",
      ],
      explanation: [
        "Ikkinchi terminalda ishga tushiriladi. Birinchi terminalda Nikto yuborgan so‘rovlar oqib o‘tayotganini ko‘rasiz.",
        "Server: dastur nomi va versiyasi oshkor bo‘lib turibdi. Haqiqiy serverda buni yashirish tavsiya etiladi.",
        "Header is not set: brauzerga fayl turini taxmin qilmaslikni aytadigan himoya sarlavhasi yo‘q. Xabar matni versiyaga qarab farq qiladi.",
        "Tugatgach, birinchi terminalda Ctrl+C bosib serverni o‘chiring.",
      ],
    },
    practice: [
      {
        label: "Metasploitable 2",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        text: "Eski veb-serveri bor virtual mashina, Nikto unda ko‘p topilma beradi.",
      },
      {
        label: "DVWA",
        url: "https://github.com/digininja/DVWA",
        text: "O‘z kompyuteringizdagi zaif veb-ilova. Natijalarni server sozlamasi bilan solishtirish qulay.",
      },
    ],
    docsUrl: "https://github.com/sullo/nikto/wiki",
  },
  {
    slug: "ffuf",
    name: "ffuf",
    category: "web",
    tagline: "Saytdagi yashirin sahifa va papkalarni so‘zlar ro‘yxati bilan qidiradi.",
    what: [
      "ffuf (Fuzz Faster U Fool) veb-manzilning bir joyiga ro‘yxatdagi so‘zlarni birma-bir qo‘yib, qaysi biriga server boshqacha javob berishini ko‘rsatadi. Bu usul fuzzing deb ataladi.",
      "Dastur Go tilida yozilgan, juda tez va bitta fayldan iborat. So‘z qo‘yiladigan joy buyruqda FUZZ so‘zi bilan belgilanadi.",
    ],
    features: [
      "Havola qo‘yilmagan sahifa va papkalarni topadi",
      "Subdomen va virtual hostlarni qidiradi",
      "So‘rov parametrlari nomini aniqlaydi",
      "Natijani status kodi, hajmi yoki so‘z soni bo‘yicha saralaydi",
      "So‘rovlar tezligini cheklaydi, server ortiqcha yuklanmaydi",
    ],
    when: {
      stage: "Enumeration, veb-ilova testining boshlanishi",
      scenario:
        "Kompaniya saytidan eski admin panelga havola olib tashlangan, lekin sahifaning o‘zi serverda qolgan. Tester kelishilgan hududda ffuf bilan tekshirib, uni topadi. Yechim: sahifani butunlay o‘chirish yoki ichki tarmoqqa ko‘chirish.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install ffuf" }],
        verify: "ffuf -V",
      },
      windows: {
        steps: [
          { label: "Winget orqali", command: "winget install ffuf.ffuf" },
          {
            label: "Yoki tayyor fayl",
            link: { label: "GitHub’dan yuklab olish", url: "https://github.com/ffuf/ffuf/releases/latest" },
          },
        ],
        verify: "ffuf -V",
        note: "O‘rnatib bo‘lgach, terminalni yopib qayta oching.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install ffuf" },
          { label: "Fedora", command: "sudo dnf install ffuf" },
          { label: "Arch va boshqalar: Go orqali", command: "go install github.com/ffuf/ffuf/v2@latest" },
        ],
        verify: "ffuf -V",
        note: "Go orqali o‘rnatilgan dastur ~/go/bin papkasiga tushadi, u PATH’da bo‘lishi kerak.",
      },
    },
    firstStep: {
      intro: "O‘z kompyuteringizda bitta papkasi bor kichik sayt ochib, uni uch so‘zlik ro‘yxat bilan topasiz.",
      setup: {
        label: "Birinchi terminalda mashq papkasini tayyorlab, serverni yoqing:",
        command:
          "mkdir -p lab/files && cd lab && printf 'admin\\nfiles\\ntest\\n' > words.txt && python3 -m http.server 8000 --bind 127.0.0.1",
      },
      command: "ffuf -w words.txt -u http://127.0.0.1:8000/FUZZ",
      output: ["files    [Status: 301, Size: 0, Words: 1, Lines: 1, Duration: 2ms]"],
      explanation: [
        "Ikkinchi terminalda, lab papkasi ichida ishga tushiriladi.",
        "FUZZ o‘rniga ro‘yxatdagi uchta so‘z navbat bilan qo‘yildi: admin, files, test.",
        "files, Status 301: bunday papka bor. Qolgan ikkitasi 404 qaytargani uchun ko‘rsatilmadi.",
        "Tugatgach, birinchi terminalda Ctrl+C bosing. Windows’da bu misolni WSL ichida bajaring.",
      ],
    },
    practice: [
      {
        label: "ffuf.me",
        url: "http://ffuf.me/",
        text: "Aynan ffuf bilan mashq qilish uchun yaratilgan sayt, topshiriqlari oddiydan murakkabga boradi.",
      },
      {
        label: "OWASP Juice Shop",
        url: "https://owasp.org/www-project-juice-shop/",
        text: "O‘z kompyuteringizda ishlaydigan zaif do‘kon ilovasi.",
      },
    ],
    docsUrl: "https://github.com/ffuf/ffuf",
  },
  {
    slug: "gobuster",
    name: "Gobuster",
    category: "web",
    tagline: "Papka, subdomen va virtual hostlarni ro‘yxat bo‘yicha topadi.",
    what: [
      "Gobuster ham so‘zlar ro‘yxati bilan yashirin manzillarni qidiradi. ffuf’dan farqi: har bir vazifa uchun tayyor rejimi bor, shuning uchun buyruqlari sodda va boshlovchiga tushunarli.",
      "Dastur Go tilida yozilgan, ochiq kodli va terminalda ishlaydi. Natija sifati ro‘yxatga bog‘liq: ro‘yxatda yo‘q nom topilmaydi.",
    ],
    features: [
      "dir rejimi: saytdagi papka va fayllarni topadi",
      "dns rejimi: subdomenlarni qidiradi",
      "vhost rejimi: bitta serverdagi boshqa saytlarni aniqlaydi",
      "Fayl kengaytmalarini ham qo‘shib tekshiradi (masalan, .php, .bak)",
      "Natijani faylga saqlaydi",
    ],
    when: {
      stage: "Enumeration, veb-ilova testining boshlanishi",
      scenario:
        "Kompaniya qancha subdomeni borligini aniq bilmaydi. Tester ruxsat bilan dns rejimida qidirib, uch yil oldin yopilishi kerak bo‘lgan test saytini topadi. Uni o‘chirish hujum qilinadigan joylarni kamaytiradi.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install gobuster" }],
        verify: "gobuster --version",
      },
      windows: {
        steps: [
          {
            label: "Tayyor fayl",
            link: { label: "GitHub’dan yuklab olish", url: "https://github.com/OJ/gobuster/releases" },
          },
          { label: "Yoki Go o‘rnatilgan bo‘lsa", command: "go install github.com/OJ/gobuster/v3@latest" },
        ],
        verify: "gobuster --version",
        note: "Tayyor faylni yuklagan bo‘lsangiz, arxivni oching va buyruqni shu papkada .\\gobuster.exe deb yozing.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install gobuster" },
          { label: "Fedora", command: "sudo dnf install gobuster" },
          { label: "Arch Linux", command: "sudo pacman -S gobuster" },
        ],
        verify: "gobuster --version",
        note: "Eski versiyalarda bu buyruq chiziqchasiz yoziladi: gobuster version",
      },
    },
    firstStep: {
      intro: "O‘z kompyuteringizda bitta papkasi bor kichik sayt ochib, uni uch so‘zlik ro‘yxat bilan topasiz.",
      setup: {
        label: "Birinchi terminalda mashq papkasini tayyorlab, serverni yoqing:",
        command:
          "mkdir -p lab/files && cd lab && printf 'admin\\nfiles\\ntest\\n' > words.txt && python3 -m http.server 8000 --bind 127.0.0.1",
      },
      command: "gobuster dir -u http://127.0.0.1:8000 -w words.txt",
      output: ["files    (Status: 301) [Size: 0] [--> /files/]"],
      explanation: [
        "Ikkinchi terminalda, lab papkasi ichida ishga tushiriladi.",
        "dir: papka va fayl qidirish rejimi. -u sayt manzili, -w so‘zlar ro‘yxati.",
        "files, Status 301: papka topildi, server /files/ manziliga yo‘naltirdi.",
        "Tugatgach, birinchi terminalda Ctrl+C bosing. Windows’da bu misolni WSL ichida bajaring.",
      ],
    },
    practice: [
      {
        label: "OWASP Juice Shop",
        url: "https://owasp.org/www-project-juice-shop/",
        text: "O‘z kompyuteringizda ishlaydigan zaif do‘kon ilovasi.",
      },
      {
        label: "Metasploitable 2",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        text: "Veb-serverida topilishi kerak bo‘lgan bir nechta papka bor.",
      },
    ],
    docsUrl: "https://github.com/OJ/gobuster",
  },
  {
    slug: "john-the-ripper",
    name: "John the Ripper",
    category: "password",
    tagline: "Parol hashlarini sinab, zaif parollarni aniqlaydi.",
    what: [
      "John the Ripper parol hashlarini tekshiradigan ochiq kodli dastur. U taxminiy parollarning hashini hisoblab, berilgan hash bilan solishtiradi. Mos kelsa, parol zaif ekan.",
      "Ikki nashri bor. Asosiy nashr kichik, Jumbo nashri esa yuzlab hash turlarini va parolli fayllarni (ZIP, PDF) ham taniydi. O‘rganish uchun Jumbo qulayroq.",
    ],
    features: [
      "Hash turini ko‘pincha o‘zi aniqlaydi",
      "Parollarni so‘zlar ro‘yxatidan sinaydi",
      "Qoidalar bilan so‘zlarni o‘zgartiradi (masalan, oxiriga raqam qo‘shadi)",
      "Ishni to‘xtatib, keyin davom ettiradi",
      "Kompyuteringiz tezligini o‘lchaydi",
    ],
    when: {
      stage: "Parol siyosatini tekshirish (audit)",
      scenario:
        "Kompaniyada parol qoidasi yangilandi. Administrator rahbariyat ruxsati bilan o‘z serveridagi hashlarni John bilan tekshiradi va necha foizi oson topilishini ko‘radi. Zaif parol egalaridan uni almashtirish so‘raladi, parollarning o‘zi hisobotga yozilmaydi.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali, Jumbo nashri", command: "brew install john-jumbo" }],
        verify: "john",
        note: "Parametrsiz yozilsa, John versiyasini va qisqa yordamni ko‘rsatadi.",
      },
      windows: {
        steps: [
          {
            label: "Rasmiy tayyor nusxa",
            link: { label: "openwall.com’dan yuklab olish", url: "https://www.openwall.com/john/" },
          },
        ],
        verify: ".\\john.exe",
        note: "Arxivni oching va buyruqni run papkasi ichida yozing. Misoldagi john o‘rniga ham .\\john.exe yoziladi.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install john" },
          { label: "Fedora", command: "sudo dnf install john" },
          { label: "Arch Linux", command: "sudo pacman -S john" },
        ],
        verify: "john",
        note: "Parametrsiz yozilsa, versiya va yordam chiqadi. Debian’da “command not found” chiqsa, /usr/sbin/john deb yozing.",
      },
    },
    firstStep: {
      intro: "Kompyuteringiz bcrypt hashini qanchalik tez hisoblashini o‘lchang. Hech qanday parol yoki fayl kerak emas.",
      command: "john --test --format=bcrypt",
      output: [
        "Benchmarking: bcrypt (\"$2a$05\", 32 iterations) [Blowfish 32/64 X3]... DONE",
        "Speed for cost 1 (iteration count) of 32",
        "Raw:    1850 c/s real, 1850 c/s virtual",
      ],
      explanation: [
        "c/s: bir soniyada nechta parol sinab ko‘rilgani. Bu misolda atigi 1850 ta.",
        "bcrypt ataylab sekin qilib yaratilgan. Shuning uchun u parol saqlashga mos: hujumchiga ham sekin.",
        "Taqqoslash uchun, MD5 yoki SHA-256 kabi tez hashlarda bu son millionlarga yetadi.",
        "Sizdagi raqam protsessorga qarab boshqacha bo‘ladi.",
      ],
    },
    practice: [
      {
        label: "TryHackMe: Crack the hash",
        url: "https://tryhackme.com/room/crackthehash",
        text: "Mashq uchun tayyorlangan hashlar beriladi, ular hech kimga tegishli emas.",
      },
      {
        label: "O‘z hashingiz",
        url: "/vositalar#hash",
        text: "Saytimizdagi kalkulyatorda oddiy so‘zning hashini oling va uni John bilan toping. Buning uchun Jumbo nashri kerak.",
      },
    ],
    docsUrl: "https://www.openwall.com/john/doc/",
  },
  {
    slug: "hashcat",
    name: "Hashcat",
    category: "password",
    tagline: "Parol hashlarini videokarta yordamida tez tekshiradi.",
    what: [
      "Hashcat ham parol hashlarini sinaydi, lekin asosiy kuchi videokartada (GPU). Videokarta bir vaqtda minglab hisobni bajaradi, shuning uchun tez hashlarda protsessordan o‘nlab marta tez ishlaydi.",
      "Dastur bepul va ochiq kodli. U tez hash bilan himoyalangan parol nega xavfli ekanini amalda ko‘rsatadi.",
    ],
    features: [
      "Yuzlab hash turini qo‘llaydi",
      "Videokarta va protsessorda ishlaydi",
      "So‘zlar ro‘yxati, niqob (mask) va qoidalar bilan sinaydi",
      "Uzoq ishni saqlab, keyin davom ettiradi",
      "Qurilma tezligini har bir hash turi uchun o‘lchaydi",
    ],
    when: {
      stage: "Parol siyosatini tekshirish (audit)",
      scenario:
        "Xavfsizlik bo‘limi 8 belgilik parol yetarlimi degan savolga javob izlaydi. Ular test uchun yaratilgan hashlarni sinab, qancha vaqt ketishini o‘lchaydi. Natija asosida eng kam uzunlik 14 belgiga oshiriladi va hash turi Argon2id’ga almashtiriladi.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install hashcat" }],
        verify: "hashcat --version",
      },
      windows: {
        steps: [
          {
            label: "Rasmiy tayyor nusxa (binaries)",
            link: { label: "hashcat.net’dan yuklab olish", url: "https://hashcat.net/hashcat/" },
          },
        ],
        verify: ".\\hashcat.exe --version",
        note: "Arxivni 7-Zip bilan oching va buyruqni shu papka ichida yozing. Videokarta drayveri yangi bo‘lishi kerak.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install hashcat" },
          { label: "Fedora", command: "sudo dnf install hashcat" },
          { label: "Arch Linux", command: "sudo pacman -S hashcat" },
        ],
        verify: "hashcat --version",
        note: "Videokartada ishlashi uchun uning drayveri va OpenCL, CUDA yoki HIP kutubxonasi alohida o‘rnatiladi.",
      },
    },
    firstStep: {
      intro: "Hashcat kompyuteringizdagi qaysi qurilmani ko‘rayotganini tekshiring. Hech narsa sinalmaydi, faqat ma’lumot chiqadi.",
      command: "hashcat -I",
      output: [
        "OpenCL Info:",
        "============",
        "",
        "OpenCL Platform ID #1",
        "  Backend Device ID #1",
        "    Type...........: GPU",
        "    Name...........: NVIDIA GeForce RTX 3060",
      ],
      explanation: [
        "Type: GPU bo‘lsa, videokarta topildi. CPU bo‘lsa, hisob protsessorda bajariladi va sekinroq bo‘ladi.",
        "Name: ishlatiladigan qurilma nomi. Sizda o‘z qurilmangiz chiqadi.",
        "Hech qanday qurilma chiqmasa, videokarta drayveri yoki OpenCL o‘rnatilmagan.",
        "Bu qisqartirilgan namuna, haqiqiy natijada xotira va drayver ma’lumoti ham bor.",
      ],
    },
    practice: [
      {
        label: "Hashcat’ning namuna hashlari",
        url: "https://hashcat.net/wiki/doku.php?id=example_hashes",
        text: "Har bir hash turi uchun rasmiy namuna. Ularning paroli ataylab ma’lum qilingan: hashcat.",
      },
      {
        label: "TryHackMe: Crack the hash",
        url: "https://tryhackme.com/room/crackthehash",
        text: "Mashq uchun tayyorlangan hashlar, oddiydan murakkabga.",
      },
    ],
    docsUrl: "https://hashcat.net/wiki/",
  },
  {
    slug: "hydra",
    name: "Hydra",
    category: "password",
    tagline: "Kirish sahifasi parol tanlab topishga chidamliligini sinaydi.",
    what: [
      "Hydra (THC Hydra) kirish xizmatlarini tekshiradi: SSH, FTP, veb-forma va boshqalar. U ro‘yxatdagi login va parollarni xizmatning o‘ziga yuborib, qaysi biri qabul qilinishini ko‘radi.",
      "John va Hashcat hash bilan o‘z kompyuteringizda ishlaydi, Hydra esa tarmoqdagi tirik xizmatga murojaat qiladi. Shuning uchun u sekinroq, jurnalda iz qoldiradi va hisoblarni bloklab qo‘yishi mumkin.",
    ],
    features: [
      "50 dan ortiq xizmat turini qo‘llaydi",
      "Bir vaqtda bir nechta ulanish bilan ishlaydi",
      "Ulanishlar soni va tezligini cheklash mumkin",
      "To‘xtatilgan ishni davom ettiradi",
      "xHydra nomli oynali ko‘rinishi bor",
    ],
    when: {
      stage: "Kirish himoyasini tekshirish",
      scenario:
        "Administrator serverga “5 ta xato urinishdan keyin blokla” qoidasini qo‘shdi va u ishlashini bilmoqchi. Test serverida, test hisobiga qarshi Hydra’ni ishga tushiradi. Oltinchi urinishda ulanish uzilsa, himoya ishlayapti.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install hydra" }],
        verify: "hydra -h",
        note: "Versiya natijaning birinchi qatorida ko‘rinadi.",
      },
      windows: {
        steps: [
          { label: "Avval WSL, administrator huquqi bilan ochilgan PowerShell’da", command: "wsl --install" },
          { label: "Keyin Ubuntu oynasida", command: "sudo apt update && sudo apt install hydra" },
        ],
        verify: "hydra -h",
        note: "Windows uchun rasmiy tayyor nusxa yo‘q. WSL o‘rnatilgach, kompyuterni qayta yoqing. Tekshirish buyrug‘i ham Ubuntu oynasida yoziladi.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install hydra" },
          { label: "Fedora", command: "sudo dnf install hydra" },
          { label: "Arch Linux", command: "sudo pacman -S hydra" },
        ],
        verify: "hydra -h",
        note: "Versiya natijaning birinchi qatorida ko‘rinadi.",
      },
    },
    firstStep: {
      intro: "Yordam sahifasini oching. Bu buyruq hech qayerga ulanmaydi, faqat qaysi xizmatlar qo‘llanishini ko‘rsatadi.",
      command: "hydra -h",
      output: [
        "Options:",
        "  -t TASKS  run TASKS number of connects in parallel per target (default: 16)",
        "  -h        more command line options (COMPLETE HELP)",
        "",
        "Supported services: ftp http-get imap mysql pop3 rdp smb smtp ssh vnc ...",
      ],
      explanation: [
        "Supported services: tekshirish mumkin bo‘lgan xizmatlar. Namunada ro‘yxat qisqartirilgan.",
        "-t TASKS: bir vaqtdagi ulanishlar soni. Katta raqam test serverini ham ishdan chiqarishi mumkin.",
        "Himoyachi uchun xulosa: bu ro‘yxatdagi har bir xizmat internetga ochiq bo‘lsa, unga parol tanlash urinishlari bo‘ladi.",
        "Himoya: urinishlarni cheklash, ikki bosqichli tasdiqlash (2FA), SSH’da parol o‘rniga kalit.",
      ],
    },
    practice: [
      {
        label: "TryHackMe: Hydra xonasi",
        url: "https://tryhackme.com/room/hydra",
        text: "Mashq mashinasini o‘zi beradi, SSH va veb-forma misollari bor.",
      },
      {
        label: "Metasploitable 2",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        text: "O‘z kompyuteringizdagi virtual laboratoriya, ataylab zaif parollar qo‘yilgan.",
      },
    ],
    docsUrl: "https://github.com/vanhauser-thc/thc-hydra",
  },
  {
    slug: "wireshark",
    name: "Wireshark",
    category: "network",
    tagline: "Tarmoqdan o‘tayotgan paketlarni ushlaydi va ichini ko‘rsatadi.",
    what: [
      "Wireshark tarmoq trafigini tahlil qiladigan bepul va ochiq kodli dastur. U kompyuteringizdan o‘tgan har bir paketni yozib oladi va ichini tushunarli ko‘rinishda ochib beradi.",
      "Dastur oynali, terminal uchun tshark nomli varianti ham bor. U hech kimga so‘rov yubormaydi, faqat tinglaydi. Shunga qaramay, begona odamlarning trafigini ruxsatsiz ushlash mumkin emas.",
    ],
    features: [
      "Paketlarni jonli ushlaydi yoki saqlangan fayldan (pcap) o‘qiydi",
      "Minglab protokolni taniydi va maydonlarini ajratib ko‘rsatadi",
      "Kuchli filtrlar bilan kerakli paketni topadi",
      "Bitta suhbatni boshidan oxirigacha yig‘adi (Follow Stream)",
      "Trafik statistikasi va grafiklarini chizadi",
    ],
    when: {
      stage: "Tarmoq tahlili, nosozlik qidirish va hodisani tekshirish",
      scenario:
        "Ofisdagi bitta kompyuter kechasi ham internetga ko‘p ma’lumot yuboryapti. Administrator shu kompyuter trafigini yozib oladi va noma’lum manzilga muntazam ulanishni ko‘radi. Kompyuter tarmoqdan uziladi va zararli dasturga tekshiriladi.",
    },
    install: {
      mac: {
        steps: [
          { label: "Homebrew orqali", command: "brew install --cask wireshark-app" },
          {
            label: "Yoki rasmiy .dmg installer",
            link: { label: "wireshark.org’dan yuklab olish", url: "https://www.wireshark.org/download.html" },
          },
        ],
        verify: "tshark --version",
        note: "Rasmiy installer’da paket ushlash uchun ChmodBPF qismini ham o‘rnating.",
      },
      windows: {
        steps: [
          {
            label: "Rasmiy installer (tavsiya etiladi)",
            link: { label: "wireshark.org’dan yuklab olish", url: "https://www.wireshark.org/download.html" },
          },
          {
            label: "Yoki Chocolatey orqali, administrator huquqi bilan ochilgan PowerShell’da",
            command: "choco install wireshark",
          },
        ],
        verify: "& \"C:\\Program Files\\Wireshark\\tshark.exe\" --version",
        note: "Paket ushlash uchun Npcap kerak. Rasmiy installer uni o‘zi taklif qiladi, rozilik bering.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install wireshark" },
          { label: "Fedora", command: "sudo dnf install wireshark" },
          { label: "Arch Linux", command: "sudo pacman -S wireshark-qt" },
        ],
        verify: "wireshark --version",
        note: "Oddiy foydalanuvchi paket ushlay olishi uchun o‘rnatishda “Yes” deng va o‘zingizni wireshark guruhiga qo‘shing: sudo usermod -aG wireshark $USER. Keyin tizimga qayta kiring.",
      },
    },
    firstStep: {
      intro: "Kompyuteringiz o‘ziga o‘zi yuborgan ping’ni ushlaysiz. Trafik kompyuterdan tashqariga chiqmaydi.",
      steps: [
        "Wireshark’ni oching va ro‘yxatdan Loopback interfeysini ikki marta bosing (Linux va macOS’da nomi lo yoki lo0).",
        "Terminal ochib, ping 127.0.0.1 deb yozing. 4–5 javobdan keyin Ctrl+C bosing.",
        "Wireshark’da qizil kvadrat tugma bilan ushlashni to‘xtating.",
        "Tepadagi filtr qatoriga icmp deb yozib, Enter bosing.",
      ],
      explanation: [
        "Echo (ping) request: “shu yerdamisan?” degan so‘rov.",
        "Echo (ping) reply: “ha, shu yerdaman” degan javob. Har bir so‘rovga bitta javob bo‘lishi kerak.",
        "Paketni bossangiz, pastda uning qatlamlari ochiladi: IP qismida manzillar, ICMP qismida xabar turi.",
        "icmp filtri paketlarni o‘chirmaydi, faqat qolganini vaqtincha yashiradi.",
      ],
    },
    sandbox: {
      tool: "tshark",
      intro: [
        "Birinchi qadamda ushlagan ping’ingizni File > Save As orqali saqlang va shu yerga yuklang. Faylni serverdagi tshark o‘qiydi, bu Wireshark’ning terminal varianti. U internetdan uzilgan alohida muhitda (konteynerda) ishlaydi va faqat shu faylni ko‘radi.",
        "Trafik ichida parol va shaxsiy ma’lumot bo‘lishi mumkin, shuning uchun faqat o‘zingiz yozib olgan faylni yoki quyidagi mashq bo‘limidagi namunani yuklang.",
      ],
      explanation: [
        "Har bir qator bitta paket: tartib raqami, vaqti (soniya), kimdan va kimga ketgani, protokoli, hajmi va qisqacha mazmuni.",
        "Eng pastda protokollar daraxti turadi: frames paketlar soni, bytes ularning hajmi.",
        "http ko‘rinsa, sahifa shifrlanmasdan ochilgan. Himoyalangan saytda uning o‘rnida tls bo‘ladi.",
      ],
      command: "tshark -n -r fayl.pcap -c 500 -z io,phs",
      parts: [
        { part: "tshark -n", meaning: "Manzil va portlarni nomga aylantirmaydi, raqam holida ko‘rsatadi." },
        { part: "-r fayl.pcap", meaning: "Tarmoqni tinglamaydi, tayyor faylni o‘qiydi." },
        { part: "-c 500", meaning: "Faqat dastlabki 500 ta paketni oladi." },
        { part: "-z io,phs", meaning: "Oxirida protokollar daraxtini chiqaradi." },
      ],
    },
    practice: [
      {
        label: "Wireshark namuna fayllari",
        url: "https://wiki.wireshark.org/SampleCaptures",
        text: "Tayyor yozib olingan trafik fayllari. Tarmoqni tinglamasdan tahlil qilishni o‘rganasiz.",
      },
      {
        label: "TryHackMe: Wireshark: The Basics",
        url: "https://tryhackme.com/room/wiresharkthebasics",
        text: "Dastur oynasi va filtrlarni bosqichma-bosqich tushuntiradi.",
      },
    ],
    docsUrl: "https://www.wireshark.org/docs/wsug_html_chunked/",
  },
  {
    slug: "netcat",
    name: "Netcat",
    category: "network",
    tagline: "Ikki kompyuter orasida oddiy ulanish ochadi va ma’lumot uzatadi.",
    what: [
      "Netcat (nc) TCP va UDP ulanishi bilan ishlaydigan juda kichik dastur. U ulanish ochadi yoki kutadi, yozganingizni narigi tomonga uzatadi, kelganini ekranga chiqaradi.",
      "Bir nechta varianti bor: OpenBSD netcat (Linux va macOS’da ko‘p uchraydi) va Nmap jamoasining Ncat dasturi. Asosiy vazifasi bir xil, parametrlari biroz farq qiladi.",
    ],
    features: [
      "Port ochiq yoki yopiqligini tekshiradi",
      "Berilgan portda ulanish kutadi",
      "Ikki terminal orasida matn va fayl uzatadi",
      "Xizmatga qo‘lda so‘rov yuborib, javobini ko‘rsatadi",
      "Skriptlarda oddiy tarmoq tekshiruvi uchun ishlatiladi",
    ],
    when: {
      stage: "Tarmoqni tekshirish va nosozlik qidirish, testning istalgan bosqichi",
      scenario:
        "Ilova ma’lumotlar bazasiga ulana olmayapti. Administrator ilova serveridan nc bilan bazaning 5432-portini tekshiradi. Ulanish ochilmaydi, demak muammo ilovada emas, firewall qoidasida.",
    },
    install: {
      mac: {
        steps: [
          { label: "O‘rnatish shart emas, nc macOS bilan birga keladi. Ncat kerak bo‘lsa", command: "brew install nmap" },
        ],
        verify: "nc -h",
      },
      windows: {
        steps: [
          {
            label: "Ncat Nmap bilan birga o‘rnatiladi",
            link: { label: "nmap.org’dan yuklab olish", url: "https://nmap.org/download.html#windows" },
          },
        ],
        verify: "ncat --version",
        note: "Windows’da quyidagi misollarda nc o‘rniga ncat deb yozing. Tarmoqdan topilgan begona nc.exe fayllarini yuklamang.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install netcat-openbsd" },
          { label: "Fedora", command: "sudo dnf install nmap-ncat" },
          { label: "Arch Linux", command: "sudo pacman -S openbsd-netcat" },
        ],
        verify: "nc -h",
      },
    },
    firstStep: {
      intro: "Bitta kompyuterda ikkita terminal ochib, ular orasida xabar yuborasiz.",
      setup: {
        label: "Birinchi terminal ulanishni kutadi:",
        command: "nc -l 127.0.0.1 4444",
      },
      command: "nc 127.0.0.1 4444",
      output: ["salom"],
      explanation: [
        "Bu buyruq ikkinchi terminalda yoziladi. Keyin salom deb yozib, Enter bosing: so‘z birinchi terminalda ham chiqadi.",
        "-l (listen): ulanishni kutish. 4444 esa port raqami.",
        "Matn shifrlanmasdan uzatiladi. Shuning uchun Netcat bilan parol yoki maxfiy fayl yuborilmaydi.",
        "Tugatish uchun Ctrl+C bosing.",
      ],
    },
    practice: [
      {
        label: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        text: "Terminalni o‘rgatadigan bepul o‘yin. Ayrim bosqichlari Netcat bilan yechiladi.",
      },
      {
        label: "Metasploitable 2",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        text: "O‘z laboratoriyangizdagi xizmatlarga ulanib, ular qanday salomlashishini ko‘rasiz.",
      },
    ],
    docsUrl: "https://man.openbsd.org/nc.1",
  },
  {
    slug: "aircrack-ng",
    name: "Aircrack-ng",
    category: "network",
    tagline: "Wi-Fi tarmog‘ining himoyasi qanchalik mustahkamligini tekshiradi.",
    what: [
      "Aircrack-ng Wi-Fi xavfsizligini tekshiradigan dasturlar to‘plami. Ichida trafikni kuzatadigan, yozib oladigan va parol mustahkamligini sinaydigan alohida vositalar bor.",
      "U eski WEP himoyasi nega ishlatilmasligini va WPA2 tarmog‘i kuchi parol uzunligiga bog‘liqligini ko‘rsatadi. To‘liq ishlashi uchun kuzatuv rejimini (monitor mode) qo‘llaydigan Wi-Fi adapter kerak.",
    ],
    features: [
      "Atrofdagi Wi-Fi tarmoqlar va ularning himoya turini ko‘rsatadi",
      "O‘z tarmog‘ingiz trafigini tahlil uchun yozib oladi",
      "WPA/WPA2 parolining mustahkamligini tekshiradi",
      "Wi-Fi adapter imkoniyatlarini sinaydi",
      "Kompyuterning parol sinash tezligini o‘lchaydi",
    ],
    when: {
      stage: "Simsiz tarmoq auditi",
      scenario:
        "Kafe egasi mijozlar Wi-Fi’i va kassa tarmog‘i ajratilganini tekshirtirmoqchi. Mutaxassis yozma ruxsat bilan tarmoqlarni ko‘rib chiqadi va kassa tarmog‘ida 8 belgilik oddiy parol borligini aniqlaydi. Tavsiya: uzun parol va WPA3’ga o‘tish.",
    },
    install: {
      mac: {
        steps: [{ label: "Homebrew orqali", command: "brew install aircrack-ng" }],
        verify: "aircrack-ng --help",
        note: "macOS’da trafik ushlaydigan qismlari cheklangan. To‘liq ishlatish uchun Linux qulayroq.",
      },
      windows: {
        steps: [
          {
            label: "Rasmiy tayyor nusxa",
            link: { label: "aircrack-ng.org’dan yuklab olish", url: "https://www.aircrack-ng.org/downloads.html" },
          },
        ],
        verify: ".\\aircrack-ng.exe --help",
        note: "Arxivni oching va buyruqni aircrack-ng.exe turgan papkada yozing. Windows’da trafik ushlash uchun maxsus drayver kerak, shuning uchun o‘rganishga Linux qulayroq.",
      },
      linux: {
        steps: [
          { label: "Debian, Ubuntu, Kali", command: "sudo apt update && sudo apt install aircrack-ng" },
          { label: "Fedora", command: "sudo dnf install aircrack-ng" },
          { label: "Arch Linux", command: "sudo pacman -S aircrack-ng" },
        ],
        verify: "aircrack-ng --help",
      },
    },
    firstStep: {
      intro: "Kompyuteringiz bir soniyada nechta Wi-Fi parolini sinay olishini o‘lchang. Hech qanday tarmoqqa ulanilmaydi, Wi-Fi adapter ham kerak emas.",
      command: "aircrack-ng -S",
      output: ["5000.000 k/s"],
      explanation: [
        "k/s (keys per second): bir soniyada sinaladigan parollar soni. Bu misolda 5000 ta.",
        "8 ta kichik lotin harfidan taxminan 209 milliard xil parol tuzish mumkin. Shu tezlikda hammasini sinashga 1 yildan sal ko‘proq ketadi, kuchli videokartada esa ancha kam.",
        "12 ta harfda variantlar yana 457 ming marta ko‘payadi. Uzunlik shuning uchun muhim.",
        "Bu hisob tasodifiy parol uchun. Lug‘atdagi so‘z yoki telefon raqami bir zumda topiladi.",
      ],
    },
    practice: [
      {
        label: "TryHackMe: Wifi Hacking 101",
        url: "https://tryhackme.com/room/wifihacking101",
        text: "Tayyor yozib olingan faylni beradi, adapter va begona tarmoq kerak emas.",
      },
      {
        label: "Hack The Box Academy",
        url: "https://academy.hackthebox.com/",
        text: "Wi-Fi xavfsizligi bo‘yicha alohida modullari bor.",
      },
    ],
    docsUrl: "https://www.aircrack-ng.org/doku.php?id=Main",
  },
  {
    slug: "metasploit",
    name: "Metasploit Framework",
    category: "framework",
    tagline: "Zaiflikni nazorat ostida sinash uchun modullar to‘plami.",
    what: [
      "Metasploit Framework ma’lum zaifliklarni tekshirish uchun minglab tayyor modul yig‘ilgan ochiq kodli platforma. Uni Rapid7 kompaniyasi va hamjamiyat rivojlantiradi.",
      "Skaner “bu versiya zaif bo‘lishi mumkin” deydi, Metasploit esa laboratoriyada bu taxmin to‘g‘ri yoki noto‘g‘riligini isbotlaydi. Asosiy oynasi msfconsole deb ataladi va terminalda ishlaydi.",
    ],
    features: [
      "Zaiflik modullarini nomi, CVE raqami yoki dastur bo‘yicha qidiradi",
      "Yordamchi (auxiliary) modullar bilan skan qiladi",
      "Har bir modul haqida tavsif va manbalarni ko‘rsatadi",
      "Topilmalarni bazada saqlaydi",
      "Yangilanish o‘rnatilgandan keyin himoyani qayta tekshirishga yordam beradi",
    ],
    when: {
      stage: "Zaiflikni tasdiqlash, skanerlash va enumeration’dan keyin",
      scenario:
        "Skaner serverda jiddiy zaiflik borligini ko‘rsatdi, lekin yangilash uchun xizmatni to‘xtatish kerak. Tester ruxsat bilan server nusxasida zaiflikni tasdiqlaydi. Xavf haqiqiyligi isbotlangach, rahbariyat yangilashga rozi bo‘ladi, keyin tekshiruv takrorlanadi.",
    },
    install: {
      mac: {
        steps: [
          {
            label: "Rasmiy .pkg installer",
            link: {
              label: "Metasploit hujjatidagi yuklab olish sahifasi",
              url: "https://docs.metasploit.com/docs/using-metasploit/getting-started/nightly-installers.html",
            },
          },
        ],
        verify: "msfconsole --version",
        note: "Homebrew’dagi metasploit paketi to‘xtatilgan, shuning uchun rasmiy installer ishlatiladi. Buyruq topilmasa: /opt/metasploit-framework/bin/msfconsole --version",
      },
      windows: {
        steps: [
          {
            label: "Rasmiy .msi installer",
            link: {
              label: "Metasploit hujjatidagi yuklab olish sahifasi",
              url: "https://docs.metasploit.com/docs/using-metasploit/getting-started/nightly-installers.html",
            },
          },
        ],
        verify: "msfconsole --version",
        note: "Antivirus uni zararli deb belgilaydi, chunki ichida zaiflikni sinash kodlari bor. Himoyani asosiy kompyuterda o‘chirgandan ko‘ra, Kali Linux virtual mashinasidan foydalaning.",
      },
      linux: {
        steps: [
          { label: "Kali Linux", command: "sudo apt update && sudo apt install metasploit-framework" },
          { label: "Arch Linux", command: "sudo pacman -S metasploit" },
          {
            label: "Debian, Ubuntu, Fedora: Rapid7’ning rasmiy skripti",
            command:
              "curl https://raw.githubusercontent.com/rapid7/metasploit-omnibus/master/config/templates/metasploit-framework-wrappers/msfupdate.erb > msfinstall && chmod 755 msfinstall && ./msfinstall",
          },
        ],
        verify: "msfconsole --version",
        note: "Skript paket omborini qo‘shadi va administrator parolini so‘raydi. Ishga tushirishdan oldin msfinstall faylini ochib ko‘rish yaxshi odat.",
      },
    },
    firstStep: {
      intro: "Konsolni ochib, versiyani ko‘rsating va darhol chiqing. Hech qanday modul ishga tushmaydi.",
      command: "msfconsole -q -x \"version; exit\"",
      output: ["Framework: 6.5.3", "Console  : 6.5.3"],
      explanation: [
        "-q: bezak rasmini chiqarmaydi. -x: konsol ochilganda bajariladigan buyruqlar.",
        "Framework va Console: ikkala versiya bir xil bo‘lsa, o‘rnatish to‘g‘ri.",
        "Birinchi ishga tushishda bir daqiqagacha vaqt ketishi va baza sozlash haqida savol chiqishi mumkin.",
        "Keyingi qadamni faqat laboratoriyada qiling: pastdagi mashq joylaridan birini tanlang.",
      ],
    },
    practice: [
      {
        label: "Metasploitable 2",
        url: "https://docs.rapid7.com/metasploit/metasploitable-2/",
        text: "Aynan Metasploit’ni o‘rganish uchun Rapid7 tayyorlagan zaif virtual mashina.",
      },
      {
        label: "TryHackMe: Metasploit: Introduction",
        url: "https://tryhackme.com/room/metasploitintro",
        text: "Konsol va modul turlari bilan tanishtiradi.",
      },
    ],
    docsUrl: "https://docs.metasploit.com/",
  },
];

export const getSecurityTool = (slug: string) =>
  securityTools.find((tool) => tool.slug === slug);

export const getCategory = (id: ToolCategory) =>
  // categories ro'yxatida har bir ToolCategory bor, lib/tools.test.ts buni tekshiradi
  categories.find((category) => category.id === id)!;
