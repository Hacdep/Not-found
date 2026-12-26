// components/CopyButton.tsx
"use client";

import { useEffect, useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  // Xabar 2 soniyadan keyin asl holiga qaytadi.
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      disabled={!text}
      aria-label={status === "idle" ? label : undefined}
      className="min-w-28 sm:min-w-32 rounded border border-neon/50 px-3 py-2 text-sm text-neon transition-colors enabled:hover:bg-neon/10 disabled:border-neon/20 disabled:text-muted"
    >
      <span aria-live="polite">
        {{ idle: "Nusxalash", copied: "Nusxalandi", failed: "Nusxalanmadi" }[status]}
      </span>
    </button>
  );
}
