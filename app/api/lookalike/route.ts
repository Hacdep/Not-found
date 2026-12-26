// app/api/lookalike/route.ts
// Lookalike API: variant yaratish va ixtiyoriy DNS A tekshiruvi. Faqat domen satrlari va
// ommaviy DNS so'rovlari — HTTP so'rov, port skan yoki child_process yo'q.
import { Resolver } from "node:dns/promises";
import {
  MAX_CHECKED,
  MAX_DOMAIN_LENGTH,
  type Variant,
  brandLabel,
  generateVariants,
  inspectDomain,
  toAscii,
} from "@/lib/lookalike";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_BYTES = 4096;
const MAX_BRAND_LENGTH = 100;
const DNS_TIMEOUT_MS = 1500;
const DNS_CONCURRENCY = 8;
const DNS_BUDGET_MS = 7000;
const CACHE_TTL_MS = 5 * 60_000;
const CACHE_MAX = 2000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;

type CheckStatus = "found" | "not_found" | "error" | "unchecked";
type DnsResult = { status: Exclude<CheckStatus, "unchecked">; addresses: string[] };

// Next.js route'larni alohida yig'ishi mumkin, shuning uchun kesh va cheklov globalThis'da.
type Store = {
  dns: Map<string, { result: DnsResult; expires: number }>;
  rate: Map<string, number[]>;
};
const shared = globalThis as typeof globalThis & { lookalikeStore?: Store };
const store: Store = (shared.lookalikeStore ??= { dns: new Map(), rate: new Map() });

function json(status: number, body: unknown, headers?: Record<string, string>): Response {
  return Response.json(body, { status, headers });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

// IP uchun 60 soniyada RATE_MAX so'rov. Oshsa, qancha kutish kerakligini qaytaradi.
function rateLimited(ip: string): number | null {
  const now = Date.now();
  const recent = (store.rate.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    return Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000);
  }
  recent.push(now);
  store.rate.set(ip, recent);
  if (store.rate.size > CACHE_MAX) store.rate.delete(store.rate.keys().next().value as string);
  return null;
}

function cacheGet(ascii: string): DnsResult | null {
  const entry = store.dns.get(ascii);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    store.dns.delete(ascii);
    return null;
  }
  return entry.result;
}

function cacheSet(ascii: string, result: DnsResult): void {
  store.dns.set(ascii, { result, expires: Date.now() + CACHE_TTL_MS });
  if (store.dns.size > CACHE_MAX) store.dns.delete(store.dns.keys().next().value as string);
}

const NOT_FOUND_CODES = new Set(["ENOTFOUND", "ENODATA", "NXDOMAIN"]);

async function lookup(resolver: Resolver, ascii: string): Promise<DnsResult> {
  const cached = cacheGet(ascii);
  if (cached) return cached;
  try {
    const addresses = await resolver.resolve4(ascii);
    const result: DnsResult = { status: "found", addresses: addresses.slice(0, 2) };
    cacheSet(ascii, result);
    return result;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code ?? "";
    if (NOT_FOUND_CODES.has(code)) {
      const result: DnsResult = { status: "not_found", addresses: [] };
      cacheSet(ascii, result); // "topilmadi" ham aniq javob, keshlanadi
      return result;
    }
    // Timeout/servfail — vaqtinchalik bo'lishi mumkin, keshlanmaydi
    return { status: "error", addresses: [] };
  }
}

type OutVariant = { domain: string; ascii: string; kind: Variant["kind"]; status: CheckStatus; addresses?: string[] };

// Birinchi MAX_CHECKED variantni DNS'da tekshiradi; byudjet tugasa qolganlari "unchecked".
async function runChecks(variants: OutVariant[]): Promise<void> {
  const resolver = new Resolver({ timeout: DNS_TIMEOUT_MS, tries: 1 });
  const toCheck = variants.slice(0, MAX_CHECKED);
  const start = Date.now();
  let next = 0;
  const worker = async () => {
    while (next < toCheck.length && Date.now() - start < DNS_BUDGET_MS) {
      const variant = toCheck[next++];
      const result = await lookup(resolver, variant.ascii);
      variant.status = result.status;
      if (result.addresses.length > 0) variant.addresses = result.addresses;
    }
  };
  await Promise.all(Array.from({ length: DNS_CONCURRENCY }, worker));
}

export async function POST(request: Request): Promise<Response> {
  try {
    const retryAfter = rateLimited(clientIp(request));
    if (retryAfter !== null) {
      return json(429, { error: "Juda ko‘p so‘rov. Bir oz kutib, qayta urinib ko‘ring." }, {
        "Retry-After": String(retryAfter),
      });
    }

    if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
      return json(400, { error: "So‘rov hajmi juda katta." });
    }
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return json(400, { error: "So‘rov hajmi juda katta." });
    }

    let body: { mode?: unknown; domain?: unknown; brand?: unknown; check?: unknown };
    try {
      body = JSON.parse(raw);
    } catch {
      return json(400, { error: "So‘rov formati noto‘g‘ri (JSON kutilgan)." });
    }

    const domain = body.domain;
    if (typeof domain !== "string" || domain.length === 0 || domain.length > MAX_DOMAIN_LENGTH) {
      return json(400, { error: "Domen kiriting (eng ko‘pi 253 belgi)." });
    }
    const brand = body.brand;
    if (brand !== undefined && (typeof brand !== "string" || brand.length > MAX_BRAND_LENGTH)) {
      return json(400, { error: "Brend domeni noto‘g‘ri (eng ko‘pi 100 belgi)." });
    }
    const mode = body.mode === "inspect" ? "inspect" : "generate";

    if (mode === "inspect") {
      if (typeof brand !== "string" || brand.length === 0) {
        return json(400, { error: "Tekshirish uchun brend domenini kiriting." });
      }
      const inspection = inspectDomain(domain, brand);
      if (!inspection) return json(400, { error: "Domen yoki brend noto‘g‘ri." });
      return json(200, { mode: "inspect", inspection });
    }

    const variants = generateVariants(domain);
    if (!variants) return json(400, { error: "Domen noto‘g‘ri. Masalan: yandex.com" });
    const asciiDomain = toAscii(domain) as string;

    const out: OutVariant[] = variants.map((v) => ({
      domain: v.domain,
      ascii: v.ascii,
      kind: v.kind,
      status: "unchecked",
    }));
    if (body.check === true) await runChecks(out);
    const checked = out.filter((v) => v.status !== "unchecked").length;

    return json(200, {
      mode: "generate",
      domain: asciiDomain,
      brand: brandLabel(asciiDomain),
      variants: out,
      total: out.length,
      checked,
    });
  } catch (error) {
    // Sirlar va to'liq IP'larsiz umumiy xato
    console.error("[lookalike] kutilmagan xato:", error instanceof Error ? error.message : "noma'lum");
    return json(500, { error: "Serverda xatolik yuz berdi" });
  }
}
