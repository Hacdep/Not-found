// lib/sandbox/jobs.ts
// Ishlar navbati: bir vaqtda bir nechtasini bajaradi, qolganini kuttiradi, har bir
// o'zgarishni kuzatuvchilarga yuboradi va tugagan ishni tozalaydi.
// Hammasi xotirada, shuning uchun server bitta Node jarayonida ishlashi kerak.
import { randomUUID } from "node:crypto";
import { LIMITS } from "./config.ts";
import { SandboxError, toSandboxError } from "./errors.ts";
import { runInSandbox } from "./runner.ts";
import {
  type JobEvent,
  type JobState,
  type JobStatus,
  type SandboxToolId,
  isFinished,
} from "./shared.ts";
import { type Upload, removeUpload } from "./upload.ts";

type Listener = (event: JobEvent) => void;

type Job = Upload & {
  id: string;
  tool: SandboxToolId;
  status: JobStatus;
  output: string;
  truncated: boolean;
  error: string | null;
  listeners: Set<Listener>;
};

type Actions = { run: typeof runInSandbox; cleanUp: typeof removeUpload };

export class JobQueue {
  #jobs = new Map<string, Job>();
  #waiting: Job[] = [];
  #uploading = 0;
  #running = 0;
  #actions: Actions;
  #limits: typeof LIMITS;

  constructor(actions: Actions, limits = LIMITS) {
    this.#actions = actions;
    this.#limits = limits;
  }

  /** Faylni saqlab, navbatga qo'yadi. Joy yuklashdan oldin band qilinadi, aks holda disk to'lishi mumkin. */
  async submit(tool: SandboxToolId, save: () => Promise<Upload>): Promise<string> {
    const taken = this.#uploading + this.#waiting.length + this.#running;
    if (taken >= this.#limits.parallelJobs + this.#limits.waitingJobs) {
      throw new SandboxError("queue_full");
    }

    this.#uploading++;
    let upload: Upload;
    try {
      upload = await save();
    } finally {
      this.#uploading--;
    }

    const job: Job = {
      ...upload,
      id: randomUUID(),
      tool,
      status: "queued",
      output: "",
      truncated: false,
      error: null,
      listeners: new Set(),
    };
    this.#jobs.set(job.id, job);
    this.#waiting.push(job);
    this.#startNext();
    return job.id;
  }

  /**
   * Avval hozirgi holatni to'liq yuboradi, keyin har bir o'zgarishni.
   * Kuzatishni to'xtatadigan funksiya qaytadi.
   */
  subscribe(id: string, listener: Listener): () => void {
    const job = this.#jobs.get(id);
    if (!job) throw new SandboxError("not_found");
    listener({ state: this.#state(job), output: job.output, reset: true });
    if (!isFinished(job.status)) job.listeners.add(listener);
    return () => job.listeners.delete(listener);
  }

  #state(job: Job): JobState {
    const { status, fileName, truncated, error } = job;
    return { status, fileName, truncated, error, position: this.#waiting.indexOf(job) + 1 };
  }

  #emit(job: Job, output = "") {
    const event: JobEvent = { state: this.#state(job), output, reset: false };
    for (const listener of job.listeners) listener(event);
  }

  #startNext() {
    while (this.#running < this.#limits.parallelJobs && this.#waiting.length > 0) {
      void this.#execute(this.#waiting.shift()!);
    }
    // Qolganlarning navbatdagi o'rni o'zgardi
    for (const job of this.#waiting) this.#emit(job);
  }

  async #execute(job: Job) {
    this.#running++;
    job.status = "running";
    this.#emit(job);

    let status: JobStatus = "done";
    try {
      const { truncated } = await this.#actions.run(job, (text) => {
        job.output += text;
        this.#emit(job, text);
      });
      job.truncated = truncated;
    } catch (error) {
      status = "error";
      job.error = toSandboxError(error).message;
    }

    // "Tayyor" xabari chiqqanda yuklangan fayl allaqachon o'chirilgan bo'ladi
    try {
      await this.#actions.cleanUp(job.dir);
    } catch (error) {
      console.error("[sandbox] fayl o'chirilmadi:", error instanceof Error ? error.message : error);
    }

    this.#running--;
    job.status = status;
    this.#emit(job);
    job.listeners.clear();
    this.#forgetLater(job);
    this.#startNext();
  }

  /** Natija muddati tugaganda yoki natijalar juda ko'payganda o'chadi. */
  #forgetLater(job: Job) {
    setTimeout(() => this.#jobs.delete(job.id), this.#limits.keepResultMs).unref();
    const finished = [...this.#jobs.values()].filter(({ status }) => isFinished(status));
    const extra = Math.max(0, finished.length - this.#limits.keepResults);
    for (const { id } of finished.slice(0, extra)) this.#jobs.delete(id);
  }
}

// Next.js har bir route'ni alohida yig'ishi mumkin. Navbat bitta bo'lishi uchun u globalThis'da turadi.
const shared = globalThis as typeof globalThis & { sandboxJobs?: JobQueue };

export const sandboxJobs = (shared.sandboxJobs ??= new JobQueue({
  run: runInSandbox,
  cleanUp: removeUpload,
}));
