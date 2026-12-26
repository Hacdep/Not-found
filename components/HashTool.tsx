// components/HashTool.tsx
// Hash kalkulyatori: matn o'zgarishi bilan uchala hash qayta hisoblanadi.
"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { HASH_ALGORITHMS, type HashAlgorithm, hashText } from "@/lib/hash";

const NOTES: Record<HashAlgorithm, string> = {
  MD5: "Eskirgan, himoya uchun yaramaydi",
  "SHA-1": "Eskirgan, himoya uchun yaramaydi",
  "SHA-256": "Fayl va ma’lumotni tekshirish uchun mos",
};

type Result = { hash: string } | { error: string };

export function HashTool() {
  const [text, setText] = useState("salom");
  const [results, setResults] = useState<Partial<Record<HashAlgorithm, Result>>>({});

  useEffect(() => {
    // Tez yozilganda eski matnning kechikkan natijasi yangisini bosib ketmasin.
    let stale = false;
    async function run() {
      const entries = await Promise.all(
        HASH_ALGORITHMS.map(async (algorithm): Promise<[HashAlgorithm, Result]> => {
          try {
            return [algorithm, { hash: await hashText(algorithm, text) }];
          } catch (error) {
            return [algorithm, { error: error instanceof Error ? error.message : String(error) }];
          }
        }),
      );
      if (!stale) setResults(Object.fromEntries(entries));
    }
    void run();
    return () => {
      stale = true;
    };
  }, [text]);

  return (
    <div className="card p-5 sm:p-6">
      <label htmlFor="hash-input" className="mb-2 block text-sm">
        Matn
      </label>
      <textarea
        id="hash-input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={3}
        spellCheck={false}
        className="w-full rounded border border-neon/60 bg-base p-3"
      />

      <dl className="mt-4 divide-y divide-neon/15">
        {HASH_ALGORITHMS.map((algorithm) => {
          const result = results[algorithm];
          const hash = result && "hash" in result ? result.hash : "";
          return (
            <div
              key={algorithm}
              className="grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-center"
            >
              <div className="min-w-0">
                <dt className="text-sm">
                  <span className="font-bold text-neon">{algorithm}</span>
                  <span className="ml-3 text-muted">{NOTES[algorithm]}</span>
                </dt>
                <dd className="mt-1 min-h-6 break-all" data-testid={`hash-${algorithm}`}>
                  {result && "error" in result ? (
                    <span className="break-normal text-danger">{result.error}</span>
                  ) : (
                    hash
                  )}
                </dd>
              </div>
              <CopyButton text={hash} label={`${algorithm} hashini nusxalash`} />
            </div>
          );
        })}
      </dl>
    </div>
  );
}
