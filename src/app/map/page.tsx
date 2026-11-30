"use client";
import Link from "next/link";
import { Lock, Check } from "lucide-react";
import { tracks } from "@/content";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { topicUnlocked, trackFraction } from "@/lib/game";
import { Bar } from "@/components/ui";

const OFFSETS = [0, 38, 56, 38, 0, -38, -56, -38];

export default function MapPage() {
  const theme = useTheme();
  const topics = useGame((s) => s.topics);
  const placement = useGame((s) => s.placement);

  return (
    <div className="mx-auto max-w-2xl py-5">
      <h1 className="font-display text-3xl tracking-wide">{theme.terms.map}</h1>
      <p className="text-sm text-muted">Clear each {theme.terms.lesson.toLowerCase()} to unlock the next. Tracks you placed well in start unlocked.</p>

      {tracks.map((t, ti) => {
        const frac = trackFraction(t.id, placement, topics);
        const done = t.topics.filter((tp) => topics[tp.id]?.completed).length;
        return (
          <section key={t.id} className="mt-8">
            <div className="card overflow-hidden p-4" style={{ backgroundImage: "linear-gradient(135deg, color-mix(in srgb, var(--t-primary) 18%, transparent), transparent 60%)" }}>
              <div className="text-xs font-bold uppercase tracking-widest text-primary">
                Arc {ti + 1} · {theme.regions[ti]}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-3xl">{t.icon}</span>
                <h2 className="font-display text-2xl">{t.title}</h2>
              </div>
              <p className="mt-1 text-sm text-muted">{t.description}</p>
              <div className="mt-3 flex items-center gap-3">
                <Bar value={frac} className="flex-1" />
                <span className="text-xs text-muted">
                  {done}/{t.topics.length} · {t.hoursToPro}h to master
                </span>
              </div>
            </div>

            <div className="relative mt-4 flex flex-col items-center gap-5 py-2">
              {t.topics.map((tp, i) => {
                const p = topics[tp.id];
                const unlocked = topicUnlocked(tp.id, topics, placement);
                const completed = !!p?.completed;
                const isNext = unlocked && !completed;
                return (
                  <div key={tp.id} className="flex flex-col items-center" style={{ transform: `translateX(${OFFSETS[(i + ti * 2) % OFFSETS.length]}px)` }}>
                    {unlocked ? (
                      <Link
                        href={`/learn/${tp.id}`}
                        className={`relative grid h-20 w-20 place-items-center rounded-full text-3xl transition active:scale-95 ${completed ? "bg-primary text-on-primary" : "bg-surface2"} ${isNext ? "glow animate-float" : ""}`}
                        style={{ boxShadow: completed ? "0 6px 0 color-mix(in srgb, var(--t-primary) 55%, black)" : "0 6px 0 rgba(0,0,0,0.35)" }}
                        aria-label={tp.title}
                      >
                        {completed ? <Check size={34} strokeWidth={3} /> : t.icon}
                        {p?.bestScore === 1 && <span className="absolute -right-1 -top-1 text-lg">⭐</span>}
                      </Link>
                    ) : (
                      <div className="grid h-20 w-20 place-items-center rounded-full bg-surface2 text-muted opacity-60" style={{ boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
                        <Lock size={26} />
                      </div>
                    )}
                    <div className={`mt-2 max-w-40 text-center text-xs font-semibold ${unlocked ? "" : "text-muted"}`}>{tp.title}</div>
                    {isNext && <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">Start · {tp.minutes} min</div>}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
