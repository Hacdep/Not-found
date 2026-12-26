// components/SandboxRunner.tsx
// Fayl yuklash formasi va natija paneli. Bosqichlar: yuklash, navbat, ishlash, natija.
"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import {
  ERRORS,
  type ErrorCode,
  FILE_RULES,
  type JobEvent,
  type JobState,
  KEEP_RESULT_MINUTES,
  MAX_FILE_BYTES,
  SIGNATURE_BYTES,
  type SandboxToolId,
  UPLOAD_LIMIT_MS,
  checkFile,
  hasSignature,
  isFinished,
} from "@/lib/sandbox/shared";

type View =
  | { step: "idle" }
  | { step: "failed"; message: string }
  | { step: "uploading"; percent: number }
  | { step: "job"; state: JobState; output: string };

/** Serverda ham xuddi shu tekshiruv bor. Bu yerda u katta faylni bekorga yuklamaslik uchun. */
async function findProblem(file: File, tool: SandboxToolId): Promise<ErrorCode | null> {
  const problem = checkFile(tool, file.name, file.size);
  if (problem) return problem;
  try {
    const head = new Uint8Array(await file.slice(0, SIGNATURE_BYTES).arrayBuffer());
    return hasSignature(tool, head) ? null : "file_type";
  } catch {
    // Tanlangandan keyin qayta saqlangan faylni brauzer o'qishga ruxsat bermaydi
    return "file_unreadable";
  }
}

/** fetch yuklash foizini bildirmaydi, shuning uchun XMLHttpRequest ishlatiladi. */
function upload(
  file: File,
  tool: SandboxToolId,
  onProgress: (percent: number) => void,
): { done: Promise<string>; abort: () => void } {
  const request = new XMLHttpRequest();
  const done = new Promise<string>((resolve, reject) => {
    request.open("POST", `/api/sandbox/jobs?tool=${tool}`);
    request.setRequestHeader("Content-Type", "application/octet-stream");
    request.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    request.responseType = "json";
    request.upload.onprogress = ({ loaded, total }) =>
      onProgress(total ? Math.round((loaded / total) * 100) : 0);
    request.onload = () =>
      request.status === 202
        ? resolve(request.response.id)
        : reject(new Error(request.response?.error ?? ERRORS.internal));
    request.onerror = () => reject(new Error(ERRORS.upload_failed));
    // Server ham shu vaqtda to'xtatadi, lekin ulanish uzilgani uchun uning javobi yetib kelmaydi
    request.timeout = UPLOAD_LIMIT_MS;
    request.ontimeout = () => reject(new Error(ERRORS.upload_timeout));
    request.send(file);
  });
  return { done, abort: () => request.abort() };
}

function statusText(view: View): string {
  if (view.step === "uploading") return "Fayl yuklanmoqda";
  if (view.step !== "job") return "";
  const { status, position, fileName, truncated } = view.state;
  return {
    queued: `Navbatda: ${position}-o‘rin`,
    running: "Fayl o‘qilmoqda",
    done: `Tayyor: ${fileName}${truncated ? ". Natija uzun bo‘lgani uchun qisqartirildi" : ""}`,
    error: `To‘xtadi: ${fileName}`,
  }[status];
}

export function SandboxRunner({ tool }: { tool: SandboxToolId }) {
  const [view, setView] = useState<View>({ step: "idle" });
  const busy = view.step === "uploading" || (view.step === "job" && !isFinished(view.state.status));
  const error = view.step === "failed" ? view.message : view.step === "job" ? view.state.error : null;
  const { extensions } = FILE_RULES[tool];

  // Sahifadan chiqilganda yuklash ham, natija oqimi ham to'xtaydi
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);

  function follow(id: string) {
    const source = new EventSource(`/api/sandbox/jobs/${id}`);
    cancel.current = () => source.close();
    source.onmessage = ({ data }) => {
      const { state, output, reset } = JSON.parse(data) as JobEvent;
      setView((previous) => ({
        step: "job",
        state,
        output: reset || previous.step !== "job" ? output : previous.output + output,
      }));
      if (isFinished(state.status)) source.close();
    };
    // Aloqa uzilsa, brauzer o'zi qayta ulanadi. CLOSED: server bunday ish yo'qligini aytdi.
    source.onerror = () => {
      if (source.readyState === EventSource.CLOSED) {
        setView({ step: "failed", message: ERRORS.not_found });
      }
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const file = new FormData(event.currentTarget).get("file") as File;
    setView({ step: "uploading", percent: 0 });
    const problem = await findProblem(file, tool);
    if (problem) {
      setView({ step: "failed", message: ERRORS[problem] });
      return;
    }

    const { done, abort } = upload(file, tool, (percent) => setView({ step: "uploading", percent }));
    cancel.current = abort;
    try {
      follow(await done);
    } catch (failure) {
      setView({ step: "failed", message: (failure as Error).message });
    }
  }

  return (
    <div className="card overflow-hidden">
      <form onSubmit={onSubmit} className="space-y-4 p-4 sm:p-6">
        <div>
          <label htmlFor="sandbox-file" className="mb-2 block text-sm">
            Trafik fayli
          </label>
          <input
            id="sandbox-file"
            name="file"
            type="file"
            required
            accept={extensions.join(",")}
            aria-describedby="sandbox-hint"
            className="block w-full cursor-pointer rounded border border-neon/60 bg-base p-2 text-sm file:mr-4 file:cursor-pointer file:rounded file:border file:border-solid file:border-neon/50 file:bg-transparent file:px-3 file:py-2 file:text-neon"
          />
          <p id="sandbox-hint" className="mt-2 text-sm leading-relaxed text-muted">
            {extensions.join(", ")}, eng ko‘pi {MAX_FILE_BYTES / 1024 / 1024} MB. Fayl o‘qib
            bo‘linishi bilan serverdan o‘chiriladi, natija {KEEP_RESULT_MINUTES} daqiqadan keyin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="submit"
            aria-disabled={busy}
            className="btn-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
          >
            Faylni o‘qish
          </button>
          <p role="status" className="min-w-0 text-sm leading-relaxed wrap-anywhere">
            {statusText(view)}
            {/* Foiz tez-tez o'zgaradi, ekran o'quvchi dastur uni har safar aytmasin */}
            {view.step === "uploading" && <span aria-hidden="true">: {view.percent}%</span>}
          </p>
        </div>

        {busy && (
          <progress
            aria-label="Jarayon"
            max={100}
            value={view.step === "uploading" ? view.percent : undefined}
            className="progress"
          />
        )}
        {error && (
          <p role="alert" className="text-sm leading-relaxed text-danger">
            {error}
          </p>
        )}
      </form>

      {view.step === "job" && view.output && (
        <figure className="border-t border-neon/20">
          <figcaption className="flex items-center justify-between gap-2 border-b border-neon/20 px-4 py-2 text-sm text-muted">
            Sizning faylingiz natijasi
            <CopyButton text={view.output} label="Natijani nusxalash" />
          </figcaption>
          {/* Ustunlar tekis tursin: uzun qator bo'linmaydi, panel ichida suriladi */}
          <pre
            role="region"
            aria-label="Natija"
            tabIndex={0}
            className="max-h-112 overflow-auto p-4 text-xs leading-6 text-output"
          >
            {view.output}
          </pre>
        </figure>
      )}
    </div>
  );
}
