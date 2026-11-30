"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { allCards, getTopic } from "@/content";
import { useGame } from "@/lib/store";
import { useStudyTimer, useTheme } from "@/lib/hooks";
import { dayKey, dueCards } from "@/lib/game";
import { Bar, Mentor } from "@/components/ui";

export default function ReviewPage() {
  const theme = useTheme();
  const cards = useGame((s) => s.cards);
  const reviewCard = useGame((s) => s.reviewCard);
  const today = dayKey();
  // Freeze the queue when the session starts, so answering doesn't reshuffle it.
  const [queue, setQueue] = useState(() => dueCards(useGame.getState().cards, today).map((c) => c.id));
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [practice, setPractice] = useState(false);
  useStudyTimer(queue.length > 0);

  const learned = useMemo(() => allCards.filter((c) => cards[c.id]), [cards]);
  const boxes = useMemo(() => {
    const b = [0, 0, 0, 0, 0, 0];
    learned.forEach((c) => b[Math.min(5, cards[c.id].box - 1)]++);
    return b;
  }, [learned, cards]);

  const current = allCards.find((c) => c.id === queue[0]);

  const grade = (knew: boolean) => {
    if (!current) return;
    if (!practice) reviewCard(current.id, knew);
    setDoneCount((n) => n + 1);
    setFlipped(false);
    setQueue((q) => (knew ? q.slice(1) : [...q.slice(1), q[0]]));
  };

  return (
    <div className="mx-auto max-w-xl py-5">
      <h1 className="font-display text-3xl tracking-wide">{theme.terms.review}</h1>
      <p className="text-sm text-muted">Spaced repetition: cards you know come back less often, and ones you miss come back tomorrow.</p>

      {current ? (
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-3 text-sm text-muted">
            <Bar value={doneCount / (doneCount + queue.length)} className="flex-1" />
            {queue.length} left
          </div>
          <button
            onClick={() => setFlipped((f) => !f)}
            className={`card relative grid min-h-64 w-full place-items-center p-6 text-center transition ${flipped ? "glow" : ""}`}
          >
            <div>
              <div className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">{getTopic(current.topicId)?.title}</div>
              <div key={flipped ? "b" : "f"} className="animate-pop text-xl font-bold leading-snug">
                {flipped ? current.back : current.front}
              </div>
              {!flipped && <div className="mt-6 text-xs text-muted">Tap to reveal</div>}
            </div>
          </button>
          {flipped && (
            <div className="animate-rise mt-4 grid grid-cols-2 gap-3">
              <button className="btn btn-ghost py-4" onClick={() => grade(false)}>
                😵 Again
              </button>
              <button className="btn btn-primary py-4" onClick={() => grade(true)}>
                😎 Got it
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <Mentor line={doneCount ? `Session complete: ${doneCount} reviews. Memory sharpened!` : learned.length ? "No cards due. Your memory is in top shape." : `Clear a ${theme.terms.lesson.toLowerCase()} to unlock flashcards.`} />
          <div className="mt-4 flex flex-col gap-2">
            {learned.length > 0 && (
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setPractice(true);
                  setQueue([...learned].sort(() => Math.random() - 0.5).slice(0, 15).map((c) => c.id));
                }}
              >
                Practice 15 random cards (no scheduling)
              </button>
            )}
            <Link href="/map" className="btn btn-primary">
              Go learn something new
            </Link>
          </div>
        </div>
      )}

      <div className="card mt-8 p-4">
        <div className="mb-3 text-sm font-bold">Memory strength · {learned.length} cards</div>
        <div className="flex h-24 items-end gap-2">
          {boxes.map((n, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className="text-[10px] text-muted">{n}</div>
              <div className="w-full rounded-t-md bg-primary" style={{ height: `${learned.length ? (n / learned.length) * 100 : 0}%`, minHeight: 3, opacity: 0.35 + i * 0.13 }} />
              <div className="text-[10px] text-muted">Lv{i + 1}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
