// components/JwtTool.tsx
// JWT dekoderi: token yozilishi bilan header va payload JSON ko‘rinishida ochiladi.
"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { IssueList } from "@/components/IssueList";
import { decodeJwt } from "@/lib/jwt";

function JsonBlock({ title, value }: { title: string; value: Record<string, unknown> }) {
  const text = JSON.stringify(value, null, 2);
  return (
    <figure className="min-w-0 rounded border border-neon/25 bg-base">
      <figcaption className="flex items-center justify-between gap-2 border-b border-neon/20 py-2 pl-4 pr-2 text-sm">
        {title}
        <CopyButton text={text} label={`${title} qismini nusxalash`} />
      </figcaption>
      <pre
        role="region"
        aria-label={title}
        tabIndex={0}
        className="max-h-80 overflow-auto p-4 text-sm leading-6 text-output"
      >
        {text}
      </pre>
    </figure>
  );
}

export function JwtTool() {
  const [token, setToken] = useState("");
  const result = useMemo(() => decodeJwt(token), [token]);
  const failed = token.trim() !== "" && result === null;

  return (
    <div className="card p-5 sm:p-6">
      <label htmlFor="jwt-input" className="mb-2 block text-sm">
        JWT token
      </label>
      <textarea
        id="jwt-input"
        value={token}
        onChange={(event) => setToken(event.target.value)}
        rows={4}
        placeholder="eyJhbGciOiJIUzI1NiIs..."
        spellCheck={false}
        autoCapitalize="none"
        autoComplete="off"
        aria-invalid={failed}
        aria-describedby="jwt-hint jwt-error"
        className="block w-full rounded border border-neon/60 bg-base p-3 aria-invalid:border-danger"
      />
      <p id="jwt-hint" className="mt-2 text-sm leading-relaxed text-muted">
        Imzo tekshirilmaydi: bu vosita faqat token tarkibini ochib beradi. Token ichiga maxfiy
        ma’lumot yozmang.
      </p>
      <p id="jwt-error" role="status" className="mt-2 min-h-6 text-sm leading-relaxed text-danger">
        {failed &&
          "Token o‘qilmadi. U uch qismdan iborat bo‘lishi kerak: header.payload.signature. To‘liq nusxalanganini tekshiring."}
      </p>

      {result && (
        <div className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <JsonBlock title="Header" value={result.header} />
            <JsonBlock title="Payload" value={result.payload} />
          </div>
          <IssueList issues={result.issues} empty="Aniq muammo topilmadi" />
        </div>
      )}
    </div>
  );
}
