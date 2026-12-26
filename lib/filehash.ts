// lib/filehash.ts
// Faylni bo‘laklab o‘qib, SHA-256 hashini hisoblaydi. Bir vaqtda xotirada faqat bitta bo‘lak turadi.
import { Sha256 } from "./sha256.ts";

/** Bir martada o‘qiladigan bo‘lak: 2 MB. */
export const FILE_CHUNK = 2 * 1024 * 1024;

export async function hashBlob(
  blob: Blob,
  options: {
    onProgress?: (loaded: number, total: number) => void;
    isCancelled?: () => boolean;
  } = {},
): Promise<string> {
  const stopIfCancelled = () => {
    if (options.isCancelled?.()) throw new Error("Hisoblash bekor qilindi");
  };

  const hash = new Sha256();
  stopIfCancelled();
  for (let start = 0; start < blob.size; start += FILE_CHUNK) {
    const chunk = blob.slice(start, start + FILE_CHUNK);
    const bytes = new Uint8Array(await chunk.arrayBuffer());
    stopIfCancelled();
    hash.update(bytes);
    options.onProgress?.(start + chunk.size, blob.size);
  }
  return hash.digestHex();
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bayt`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}
