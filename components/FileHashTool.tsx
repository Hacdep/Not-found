// components/FileHashTool.tsx
// Fayl hashi: fayl tanlanishi bilan SHA-256 shu yerda hisoblanadi, serverga hech narsa yuborilmaydi.
"use client";

import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { ResultList } from "@/components/ResultList";
import { formatSize, hashBlob } from "@/lib/filehash";

type View =
  | { step: "idle" }
  | { step: "hashing"; loaded: number; percent: number }
  | { step: "done"; name: string; size: number; hash: string }
  | { step: "failed" };

export function FileHashTool() {
  const [view, setView] = useState<View>({ step: "idle" });

  // Har bir hisobning o‘z raqami bor. Yangi fayl tanlansa yoki sahifadan chiqilsa, eskisi to‘xtaydi.
  const currentJob = useRef(0);
  useEffect(
    () => () => {
      currentJob.current += 1;
    },
    [],
  );

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const job = ++currentJob.current;
    const isCancelled = () => currentJob.current !== job;
    const file = event.target.files?.[0];
    if (!file) {
      setView({ step: "idle" });
      return;
    }

    setView({ step: "hashing", loaded: 0, percent: 0 });
    try {
      const hash = await hashBlob(file, {
        isCancelled,
        onProgress: (loaded, total) =>
          setView({ step: "hashing", loaded, percent: Math.round((loaded / total) * 100) }),
      });
      setView({ step: "done", name: file.name, size: file.size, hash });
    } catch {
      // Bekor qilingan hisobning o‘rnida yangisi ketyapti, uning holatiga tegilmaydi
      if (!isCancelled()) setView({ step: "failed" });
    }
  }

  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <div>
        <label htmlFor="filehash-input" className="mb-2 block text-sm">
          Fayl
        </label>
        <input
          id="filehash-input"
          type="file"
          onChange={onChange}
          // Fayl o‘zgartirilib, qayta tanlansa ham change hodisasi kelsin
          onClick={(event) => {
            event.currentTarget.value = "";
          }}
          aria-describedby="filehash-hint"
          className="block w-full cursor-pointer rounded border border-neon/60 bg-base p-2 text-sm file:mr-4 file:cursor-pointer file:rounded file:border file:border-solid file:border-neon/50 file:bg-transparent file:px-3 file:py-2 file:text-neon"
        />
        <p id="filehash-hint" className="mt-2 text-sm leading-relaxed text-muted">
          Fayl brauzerdan tashqariga chiqmaydi, SHA-256 shu yerda hisoblanadi.
        </p>
      </div>

      <p role="status" className="min-h-6 text-sm">
        {view.step === "hashing" && (
          <>
            Hisoblanmoqda
            {/* Foiz tez-tez o‘zgaradi, ekran o‘quvchi dastur uni har safar aytmasin */}
            <span aria-hidden="true">
              : {view.percent}% ({formatSize(view.loaded)})
            </span>
          </>
        )}
        {view.step === "done" && "Tayyor"}
      </p>
      {view.step === "hashing" && (
        <progress
          aria-label="Hisoblash jarayoni"
          max={100}
          value={view.percent}
          className="progress"
        />
      )}
      {view.step === "failed" && (
        <p role="alert" className="text-sm leading-relaxed text-danger">
          Fayl o‘qilmadi. U o‘chirilgan, ko‘chirilgan yoki band bo‘lishi mumkin. Faylni qaytadan
          tanlang.
        </p>
      )}

      {view.step === "done" && (
        <div className="space-y-4">
          <ResultList
            rows={[
              ["Fayl nomi", view.name],
              ["Hajmi", formatSize(view.size)],
              ["SHA-256", <code key="hash" className="break-all text-neon">{view.hash}</code>],
            ]}
          />
          <CopyButton text={view.hash} label="SHA-256 hashini nusxalash" />
        </div>
      )}
    </div>
  );
}
