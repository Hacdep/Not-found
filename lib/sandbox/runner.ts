// lib/sandbox/runner.ts
// Vositani Docker konteynerida ishga tushiradi va natijasini oqim bilan qaytaradi.
// Buyruq doim argumentlar massivi: shell yo'q, foydalanuvchi yozgan matn ham qo'shilmaydi.
import { spawn } from "node:child_process";
import { CONTAINER_DIR, LIMITS, SANDBOX_TOOLS } from "./config.ts";
import { SandboxError } from "./errors.ts";
import type { ErrorCode, SandboxToolId } from "./shared.ts";

/** Konteyner cheklovlari. dir ichkariga faqat o'qish uchun ulanadi. */
export function containerFlags(name: string, dir: string): string[] {
  return [
    "--rm",
    "--name", name,
    // Busiz dastur konteynerning birinchi jarayoni bo'lib qoladi va timeout uni to'xtata olmaydi
    "--init",
    // Image oldindan yig'ilgan bo'lishi kerak, so'rov paytida internetdan yuklanmaydi
    "--pull", "never",
    "--network", "none",
    "--read-only",
    "--tmpfs", "/tmp:rw,noexec,nosuid,nodev,size=16m",
    "--mount", `type=bind,source=${dir},target=${CONTAINER_DIR},readonly`,
    "--user", "65534:65534",
    "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges",
    "--memory", LIMITS.memory,
    "--memory-swap", LIMITS.memory,
    "--cpus", LIMITS.cpus,
    "--pids-limit", LIMITS.processes,
    // Natija Docker loglarida saqlanib qolmasin
    "--log-driver", "none",
  ];
}

export function dockerArgs(tool: SandboxToolId, name: string, dir: string): string[] {
  const { image, args } = SANDBOX_TOOLS[tool];
  // Ikkinchi chegara konteyner ichida: server o'chib qolsa ham konteyner o'zi tugaydi.
  const hardLimit = String(LIMITS.runMs / 1000 + 5);
  return ["run", ...containerFlags(name, dir), image, "timeout", "-s", "KILL", hardLimit, ...args];
}

type ProcessOptions = {
  timeoutMs: number;
  maxChars: number;
  onOutput: (text: string) => void;
  /** Vaqt yoki hajm chegarasi oshganda chaqiriladi */
  onStop?: () => void;
};

type ProcessResult = {
  code: number | null;
  stoppedBy: "timeout" | "output" | null;
  stderr: string;
};

// Tab va yangi qatordan boshqa boshqaruv belgilari
const CONTROL_CHARS = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g;

/** Dasturni ishga tushiradi, chiqishini uzatadi va chegaralardan oshsa to'xtatadi. */
export function runProcess(
  command: string,
  args: string[],
  { timeoutMs, maxChars, onOutput, onStop }: ProcessOptions,
): Promise<ProcessResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    let stoppedBy: ProcessResult["stoppedBy"] = null;
    let charsLeft = maxChars;
    let stderr = "";

    function stop(reason: "timeout" | "output") {
      if (stoppedBy) return;
      stoppedBy = reason;
      onStop?.();
      child.kill();
    }
    const timer = setTimeout(() => stop("timeout"), timeoutMs);

    child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
      if (stoppedBy) return;
      const text = chunk.replace(CONTROL_CHARS, "");
      const allowed = text.slice(0, charsLeft);
      charsLeft -= allowed.length;
      if (allowed) onOutput(allowed);
      if (allowed.length < text.length) stop("output");
    });
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => {
      stderr = (stderr + chunk.replace(CONTROL_CHARS, "")).slice(0, 1000);
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stoppedBy, stderr: stderr.trim() });
    });
  });
}

/** Chiqish kodi nimani anglatishi. 125–127 kodlarini docker run'ning o'zi beradi. */
export function exitError(code: number | null): ErrorCode {
  if (code === null || (code >= 125 && code <= 127)) return "sandbox_unavailable";
  if (code === 137) return "over_limit"; // SIGKILL, odatda xotira tugaganda
  return "tool_failed";
}

export async function runInSandbox(
  job: { id: string; tool: SandboxToolId; dir: string },
  onOutput: (text: string) => void,
): Promise<{ truncated: boolean }> {
  const name = `ptk-${job.id}`;
  let result: ProcessResult;
  try {
    result = await runProcess("docker", dockerArgs(job.tool, name, job.dir), {
      timeoutMs: LIMITS.runMs,
      maxChars: LIMITS.outputChars,
      onOutput,
      // docker buyrug'i to'xtasa ham konteyner ishlayveradi, shuning uchun uni alohida o'chiramiz
      onStop: () =>
        spawn("docker", ["rm", "--force", name], { stdio: "ignore", windowsHide: true }).on(
          "error",
          () => {},
        ),
    });
  } catch (error) {
    console.error("[sandbox] docker ishga tushmadi:", error instanceof Error ? error.message : error);
    throw new SandboxError("sandbox_unavailable");
  }

  if (result.stoppedBy === "timeout") throw new SandboxError("timeout");
  if (result.stoppedBy === "output") return { truncated: true };
  if (result.code !== 0) {
    console.error(`[sandbox] ${name} kod ${result.code}: ${result.stderr}`);
    throw new SandboxError(exitError(result.code));
  }
  return { truncated: false };
}
