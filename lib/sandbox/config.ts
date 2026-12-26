// lib/sandbox/config.ts
// Sandbox sozlamalari: chegaralar, har bir vositaning image'i va buyrug'i. Faqat server ishlatadi.
import { KEEP_RESULT_MINUTES, type SandboxToolId, UPLOAD_LIMIT_MS } from "./shared.ts";

/** Fayl qabul qilib, konteyner ochadigan qism faqat ataylab yoqilganda ishlaydi. */
export const isSandboxEnabled = () => process.env.SANDBOX_ENABLED === "1";

export const LIMITS = {
  uploadMs: UPLOAD_LIMIT_MS,
  /** Konteynerning eng uzoq ishlash vaqti */
  runMs: 20_000,
  outputChars: 200_000,
  parallelJobs: 2,
  waitingJobs: 10,
  /** Xotirada saqlanadigan natijalar: muddati va eng ko'p soni */
  keepResultMs: KEEP_RESULT_MINUTES * 60_000,
  keepResults: 50,
  memory: "256m",
  cpus: "1",
  processes: "64",
};

/** Yuklangan fayl konteyner ichida doim shu manzilda turadi. */
export const CONTAINER_DIR = "/data";
export const INPUT_NAME = "input";

/** Buyruq shu yerda to'liq yozilgan. Foydalanuvchi unga hech narsa qo'sha olmaydi. */
export const SANDBOX_TOOLS: Record<SandboxToolId, { image: string; args: string[] }> = {
  tshark: {
    image: "pentest-toolkit/tshark:1",
    args: ["tshark", "-n", "-r", `${CONTAINER_DIR}/${INPUT_NAME}`, "-c", "500", "-z", "io,phs"],
  },
};
