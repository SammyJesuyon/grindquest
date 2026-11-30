"use client";
import Link from "next/link";
import { Lock } from "lucide-react";
import { bosses } from "@/content";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { levelInfo } from "@/lib/game";
import { Mentor } from "@/components/ui";

export default function ArenaPage() {
  const theme = useTheme();
  const xp = useGame((s) => s.xp);
  const state = useGame((s) => s.bosses);
  const { level } = levelInfo(xp);
  return (
    <div className="mx-auto max-w-2xl py-5">
      <h1 className="font-display text-3xl tracking-wide">The Arena</h1>
      <p className="text-sm text-muted">
        {theme.terms.boss}s are real system design interview problems. Work through the 6-step framework, check off what you covered, then compare with the reference design.
      </p>
      <div className="mt-4">
        <Mentor line={`Bosses unlock as you level up. You're level ${level}. Every interviewer uses some version of this framework.`} />
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {bosses.map((b) => {
          const unlocked = level >= b.minLevel;
          const st = state[b.id];
          const inner = (
            <div className={`card flex items-center gap-4 p-4 ${unlocked && !st?.completed ? "glow" : ""} ${unlocked ? "" : "opacity-60"}`}>
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-surface2 text-4xl">{unlocked ? b.icon : <Lock />}</div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold uppercase tracking-widest text-primary">{theme.terms.boss}</div>
                <div className="font-display text-xl">{b.title}</div>
                <div className="text-xs text-muted">
                  {unlocked ? (st?.completed ? `Defeated · best ${Math.round(st.score * 100)}%` : `Up to ${b.xp} ${theme.terms.xp} · ~45 min`) : `Unlocks at level ${b.minLevel}`}
                </div>
              </div>
              {st?.completed && <span className="text-2xl">🏆</span>}
            </div>
          );
          return unlocked ? (
            <Link key={b.id} href={`/arena/${b.id}`}>
              {inner}
            </Link>
          ) : (
            <div key={b.id}>{inner}</div>
          );
        })}
      </div>
    </div>
  );
}
