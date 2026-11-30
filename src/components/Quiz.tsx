"use client";
import { useMemo, useState } from "react";
import type { Question } from "@/lib/types";
import { shuffledOrder } from "@/lib/game";
import { useGame, themeOf } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { Bar } from "./ui";

export default function Quiz({ questions, seed, onFinish }: { questions: Question[]; seed: string; onFinish: (score: number) => void }) {
  const theme = useTheme();
  const answer = useGame((s) => s.answer);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [gain, setGain] = useState(0);
  const [line, setLine] = useState("");

  const q = questions[i];
  const order = useMemo(() => shuffledOrder(q.options.length, seed + i), [q, seed, i]);
  const revealed = picked !== null;
  const isCorrect = picked === q.answer;

  const choose = (opt: number) => {
    if (revealed) return;
    setPicked(opt);
    const ok = opt === q.answer;
    const t = themeOf(useGame.getState());
    const lines = ok ? t.lines.correct : t.lines.wrong;
    setLine(lines[(i * 7 + combo + opt) % lines.length]);
    if (ok) {
      const c = combo + 1;
      setCombo(c);
      setCorrectCount((n) => n + 1);
      setGain(answer(true, c));
    } else {
      setCombo(0);
      setGain(0);
      answer(false, 0);
    }
  };

  const next = () => {
    if (i + 1 >= questions.length) {
      onFinish(correctCount / questions.length);
      return;
    }
    setI(i + 1);
    setPicked(null);
  };

  return (
    <div className="animate-rise">
      <div className="flex items-center gap-3">
        <Bar value={(i + (revealed ? 1 : 0)) / questions.length} className="flex-1" />
        <span className="text-sm font-bold text-muted">
          {i + 1}/{questions.length}
        </span>
        {combo >= 2 && (
          <span className="animate-pop rounded-full bg-accent px-2.5 py-0.5 text-xs font-extrabold text-black">🔥 {combo} combo</span>
        )}
      </div>

      <h2 key={i} className="animate-rise mt-6 text-xl font-bold leading-snug">
        {q.q}
      </h2>

      <div className="mt-5 flex flex-col gap-2.5">
        {order.map((oi, k) => {
          const state = !revealed ? "idle" : oi === q.answer ? "right" : oi === picked ? "wrong" : "dim";
          return (
            <button
              key={`${i}-${oi}`}
              disabled={revealed}
              onClick={() => choose(oi)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left font-medium transition ${
                state === "idle"
                  ? "border-line bg-surface hover:border-[var(--t-primary)]"
                  : state === "right"
                    ? "animate-pop border-[var(--t-success)] bg-[color-mix(in_srgb,var(--t-success)_18%,transparent)]"
                    : state === "wrong"
                      ? "animate-shake border-[var(--t-danger)] bg-[color-mix(in_srgb,var(--t-danger)_16%,transparent)]"
                      : "border-line bg-surface opacity-50"
              }`}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface2 text-xs font-bold">{"ABCD"[k]}</span>
              {q.options[oi]}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className={`card animate-rise mt-5 p-4 ${isCorrect ? "" : ""}`}>
          <div className="flex items-center justify-between">
            <span className={`font-display text-xl ${isCorrect ? "text-success" : "text-danger"}`}>{line}</span>
            {gain > 0 && <span className="animate-pop font-bold text-accent">+{gain} {theme.terms.xp}</span>}
          </div>
          <p className="mt-1 text-sm text-muted">{q.explain}</p>
          <button className="btn btn-primary mt-4 w-full" onClick={next} autoFocus>
            {i + 1 >= questions.length ? "See results" : "Continue"}
          </button>
        </div>
      )}
    </div>
  );
}
