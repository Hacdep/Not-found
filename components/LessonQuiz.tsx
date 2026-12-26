// components/LessonQuiz.tsx
// Dars oxiridagi test: hamma savolga javob berilgach tekshiriladi va har bir javob izohlanadi.
"use client";

import { type FormEvent, useState } from "react";
import type { QuizQuestion } from "@/lib/quizzes";

const optionClass = "flex items-center gap-3 rounded border px-3 py-2 text-sm leading-relaxed";
/** Tekshirishdan oldin variant components/Choice.tsx dagi tugmalarga o‘xshaydi. */
const selectableClass =
  "cursor-pointer border-neon/60 transition-colors hover:bg-neon/10 has-checked:border-neon has-checked:bg-neon/15 has-checked:text-neon has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-info";

function checkedClass(isAnswer: boolean, isChosen: boolean): string {
  if (isAnswer) return "border-neon bg-neon/15";
  return isChosen ? "border-danger" : "border-neon/25 text-muted";
}

export function LessonQuiz({ questions }: { questions: QuizQuestion[] }) {
  // Kalit: savol raqami, qiymat: tanlangan variant raqami
  const [chosen, setChosen] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const complete = Object.keys(chosen).length === questions.length;
  const score = questions.filter(({ answer }, index) => chosen[index] === answer).length;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checked) setChosen({});
    setChecked(!checked);
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-8 p-5 sm:p-6">
      {questions.map(({ question, options, answer, explanation }, number) => (
        <fieldset key={question} disabled={checked}>
          <legend className="mb-3 font-bold leading-relaxed">
            {number + 1}-savol. {question}
          </legend>
          <div className="space-y-2">
            {options.map((option, index) => {
              const isAnswer = index === answer;
              const isChosen = chosen[number] === index;
              return (
                <label
                  key={option}
                  className={`${optionClass} ${checked ? checkedClass(isAnswer, isChosen) : selectableClass}`}
                >
                  <input
                    type="radio"
                    name={`quiz-${number}`}
                    checked={isChosen}
                    onChange={() => setChosen({ ...chosen, [number]: index })}
                    className="sr-only"
                  />
                  <span className="min-w-0">{option}</span>
                  {checked && isAnswer && <span className="ml-auto text-neon">to‘g‘ri</span>}
                  {checked && isChosen && !isAnswer && (
                    <span className="ml-auto text-danger">noto‘g‘ri</span>
                  )}
                </label>
              );
            })}
          </div>
          {checked && <p className="mt-3 text-sm leading-relaxed text-muted">{explanation}</p>}
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={!complete}
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:shadow-none"
        >
          {checked ? "Qayta urinish" : "Tekshirish"}
        </button>
        <p role="status" className="text-sm">
          {checked && `Natija: ${score} / ${questions.length} to‘g‘ri`}
        </p>
      </div>
    </form>
  );
}
