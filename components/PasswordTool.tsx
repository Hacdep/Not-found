// components/PasswordTool.tsx
// Parol entropiyasi va parol iborasi. Tasodifiy sonlar brauzerning crypto API’sidan olinadi.
"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Choice } from "@/components/Choice";
import { CopyButton } from "@/components/CopyButton";
import {
  CHARSET_SIZES,
  STRENGTH_LABELS,
  type Strength,
  entropyBits,
  passphrase,
  passphraseEntropy,
  strength,
} from "@/lib/password";
import { WORDLIST } from "@/lib/wordlist";

type Charset = keyof typeof CHARSET_SIZES;

const CHARSETS: { id: Charset; label: string }[] = [
  { id: "lower", label: "Kichik harflar (a–z)" },
  { id: "upper", label: "Katta harflar (A–Z)" },
  { id: "digits", label: "Raqamlar (0–9)" },
  { id: "symbols", label: "Boshqa belgilar (!, @, #)" },
];

const MIN_LENGTH = 4;
const MAX_LENGTH = 64;

type WordCount = "4" | "5" | "6" | "7" | "8";
const WORD_COUNTS: WordCount[] = ["4", "5", "6", "7", "8"];
const MAX_WORDS = 8;

const STRENGTH_CLASS: Record<Strength, string> = {
  "very-weak": "text-danger",
  weak: "text-danger",
  ok: "text-info",
  strong: "text-neon",
  "very-strong": "text-neon",
};

const inputClass =
  "block rounded border border-neon/60 bg-base p-3 aria-invalid:border-danger";

function Entropy({ bits, formula }: { bits: number; formula?: ReactNode }) {
  const level = strength(bits);
  // Pastga yaxlitlanadi: 79.97 bit "80 bit, Kuchli" bo‘lib ko‘rinmasin
  return (
    <>
      Entropiya: {formula}
      {Math.floor(bits * 10) / 10} bit,{" "}
      <strong className={STRENGTH_CLASS[level]}>{STRENGTH_LABELS[level]}</strong>
    </>
  );
}

function PasswordEntropy() {
  const [length, setLength] = useState("12");
  const [charsets, setCharsets] = useState<Record<Charset, boolean>>({
    lower: true,
    upper: true,
    digits: true,
    symbols: false,
  });

  const count = Number(length);
  const lengthIsValid = Number.isInteger(count) && count >= MIN_LENGTH && count <= MAX_LENGTH;
  const poolSize = CHARSETS.reduce(
    (sum, { id }) => sum + (charsets[id] ? CHARSET_SIZES[id] : 0),
    0,
  );

  let error = "";
  if (!lengthIsValid) error = `Uzunlik ${MIN_LENGTH} dan ${MAX_LENGTH} gacha bo‘lgan butun son bo‘lsin.`;
  else if (poolSize === 0) error = "Kamida bitta belgi turini tanlang.";

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">Parol entropiyasi</h3>
      <div>
        <label htmlFor="password-length" className="mb-2 block text-sm">
          Uzunlik
        </label>
        <input
          id="password-length"
          type="number"
          min={MIN_LENGTH}
          max={MAX_LENGTH}
          value={length}
          onChange={(event) => setLength(event.target.value)}
          aria-invalid={!lengthIsValid}
          aria-describedby="password-result"
          className={`${inputClass} w-28`}
        />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm">Belgi turlari</legend>
        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {CHARSETS.map(({ id, label }) => (
            <label key={id} htmlFor={`password-${id}`} className="flex cursor-pointer items-center gap-3 py-1 text-sm">
              <input
                id={`password-${id}`}
                type="checkbox"
                checked={charsets[id]}
                onChange={(event) => setCharsets({ ...charsets, [id]: event.target.checked })}
                className="size-4 accent-neon"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p id="password-result" role="status" className="min-h-6">
        {error ? (
          <span className="text-sm text-danger">{error}</span>
        ) : (
          <Entropy bits={entropyBits(count, poolSize)} />
        )}
      </p>
      <p className="text-sm leading-relaxed text-muted">
        60 bitdan boshlab parol kuchli, 80 bitdan boshlab juda kuchli. Hisob belgilar tasodifiy
        tanlangan deb oladi: ism, sana yoki tanish so‘z ishlatilsa, parol ancha zaifroq.
      </p>
    </div>
  );
}

function Passphrase() {
  const [wordCount, setWordCount] = useState<WordCount>("6");
  const [separator, setSeparator] = useState("-");
  // Har so‘zga bitta bayt. Ajratuvchi yoki so‘zlar soni o‘zgarsa, tanlangan so‘zlar joyida qoladi.
  const [bytes, setBytes] = useState<number[]>([]);

  const draw = () => setBytes([...crypto.getRandomValues(new Uint8Array(MAX_WORDS))]);
  // Tasodifiy ibora serverda yaratilsa, brauzerdagisi bilan mos kelmaydi, shuning uchun sahifa ochilgach
  useEffect(draw, []);

  const count = Number(wordCount);
  let used = 0;
  // Ro‘yxatda 256 ta so‘z bor, shuning uchun bayt har bir so‘zga teng imkoniyat beradi
  const next = (max: number) => bytes[used++] % max;
  const phrase = bytes.length > 0 ? passphrase(WORDLIST, count, separator, next) : "";

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">Parol iborasi (passphrase)</h3>
      <div className="flex flex-wrap gap-x-10 gap-y-4">
        <Choice
          legend="So‘zlar soni"
          name="passphrase-count"
          options={WORD_COUNTS.map((value) => ({ value, label: value }))}
          value={wordCount}
          onChange={setWordCount}
        />
        <div>
          <label htmlFor="passphrase-separator" className="mb-2 block text-sm">
            Ajratuvchi
          </label>
          <input
            id="passphrase-separator"
            value={separator}
            onChange={(event) => setSeparator(event.target.value)}
            maxLength={3}
            autoComplete="off"
            className={`${inputClass} w-28 py-2`}
          />
        </div>
      </div>
      <button type="button" onClick={draw} className="btn-primary">
        Yangi ibora yaratish
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-neon/25 bg-base p-3">
        <code className="min-h-6 min-w-0 text-output wrap-anywhere">{phrase}</code>
        <CopyButton text={phrase} label="Iborani nusxalash" />
      </div>
      <p>
        <Entropy
          bits={passphraseEntropy(count, WORDLIST.length)}
          formula={`${count} × ${Math.log2(WORDLIST.length)} = `}
        />
      </p>
      <p className="text-sm leading-relaxed text-muted">
        So‘zlarni brauzeringiz tasodifiy tanlaydi, ibora hech qayerga yuborilmaydi. Yoqmagan so‘zni
        o‘zingiz almashtirmang, yangi ibora yarating: aks holda tanlov tasodifiy bo‘lmay qoladi.
      </p>
    </div>
  );
}

export function PasswordTool() {
  return (
    <div className="card divide-y divide-neon/20 px-5 sm:px-6">
      <div className="py-5 sm:py-6">
        <PasswordEntropy />
      </div>
      <div className="py-5 sm:py-6">
        <Passphrase />
      </div>
    </div>
  );
}
