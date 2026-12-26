// next.config.ts
// Next.js sozlamasi va hamma javobga qo‘shiladigan xavfsizlik sarlavhalari.
import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Next.js sahifaga o‘z inline skriptlarini qo‘yadi, shuning uchun 'unsafe-inline' kerak.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// Build paytida barcha sahifalar statik HTML bo‘ladi. Serverda faqat ikkita API ishlaydi:
// app/api/lookalike (DNS A tekshiruvi) va SANDBOX_ENABLED=1 bo‘lganda app/api/sandbox.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers() {
    // Dev rejimida HMR eval va websocket ishlatadi, shuning uchun u yerda CSP qo‘yilmaydi
    const production = process.env.NODE_ENV === "production";
    const headers = production
      ? [...SECURITY_HEADERS, { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }]
      : SECURITY_HEADERS;
    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;
