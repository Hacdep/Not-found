// lib/sandbox/errors.ts
// Kutilgan xatolar va ularni HTTP javobga aylantirish.
import { ERRORS, type ErrorCode } from "./shared.ts";

const HTTP_STATUS: Partial<Record<ErrorCode, number>> = {
  bad_request: 400,
  upload_failed: 400,
  upload_timeout: 400,
  not_found: 404,
  file_too_large: 413,
  file_type: 415,
  queue_full: 503,
};

export class SandboxError extends Error {
  code: ErrorCode;

  constructor(code: ErrorCode) {
    super(ERRORS[code]);
    this.code = code;
  }
}

// instanceof emas: Next.js har bir route uchun klassning alohida nusxasini yig'ishi mumkin.
export const isSandboxError = (error: unknown): error is SandboxError =>
  error instanceof Error && Object.hasOwn(ERRORS, (error as SandboxError).code);

/** Kutilmagan xato faqat server logiga yoziladi, foydalanuvchi umumiy xabarni ko'radi. */
export function toSandboxError(error: unknown): SandboxError {
  if (isSandboxError(error)) return error;
  console.error("[sandbox] kutilmagan xato:", error);
  return new SandboxError("internal");
}

export function errorResponse(error: unknown): Response {
  const { code, message } = toSandboxError(error);
  return Response.json(
    { error: message },
    {
      status: HTTP_STATUS[code] ?? 500,
      headers: code === "queue_full" ? { "Retry-After": "60" } : undefined,
    },
  );
}
