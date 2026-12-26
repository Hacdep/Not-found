// app/api/sandbox/jobs/[id]/route.ts
// Ish holati va natijasini oqim (Server-Sent Events) bilan yuboradi.
// Ish raqami tasodifiy UUID: uni bilmagan odam boshqaning natijasini ocholmaydi.
import { isSandboxEnabled } from "@/lib/sandbox/config";
import { SandboxError, errorResponse } from "@/lib/sandbox/errors";
import { sandboxJobs } from "@/lib/sandbox/jobs";
import { isFinished } from "@/lib/sandbox/shared";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const encoder = new TextEncoder();
  let unsubscribe = () => {};
  try {
    if (!isSandboxEnabled()) throw new SandboxError("not_found");
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        unsubscribe = sandboxJobs.subscribe(id, (event) => {
          // JSON ichida yangi qator bo'lmaydi, shuning uchun natija xabar chegarasini buzolmaydi
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
          if (isFinished(event.state.status)) controller.close();
        });
      },
      cancel: () => unsubscribe(),
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        // Yo'ldagi proksi natijani saqlab yoki yig'ib turmasin
        "Cache-Control": "no-store, no-transform",
        "X-Accel-Buffering": "no",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
