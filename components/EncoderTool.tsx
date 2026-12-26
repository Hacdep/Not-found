// components/EncoderTool.tsx
// Base64 / URL / Hex: natija yozish davomida real vaqtda yangilanadi.
"use client";

import { useState } from "react";
import { Choice } from "@/components/Choice";
import { CopyButton } from "@/components/CopyButton";
import { DecodeError, ENCODINGS, type Encoding, decode, encode } from "@/lib/encoders";

type Mode = "encode" | "decode";
const MODES: { value: Mode; label: string }[] = [
  { value: "encode", label: "Kodlash" },
  { value: "decode", label: "Asliga qaytarish" },
];

function convert(mode: Mode, encoding: Encoding, input: string) {
  try {
    return {
      output: mode === "encode" ? encode(encoding, input) : decode(encoding, input),
      error: "",
    };
  } catch (error) {
    if (error instanceof DecodeError) return { output: "", error: error.message };
    throw error;
  }
}

export function EncoderTool() {
  const [input, setInput] = useState("O‘zbekiston");
  const [mode, setMode] = useState<Mode>("encode");
  const [encoding, setEncoding] = useState<Encoding>("Base64");
  const { output, error } = convert(mode, encoding, input);

  // Natijani kirish maydoniga o'tkazib, yo'nalishni almashtiradi.
  function swap() {
    setInput(output);
    setMode(mode === "encode" ? "decode" : "encode");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap gap-x-10 gap-y-4">
        <Choice legend="Amal" name="mode" options={MODES} value={mode} onChange={setMode} />
        <Choice
          legend="Format"
          name="encoding"
          options={ENCODINGS.map((value) => ({ value, label: value }))}
          value={encoding}
          onChange={setEncoding}
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="encoder-input" className="mb-2 block text-sm">
            {mode === "encode" ? "Oddiy matn" : `${encoding} matn`}
          </label>
          <textarea
            id="encoder-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={6}
            spellCheck={false}
            aria-invalid={error !== ""}
            aria-describedby="encoder-error"
            className="block w-full rounded border border-neon/60 bg-base p-3 aria-invalid:border-danger"
          />
        </div>
        <div>
          <label htmlFor="encoder-output" className="mb-2 block text-sm">
            Natija
          </label>
          <textarea
            id="encoder-output"
            value={output}
            readOnly
            rows={6}
            className="block w-full rounded border border-neon/40 bg-base p-3 text-neon"
          />
        </div>
      </div>

      <p id="encoder-error" role="status" className="mt-3 min-h-6 text-sm text-danger">
        {error}
      </p>
      <div className="mt-2 flex flex-wrap gap-3">
        <CopyButton text={output} label="Natijani nusxalash" />
        <button
          type="button"
          onClick={swap}
          disabled={!output}
          className="rounded border border-neon/50 px-3 py-2 text-sm text-neon transition-colors enabled:hover:bg-neon/10 disabled:border-neon/20 disabled:text-muted"
        >
          Natijani teskari o‘girish
        </button>
      </div>
    </div>
  );
}
