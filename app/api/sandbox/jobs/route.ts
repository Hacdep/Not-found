// app/api/sandbox/jobs/route.ts
// Faylni qabul qilib, navbatga qo'yadi. Javobda ish raqami qaytadi, natija alohida oqimda keladi.
import { isSandboxEnabled } from "@/lib/sandbox/config";
import { SandboxError, errorResponse } from "@/lib/sandbox/errors";
import { sandboxJobs } from "@/lib/sandbox/jobs";
import { isSandboxTool } from "@/lib/sandbox/shared";
import { saveUpload } from "@/lib/sandbox/upload";

export async function POST(request: Request) {
  try {
    if (!isSandboxEnabled()) throw new SandboxError("not_found");
    const tool = new URL(request.url).searchParams.get("tool") ?? "";
    if (!isSandboxTool(tool)) throw new SandboxError("bad_request");

    const id = await sandboxJobs.submit(tool, () => saveUpload(request, tool));
    return Response.json({ id }, { status: 202 });
  } catch (error) {
    return errorResponse(error);
  }
}
