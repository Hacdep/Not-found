// lib/nextConfig.test.ts
// Xavfsizlik sarlavhalari: hamma yo‘lga qo‘yiladi, CSP esa faqat productionda.
import assert from "node:assert/strict";
import { test } from "node:test";
import config from "../next.config.ts";

/** NODE_ENV ni vaqtincha almashtiradi va sarlavhalarni bitta obyektga yig‘adi. */
async function headersIn(mode: string): Promise<Record<string, string>> {
  const env: Record<string, string | undefined> = process.env;
  const previous = env.NODE_ENV;
  env.NODE_ENV = mode;
  try {
    const rules = await config.headers?.();
    assert.equal(rules?.length, 1);
    assert.equal(rules[0].source, "/:path*");
    return Object.fromEntries(rules[0].headers.map(({ key, value }) => [key, value]));
  } finally {
    if (previous === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = previous;
  }
}

const BASIC = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

test("dev rejimida asosiy sarlavhalar bor, CSP yo‘q", async () => {
  assert.deepEqual(await headersIn("development"), BASIC);
});

test("productionda CSP ham qo‘shiladi", async () => {
  assert.deepEqual(await headersIn("production"), {
    ...BASIC,
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  });
});

test("server o‘zini X-Powered-By bilan tanitmaydi", () => {
  assert.equal(config.poweredByHeader, false);
});
