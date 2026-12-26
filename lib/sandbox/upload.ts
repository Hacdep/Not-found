// lib/sandbox/upload.ts
// Yuklangan faylni tekshirib, vaqtinchalik papkaga yozadi va keyin o'chiradi.
import { createWriteStream } from "node:fs";
import { chmod, lstat, mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { setTimeout as wait } from "node:timers/promises";
import { INPUT_NAME, LIMITS } from "./config.ts";
import { SandboxError, isSandboxError } from "./errors.ts";
import {
  MAX_FILE_BYTES,
  SIGNATURE_BYTES,
  type SandboxToolId,
  checkFile,
  hasSignature,
} from "./shared.ts";

const DIR_PREFIX = "ptk-sandbox-";
const OLD_AFTER_MS = 60 * 60_000;

export type Upload = {
  /** Ichida faqat yuklangan fayl bor papka. Konteynerga shu ulanadi. */
  dir: string;
  fileName: string;
};

/** Faqat ekranda ko'rsatiladigan nom: yo'l qismi va g'alati belgilar olib tashlanadi. */
export function safeFileName(raw: string): string {
  const base = raw.split(/[\\/]/).at(-1) ?? "";
  const clean = base.normalize("NFC").replace(/[^\p{L}\p{N} ._()'‘’-]/gu, "_").trim();
  return [...clean].slice(-80).join("") || "fayl";
}

// Nom maxsus sarlavhada keladi. Bunday so'rovni boshqa sayt yashirincha yubora olmaydi:
// brauzer avval ruxsat so'raydi, server esa ruxsat bermaydi.
function readName(request: Request): string {
  const header = request.headers.get("x-file-name");
  try {
    if (header) return decodeURIComponent(header);
  } catch {
    // Noto'g'ri kodlangan nom pastdagi xatoga tushadi
  }
  throw new SandboxError("bad_request");
}

/**
 * Faylni bo'lak-bo'lak o'qiydi. Hajm oshsa, fayl turi mos kelmasa yoki vaqt tugasa, xato beradi.
 * Xatoda oqim bekor qilinmaydi (cancel), faqat o'qish to'xtaydi. Bekor qilinsa, Node ulanishni
 * uzishi yoki serverda tutilmagan xato chiqarishi mumkin.
 */
async function* readUpload(
  body: ReadableStream<Uint8Array>,
  tool: SandboxToolId,
  timeLimitMs: number,
) {
  const reader = body.getReader();
  const timeIsUp = wait(timeLimitMs, null, { ref: false });
  let size = 0;
  let head = Buffer.alloc(0);
  for (;;) {
    const part = await Promise.race([reader.read(), timeIsUp]);
    if (!part) throw new SandboxError("upload_timeout");
    if (part.done) break;
    const chunk = part.value;
    size += chunk.length;
    if (size > MAX_FILE_BYTES) throw new SandboxError("file_too_large");
    if (head.length < SIGNATURE_BYTES) {
      head = Buffer.concat([head, chunk]).subarray(0, SIGNATURE_BYTES);
      if (head.length === SIGNATURE_BYTES && !hasSignature(tool, head)) {
        throw new SandboxError("file_type");
      }
    }
    yield chunk;
  }
  if (head.length < SIGNATURE_BYTES) throw new SandboxError("file_type");
}

export async function saveUpload(
  request: Request,
  tool: SandboxToolId,
  timeLimitMs = LIMITS.uploadMs,
): Promise<Upload> {
  const rawName = readName(request);
  // Sarlavhadagi hajm tez javob berish uchun. Haqiqiy hajm yozish paytida sanaladi.
  const problem = checkFile(tool, rawName, Number(request.headers.get("content-length") ?? 0));
  if (problem) throw new SandboxError(problem);
  if (!request.body) throw new SandboxError("bad_request");

  await removeOldUploads();
  // Tashqi papkaga faqat server kira oladi. Ichidagisini konteyner boshqa foydalanuvchi
  // nomidan o'qiydi, shuning uchun unga o'qish ruxsati beriladi.
  const dir = join(await mkdtemp(join(tmpdir(), DIR_PREFIX)), "data");
  const file = join(dir, INPUT_NAME);
  try {
    await mkdir(dir);
    await pipeline(
      readUpload(request.body, tool, timeLimitMs),
      createWriteStream(file, { flags: "wx" }),
    );
    await chmod(dir, 0o755);
    await chmod(file, 0o644);
  } catch (error) {
    await removeUpload(dir);
    if (isSandboxError(error)) throw error;
    console.error("[sandbox] fayl saqlanmadi:", error instanceof Error ? error.message : error);
    throw new SandboxError("upload_failed");
  }
  return { dir, fileName: safeFileName(rawName) };
}

/** Faylni papkasi bilan o'chiradi. Windows'da fayl bir oz band turishi mumkin, qayta urinadi. */
export async function removeUpload(dir: string): Promise<void> {
  await rm(dirname(dir), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

/** Server to'satdan o'chgan bo'lsa, undan qolgan papkalarni keyingi yuklash paytida tozalaydi. */
export async function removeOldUploads(): Promise<void> {
  for (const name of await readdir(tmpdir())) {
    if (!name.startsWith(DIR_PREFIX)) continue;
    const path = join(tmpdir(), name);
    try {
      const { mtimeMs } = await lstat(path);
      if (Date.now() - mtimeMs > OLD_AFTER_MS) await rm(path, { recursive: true, force: true });
    } catch {
      // Boshqa jarayon o'chirib ulgurgan yoki papka boshqa foydalanuvchiniki
    }
  }
}
