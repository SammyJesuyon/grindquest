"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Topic } from "@/lib/types";
import { stories, vizTitles } from "@/content/stories";
import { useTheme } from "@/lib/hooks";
import Viz from "./viz/Viz";

type Card =
  | { kind: "hook" }
  | { kind: "section"; i: number }
  | { kind: "check"; i: number }
  | { kind: "viz" }
  | { kind: "takeaways" };

/** Split a paragraph into its first sentence (the gist) and the rest. */
export function gist(body: string): [string, string] {
  const m = body.match(/^(.+?[.!?])\s+([\s\S]*)$/);
  return m ? [m[1], m[2]] : [body, ""];
}

export default function StoryDeck({ topic, onDone }: { topic: Topic; onDone: () => void }) {
  const theme = useTheme();
  const story = stories[topic.id];
  const cards: Card[] = [{ kind: "hook" }];
  topic.sections.forEach((_, i) => {
    cards.push({ kind: "section", i });
    if (i === 1 && topic.flashcards[0]) cards.push({ kind: "check", i: 0 });
  });
  if (story?.viz) cards.push({ kind: "viz" });
  if (topic.flashcards[1]) cards.push({ kind: "check", i: 1 });
  cards.push({ kind: "takeaways" });

  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const touch = useRef<number | null>(null);
  const card = cards[at];
  const last = at === cards.length - 1;

  const go = (d: 1 | -1) => {
    if (d === 1 && last) return onDone();
    if (d === -1 && at === 0) return;
    setDir(d);
    setAt(at + d);
  };
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") goRef.current(1);
      if (e.key === "ArrowLeft") goRef.current(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-[calc(100dvh-6.5rem)] flex-col">
      <div className="flex gap-1">
        {cards.map((_, i) => (
          <button key={i} aria-label={`Card ${i + 1}`} onClick={() => (setDir(i > at ? 1 : -1), setAt(i))} className="h-1.5 flex-1 rounded-full bg-surface2">
            <div className={`h-full rounded-full transition-all duration-300 ${i <= at ? "bg-primary" : ""}`} />
          </button>
        ))}
      </div>

      <div
        className="mt-4 flex-1 overflow-x-clip"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          const target = e.target as HTMLElement;
          if (target.closest("input,svg,[data-noswipe]")) return;
          if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
        }}
      >
        <div key={at} className={dir === 1 ? "slide-right" : "slide-left"}>
          {card.kind === "hook" && (
            <div className="card overflow-hidden p-6 text-center">
              <div className="text-xs font-bold uppercase tracking-widest text-primary">Think of it like…</div>
              <div className="my-6 flex justify-center gap-4 text-6xl md:text-7xl">
                {(story?.scene ?? ["💡"]).map((e, i) => (
                  <span key={i} className="bounce-in" style={{ animationDelay: `${i * 0.18}s` }}>
                    <span className="animate-float" style={{ animationDelay: `${i * 0.4}s` }}>
                      {e}
                    </span>
                  </span>
                ))}
              </div>
              <h2 className="font-display text-3xl leading-tight">{story?.analogy ?? topic.title}</h2>
              <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed">{story?.story ?? topic.summary}</p>
              <div className="mt-5 inline-block rounded-full bg-surface2 px-3 py-1 text-xs text-muted">
                {topic.title} · {cards.length} quick cards
              </div>
            </div>
          )}

          {card.kind === "section" && <SectionCard key={card.i} heading={topic.sections[card.i].heading} body={topic.sections[card.i].body} icon={story?.icons[card.i] ?? "💡"} n={card.i + 1} />}

          {card.kind === "check" && <FlipCard key={card.i} front={topic.flashcards[card.i].front} back={topic.flashcards[card.i].back} />}

          {card.kind === "viz" && story?.viz && (
            <div className="card p-5" data-noswipe>
              <div className="text-xs font-bold uppercase tracking-widest text-accent">🎮 Play with it</div>
              <h2 className="mb-3 font-display text-2xl">{vizTitles[story.viz].title}</h2>
              <Viz id={story.viz} />
            </div>
          )}

          {card.kind === "takeaways" && (
            <div className="card p-6 text-center">
              <div className="text-5xl">
                <span className="bounce-in">🎒</span>
              </div>
              <h2 className="mt-2 font-display text-2xl">Power-ups collected</h2>
              <div className="mt-4 flex flex-col gap-2 text-left">
                {topic.keyPoints.map((k, i) => (
                  <div key={k} className="animate-rise flex items-center gap-3 rounded-xl bg-surface2 p-3" style={{ animationDelay: `${0.2 + i * 0.25}s` }}>
                    <span className="text-2xl">{["⚡", "🛡️", "💎", "🔥"][i % 4]}</span>
                    <span className="text-sm font-medium">{k}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted">
                Next: a {topic.quiz.length}-question {theme.terms.quiz.toLowerCase()} to lock it in.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 mt-4 flex gap-2 bg-gradient-to-t from-[var(--t-bg)] from-60% pb-safe pt-3">
        <button className="btn btn-ghost px-4" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous">
          <ChevronLeft size={20} />
        </button>
        <button className="btn btn-primary flex-1 text-lg" onClick={() => go(1)}>
          {last ? `Begin the ${theme.terms.quiz} ⚔️` : card.kind === "check" ? "Got it" : "Next"} {!last && <ChevronRight size={20} />}
        </button>
      </div>
    </div>
  );
}

function SectionCard({ heading, body, icon, n }: { heading: string; body: string; icon: string; n: number }) {
  const [more, setMore] = useState(false);
  const [lead, rest] = gist(body);
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3">
        <span className="bounce-in text-5xl">{icon}</span>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-primary">Part {n}</div>
          <h2 className="font-display text-2xl leading-tight">{heading}</h2>
        </div>
      </div>
      <p className="mt-5 text-xl font-semibold leading-snug md:text-2xl">{lead}</p>
      {rest &&
        (more ? (
          <p className="animate-rise mt-4 leading-relaxed text-muted">{rest}</p>
        ) : (
          <button className="mt-4 rounded-full bg-surface2 px-4 py-2 text-sm font-bold" onClick={() => setMore(true)}>
            🔍 Tell me more
          </button>
        ))}
    </div>
  );
}

function FlipCard({ front, back }: { front: string; back: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div>
      <div className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-accent">🧠 Quick check: answer in your head, then tap</div>
      <button className="flip block w-full text-left" onClick={() => setFlipped(!flipped)}>
        <div className={`flip-inner ${flipped ? "flipped" : ""}`}>
          <div className="flip-face card grid min-h-56 place-items-center p-6 text-center">
            <div>
              <div className="text-4xl">🤔</div>
              <div className="mt-3 text-xl font-bold">{front}</div>
              <div className="mt-4 text-xs text-muted">tap to flip</div>
            </div>
          </div>
          <div className="flip-face flip-back card grid place-items-center p-6 text-center" style={{ borderColor: "var(--t-success)" }}>
            <div>
              <div className="text-4xl">💡</div>
              <div className="mt-3 text-lg font-semibold">{back}</div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
