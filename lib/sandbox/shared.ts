// lib/sandbox/shared.ts
// Brauzer va server birga ishlatadigan qoidalar: fayl turi va hajmi, ish holati, xato matnlari.

export type SandboxToolId = "tshark";

const MAX_FILE_MB = 20;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

/** Fayl shu vaqt ichida yuklanib bo'lishi kerak. Brauzer ham, server ham buni kuzatadi. */
export const UPLOAD_LIMIT_MS = 60_000;

/** Tayyor natija serverda shuncha vaqt turadi. */
export const KEEP_RESULT_MINUTES = 10;

type FileRule = {
  extensions: string[];
  /** Faylning birinchi baytlari. Kengaytmani almashtirish oson, shuning uchun mazmun ham tekshiriladi. */
  signatures: number[][];
};

export const FILE_RULES: Record<SandboxToolId, FileRule> = {
  tshark: {
    extensions: [".pcap", ".pcapng", ".cap"],
    signatures: [
      [0xd4, 0xc3, 0xb2, 0xa1], // pcap, mikrosoniya
      [0xa1, 0xb2, 0xc3, 0xd4],
      [0x4d, 0x3c, 0xb2, 0xa1], // pcap, nanosoniya
      [0xa1, 0xb2, 0x3c, 0x4d],
      [0x0a, 0x0d, 0x0d, 0x0a], // pcapng
    ],
  },
};

/** Fayl turini aniqlash uchun kerakli baytlar soni. */
export const SIGNATURE_BYTES = 4;

export const isSandboxTool = (value: string): value is SandboxToolId =>
  Object.hasOwn(FILE_RULES, value);

/** Fayl nomi va hajmini tekshiradi. Hammasi joyida bo'lsa null qaytadi. */
export function checkFile(tool: SandboxToolId, name: string, size: number): ErrorCode | null {
  const lower = name.toLowerCase();
  if (!FILE_RULES[tool].extensions.some((extension) => lower.endsWith(extension))) return "file_type";
  if (size > MAX_FILE_BYTES) return "file_too_large";
  return null;
}

export const hasSignature = (tool: SandboxToolId, head: Uint8Array): boolean =>
  FILE_RULES[tool].signatures.some((signature) => signature.every((byte, i) => head[i] === byte));

export type JobStatus = "queued" | "running" | "done" | "error";

export type JobState = {
  status: JobStatus;
  fileName: string;
  /** Navbatdagi o'rni: 1, 2, 3... Navbatda bo'lmasa 0. */
  position: number;
  /** Natija juda uzun bo'lgani uchun qisqartirilgan */
  truncated: boolean;
  error: string | null;
};

/** Oqimdagi bitta xabar. reset bo'lsa, output oldingi matn o'rniga yoziladi, aks holda davomiga. */
export type JobEvent = { state: JobState; output: string; reset: boolean };

export const isFinished = (status: JobStatus): boolean => status === "done" || status === "error";

/** Foydalanuvchiga ko'rinadigan xato matnlari. */
export const ERRORS = {
  bad_request: "So‘rov noto‘g‘ri yuborildi. Sahifani yangilab, qayta urinib ko‘ring.",
  file_type: "Fayl turi mos kelmadi. Wireshark saqlagan .pcap yoki .pcapng faylini tanlang.",
  file_too_large: `Fayl juda katta. Eng ko‘pi ${MAX_FILE_MB} MB.`,
  file_unreadable: "Fayl tanlangandan keyin o‘zgargan yoki o‘chirilgan. Uni qaytadan tanlang.",
  upload_failed: "Fayl to‘liq yuklanmadi. Qayta urinib ko‘ring.",
  upload_timeout: "Fayl juda sekin yuklandi va to‘xtatildi. Kichikroq fayl bilan urinib ko‘ring.",
  queue_full: "Navbat to‘la. Bir daqiqadan keyin qayta urinib ko‘ring.",
  not_found: "Natija topilmadi yoki muddati tugagan. Faylni qayta yuklang.",
  sandbox_unavailable:
    "Sandbox ishga tushmadi. Docker yoqilganini va npm run sandbox:build bajarilganini tekshiring.",
  timeout: "Tahlil juda uzoq davom etdi va to‘xtatildi. Kichikroq fayl bilan urinib ko‘ring.",
  over_limit:
    "Dastur xotira chegarasidan oshdi va to‘xtatildi. Kichikroq fayl bilan urinib ko‘ring.",
  tool_failed:
    "Dastur faylni oxirigacha o‘qiy olmadi. Fayl shikastlangan yoki to‘liq saqlanmagan bo‘lishi mumkin.",
  internal: "Serverda xato yuz berdi. Qayta urinib ko‘ring.",
} as const;

export type ErrorCode = keyof typeof ERRORS;
