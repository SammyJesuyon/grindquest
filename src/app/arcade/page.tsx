"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { allTopics } from "@/content";
import { stories, vizTitles, type VizId } from "@/content/stories";
import { useGame } from "@/lib/store";
import { useStudyTimer, useTheme } from "@/lib/hooks";
import { confetti } from "@/lib/ui";
import type { Question } from "@/lib/types";
import Viz from "@/components/viz/Viz";

type Game = "menu" | "lightning" | "match";

export default function ArcadePage() {
  const [game, setGame] = useState<Game>("menu");
  const [lab, setLab] = useState<VizId | null>(null);
  const best = useGame((s) => s.arcade?.best ?? {});
  useStudyTimer(true);

  if (game === "lightning") return <Lightning onExit={() => setGame("menu")} />;
  if (game === "match") return <Match onExit={() => setGame("menu")} />;

  return (
    <div className="py-4">
      <h1 className="font-display text-3xl tracking-wide">🕹️ Arcade</h1>
      <p className="text-muted">Quick games that sneak in practice. Time here counts toward your daily goal.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button onClick={() => setGame("lightning")} className="card glow p-5 text-left transition active:scale-[.98]">
          <div className="text-4xl">
            <span className="animate-wobble">⚡</span>
          </div>
          <div className="mt-2 font-display text-2xl">Lightning Round</div>
          <p className="text-sm text-muted">60 seconds. Two choices. Go fast: a wrong answer costs 3 seconds.</p>
          {best.lightning ? <div className="mt-2 text-xs font-bold text-accent">🏆 Best: {best.lightning}</div> : null}
        </button>
        <button onClick={() => setGame("match")} className="card p-5 text-left transition active:scale-[.98]">
          <div className="text-4xl">
            <span className="animate-float">🧩</span>
          </div>
          <div className="mt-2 font-display text-2xl">Analogy Match</div>
          <p className="text-sm text-muted">Pair each concept with its real-world analogy. Beat the clock.</p>
          {best.match ? <div className="mt-2 text-xs font-bold text-accent">🏆 Best: {best.match} pts</div> : null}
        </button>
      </div>

      <h2 className="mt-8 font-display text-2xl">🧪 Concept Lab</h2>
      <p className="text-sm text-muted">Interactive toys for the big ideas. Break things on purpose.</p>
      {lab && (
        <div className="card animate-rise mt-3 p-5" id="lab">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-xl">{vizTitles[lab].title}</h3>
            <div className="flex gap-2">
              <Link href={`/learn/${vizTitles[lab].topic}`} className="rounded-full bg-surface2 px-3 py-1 text-xs font-bold">
                Lesson →
              </Link>
              <button className="rounded-full bg-surface2 px-3 py-1 text-xs font-bold" onClick={() => setLab(null)}>
                Close
              </button>
            </div>
          </div>
          <Viz key={lab} id={lab} />
        </div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
        {(Object.keys(vizTitles) as VizId[]).map((v) => {
          const s = stories[vizTitles[v].topic];
          return (
            <button
              key={v}
              onClick={() => {
                setLab(v);
                requestAnimationFrame(() => document.getElementById("lab")?.scrollIntoView({ behavior: "smooth", block: "start" }));
              }}
              className={`card p-4 text-left transition active:scale-95 ${lab === v ? "glow" : ""}`}
            >
              <div className="text-3xl">{s?.scene[0]}</div>
              <div className="mt-1 font-bold">{vizTitles[v].title}</div>
              <div className="text-xs text-muted">{vizTitles[v].blurb}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────── Lightning Round ───────────── */
type Flash = { q: string; options: [string, string]; correct: 0 | 1; explain: string };

function buildDeck(questions: Question[]): Flash[] {
  const deck = [...questions].sort(() => Math.random() - 0.5);
  return deck.map((q) => {
    const wrongs = q.options.filter((_, i) => i !== q.answer);
    const wrong = wrongs[Math.floor(Math.random() * wrongs.length)];
    const correct = Math.random() < 0.5 ? 0 : 1;
    const options: [string, string] = correct === 0 ? [q.options[q.answer], wrong] : [wrong, q.options[q.answer]];
    return { q: q.q, options, correct, explain: q.explain };
  });
}

function Lightning({ onExit }: { onExit: () => void }) {
  const theme = useTheme();
  const topics = useGame((s) => s.topics);
  const finish = useGame((s) => s.arcadeFinish);
  const [deck, setDeck] = useState<Flash[]>([]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(0);
  const [flash, setFlash] = useState<"ok" | "bad" | null>(null);
  const [result, setResult] = useState<{ gained: number; best: boolean; rewarded: boolean } | null>(null);
  const [missed, setMissed] = useState<Flash[]>([]);
  const ended = useRef(false);

  const start = () => {
    // Prefer lessons you've cleared; fall back to everything so new players can play too.
    const done = allTopics.filter((t) => topics[t.id]?.completed);
    const pool = (done.length >= 3 ? done : allTopics).flatMap((t) => t.quiz);
    setDeck(buildDeck(pool));
    setI(0);
    setScore(0);
    setCombo(0);
    setMissed([]);
    setResult(null);
    ended.current = false;
    const t = Date.now();
    setNow(t);
    setEndsAt(t + 60_000);
  };

  const left = Math.max(0, endsAt - now);
  const playing = endsAt > 0 && left > 0 && !result;

  useEffect(() => {
    if (!endsAt || result) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [endsAt, result]);

  useEffect(() => {
    if (endsAt && left === 0 && !ended.current) {
      ended.current = true;
      const r = finish("lightning", score, Math.min(score, 25) * 3);
      if (r.best || score >= 15) confetti();
      // Defer to avoid setting state synchronously during the effect body.
      queueMicrotask(() => setResult(r));
    }
  }, [left, endsAt, score, finish]);

  const pick = (o: 0 | 1) => {
    if (!playing) return;
    const card = deck[i % deck.length];
    if (o === card.correct) {
      setScore((s) => s + 1 + (combo >= 4 ? 1 : 0));
      setCombo((c) => c + 1);
      setFlash("ok");
    } else {
      setCombo(0);
      setEndsAt((e) => e - 3000);
      setFlash("bad");
      setMissed((m) => [...m, card]);
    }
    setI((n) => n + 1);
    setTimeout(() => setFlash(null), 250);
  };

  if (!endsAt)
    return (
      <div className="py-10 text-center">
        <div className="text-7xl">
          <span className="animate-wobble">⚡</span>
        </div>
        <h1 className="mt-4 font-display text-4xl">Lightning Round</h1>
        <ul className="mx-auto mt-4 max-w-xs space-y-1 text-left text-sm">
          <li>⏱️ 60 seconds on the clock</li>
          <li>✅ Right answer: +1 (combo 5+ gives +2)</li>
          <li>❌ Wrong answer: −3 seconds</li>
          <li>
            ✨ Up to 75 {theme.terms.xp} per run
          </li>
        </ul>
        <div className="mx-auto mt-6 flex max-w-xs flex-col gap-2">
          <button className="btn btn-primary text-lg" onClick={start}>
            Start!
          </button>
          <button className="btn btn-ghost" onClick={onExit}>
            Back
          </button>
        </div>
      </div>
    );

  if (result)
    return (
      <div className="animate-rise py-8 text-center">
        <div className="text-6xl">{result.best ? "🏆" : score >= 10 ? "🔥" : "⚡"}</div>
        <div className="mt-2 font-display text-6xl text-primary">{score}</div>
        <div className="text-muted">{result.best ? "New personal best!" : "points"}</div>
        <div className="mt-2 font-bold text-accent">{result.rewarded ? `+${result.gained} ${theme.terms.xp}` : "Daily arcade XP used up: still great practice!"}</div>
        {missed.length > 0 && (
          <div className="mx-auto mt-6 max-w-md text-left">
            <h3 className="mb-2 font-bold">Review your misses</h3>
            <div className="flex flex-col gap-2">
              {missed.slice(0, 5).map((m, k) => (
                <div key={k} className="card p-3 text-sm">
                  <div className="font-semibold">{m.q}</div>
                  <div className="mt-1 text-success">✓ {m.options[m.correct]}</div>
                  <div className="text-xs text-muted">{m.explain}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mx-auto mt-6 flex max-w-xs flex-col gap-2">
          <button className="btn btn-primary" onClick={start}>
            Play again
          </button>
          <button className="btn btn-ghost" onClick={onExit}>
            Back to arcade
          </button>
        </div>
      </div>
    );

  const card = deck[i % deck.length];
  return (
    <div className={`py-4 transition-colors ${flash === "bad" ? "animate-shake" : ""}`}>
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface2">
          <div className={`h-full rounded-full ${left < 10_000 ? "bg-danger" : "bg-primary"}`} style={{ width: `${(left / 60_000) * 100}%` }} />
        </div>
        <span className={`w-12 text-right font-display text-xl ${left < 10_000 ? "text-danger" : ""}`}>{Math.ceil(left / 1000)}s</span>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="font-display text-4xl text-primary">{score}</div>
        {combo >= 2 && <div className="animate-pop rounded-full bg-accent px-3 py-1 text-sm font-extrabold text-black">🔥 {combo} streak</div>}
      </div>
      <div key={i} className={`card mt-4 p-6 text-center ${flash === "ok" ? "border-[var(--t-success)]" : ""} slide-right`}>
        <div className="text-lg font-bold leading-snug">{card.q}</div>
      </div>
      <div className="mt-4 grid gap-3">
        {card.options.map((o, k) => (
          <button key={k} onClick={() => pick(k as 0 | 1)} className="card p-5 text-left font-semibold transition active:scale-95">
            <span className="mr-2 text-muted">{k === 0 ? "👈" : "👉"}</span>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ───────────── Analogy Match ───────────── */
type Pair = { id: string; concept: string; analogy: string; emoji: string };

function Match({ onExit }: { onExit: () => void }) {
  const theme = useTheme();
  const finish = useGame((s) => s.arcadeFinish);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [right, setRight] = useState<Pair[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<{ score: number; gained: number; best: boolean; rewarded: boolean } | null>(null);

  const start = () => {
    const pool = allTopics.filter((t) => stories[t.id]).sort(() => Math.random() - 0.5).slice(0, 5);
    const p = pool.map((t) => ({ id: t.id, concept: t.title.split(" & ")[0].split(" (")[0], analogy: stories[t.id].analogy, emoji: stories[t.id].scene[0] }));
    setPairs(p);
    setRight([...p].sort(() => Math.random() - 0.5));
    setMatched([]);
    setSel(null);
    setMistakes(0);
    setResult(null);
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
  };

  useEffect(() => {
    if (!startedAt || result) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [startedAt, result]);

  const secs = Math.floor((now - startedAt) / 1000);

  const tapRight = (id: string) => {
    if (!sel || matched.includes(id)) return;
    if (id === sel) {
      const m = [...matched, id];
      setMatched(m);
      setSel(null);
      if (m.length === pairs.length) {
        const elapsed = secs;
        const score = Math.max(10, 100 - elapsed - mistakes * 10);
        const r = finish("match", score, Math.round(score / 4));
        confetti();
        setResult({ score, ...r });
      }
    } else {
      setWrong(id);
      setMistakes((x) => x + 1);
      setTimeout(() => setWrong(null), 400);
    }
  };

  if (!startedAt)
    return (
      <div className="py-10 text-center">
        <div className="text-7xl">
          <span className="animate-float">🧩</span>
        </div>
        <h1 className="mt-4 font-display text-4xl">Analogy Match</h1>
        <p className="mx-auto mt-3 max-w-xs text-muted">Tap a concept, then the analogy that explains it. Fast and accurate scores higher.</p>
        <div className="mx-auto mt-6 flex max-w-xs flex-col gap-2">
          <button className="btn btn-primary text-lg" onClick={start}>
            Start!
          </button>
          <button className="btn btn-ghost" onClick={onExit}>
            Back
          </button>
        </div>
      </div>
    );

  if (result)
    return (
      <div className="animate-rise py-8 text-center">
        <div className="text-6xl">{result.best ? "🏆" : "🧩"}</div>
        <div className="mt-2 font-display text-6xl text-primary">{result.score}</div>
        <div className="text-muted">
          points · {secs}s · {mistakes} mistakes
        </div>
        <div className="mt-2 font-bold text-accent">{result.rewarded ? `+${result.gained} ${theme.terms.xp}` : "Daily arcade XP used up: still great practice!"}</div>
        <div className="mx-auto mt-6 flex max-w-xs flex-col gap-2">
          <button className="btn btn-primary" onClick={start}>
            Play again
          </button>
          <button className="btn btn-ghost" onClick={onExit}>
            Back to arcade
          </button>
        </div>
      </div>
    );

  return (
    <div className="py-4">
      <div className="flex items-center justify-between">
        <button className="rounded-full bg-surface2 px-3 py-1.5 text-xs font-bold" onClick={onExit}>
          ✕ Quit
        </button>
        <div className="font-display text-xl">
          ⏱️ {secs}s · ❌ {mistakes}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          {pairs.map((p) => {
            const done = matched.includes(p.id);
            return (
              <button
                key={p.id}
                disabled={done}
                onClick={() => setSel(p.id)}
                className={`card min-h-20 p-3 text-left text-sm font-bold transition ${done ? "opacity-30" : sel === p.id ? "glow scale-[1.03]" : "active:scale-95"}`}
              >
                {p.concept}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2">
          {right.map((p) => {
            const done = matched.includes(p.id);
            return (
              <button
                key={p.id}
                disabled={done}
                onClick={() => tapRight(p.id)}
                className={`card min-h-20 p-3 text-left text-sm transition ${done ? "border-[var(--t-success)] opacity-60" : ""} ${wrong === p.id ? "animate-shake border-[var(--t-danger)]" : ""} ${!sel && !done ? "opacity-70" : ""}`}
              >
                <span className="mr-1 text-xl">{done ? "✅" : p.emoji}</span> {p.analogy}
              </button>
            );
          })}
        </div>
      </div>
      {!sel && matched.length < pairs.length && <p className="mt-3 text-center text-xs text-muted">Pick a concept on the left first.</p>}
    </div>
  );
}
