// lib/sandbox/jobs.test.ts
// Navbat: tartib, chegaralar, kuzatuvchilarga xabarlar va tozalash.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { LIMITS } from "./config.ts";
import { SandboxError } from "./errors.ts";
import { JobQueue } from "./jobs.ts";
import { ERRORS, type JobEvent } from "./shared.ts";

type Run = {
  finish: (result?: { truncated: boolean }) => void;
  fail: (error: Error) => void;
  print: (text: string) => void;
};

/** Konteyner o'rnida: har bir ishni test o'zi tugatadi. */
function setup(limits: Partial<typeof LIMITS> = {}) {
  const runs = new Map<string, Run>();
  const cleaned: string[] = [];
  const queue = new JobQueue(
    {
      run({ dir }, print) {
        const { promise, resolve, reject } = Promise.withResolvers<{ truncated: boolean }>();
        runs.set(dir, { finish: (result = { truncated: false }) => resolve(result), fail: reject, print });
        return promise;
      },
      cleanUp: async (dir) => void cleaned.push(dir),
    },
    { ...LIMITS, parallelJobs: 1, waitingJobs: 2, ...limits },
  );
  const add = (dir: string) => queue.submit("tshark", async () => ({ dir, fileName: `${dir}.pcap` }));
  const watch = (id: string) => {
    const events: JobEvent[] = [];
    queue.subscribe(id, (event) => events.push(event));
    return events;
  };
  const state = (id: string) => watch(id)[0].state;
  return { queue, runs, cleaned, add, watch, state };
}

test("ishlar navbat bilan bajariladi va navbatdagi o'rin yangilanadi", async () => {
  const { runs, add, watch, state } = setup();
  const [a, b, c] = [await add("a"), await add("b"), await add("c")];
  assert.deepEqual([a, b, c].map((id) => state(id).status), ["running", "queued", "queued"]);
  assert.deepEqual([a, b, c].map((id) => state(id).position), [0, 1, 2]);
  assert.deepEqual([...runs.keys()], ["a"]);

  const events = watch(c);
  runs.get("a")!.finish();
  await wait(5);
  assert.deepEqual([a, b, c].map((id) => state(id).status), ["done", "running", "queued"]);
  assert.equal(events.at(-1)!.state.position, 1);
});

test("joy qolmasa fayl umuman yuklanmaydi", async () => {
  const { queue, add } = setup();
  const slowUpload = Promise.withResolvers<{ dir: string; fileName: string }>();
  await add("a");
  await add("b");
  const uploading = queue.submit("tshark", () => slowUpload.promise);

  let started = false;
  const extra = queue.submit("tshark", async () => {
    started = true;
    return { dir: "d", fileName: "d.pcap" };
  });
  await assert.rejects(extra, { code: "queue_full" });
  assert.equal(started, false);

  // Yuklash muvaffaqiyatsiz tugasa, uning joyi bo'shaydi
  slowUpload.reject(new SandboxError("upload_failed"));
  await assert.rejects(uploading, { code: "upload_failed" });
  await add("d");
});

test("kuzatuvchi avval to'liq holatni, keyin faqat o'zgarishni oladi", async () => {
  const { runs, add, watch } = setup();
  const id = await add("a");
  runs.get("a")!.print("birinchi\n");
  const events = watch(id);
  runs.get("a")!.print("ikkinchi\n");
  runs.get("a")!.finish({ truncated: true });
  await wait(5);

  assert.deepEqual(
    events.map(({ state, output, reset }) => [state.status, output, reset]),
    [
      ["running", "birinchi\n", true],
      ["running", "ikkinchi\n", false],
      ["done", "", false],
    ],
  );
  assert.equal(events.at(-1)!.state.truncated, true);
  assert.equal(watch(id)[0].output, "birinchi\nikkinchi\n");
});

test("xato matni tushunarli, ichki tafsilot chiqmaydi, fayl baribir o'chadi", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const { runs, cleaned, add, state } = setup();
  const [a, b] = [await add("a"), await add("b")];

  runs.get("a")!.fail(new SandboxError("timeout"));
  await wait(5);
  assert.deepEqual([state(a).status, state(a).error], ["error", ERRORS.timeout]);

  runs.get("b")!.fail(new Error("ENOENT C:\\maxfiy\\yo'l"));
  await wait(5);
  assert.equal(state(b).error, ERRORS.internal);
  assert.equal(log.mock.callCount(), 1);
  assert.deepEqual(cleaned, ["a", "b"]);
});

test("natija muddati tugaganda yoki soni oshganda o'chadi", async () => {
  const byTime = setup({ keepResultMs: 30 });
  const id = await byTime.add("a");
  byTime.runs.get("a")!.finish();
  await wait(5);
  assert.equal(byTime.state(id).status, "done");
  await wait(60);
  assert.throws(() => byTime.state(id), { code: "not_found" });

  const byCount = setup({ keepResults: 1 });
  const [first, second] = [await byCount.add("a"), await byCount.add("b")];
  byCount.runs.get("a")!.finish();
  await wait(5);
  byCount.runs.get("b")!.finish();
  await wait(5);
  assert.throws(() => byCount.state(first), { code: "not_found" });
  assert.equal(byCount.state(second).status, "done");
});
