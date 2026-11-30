"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { X, ChevronDown } from "lucide-react";
import { getBoss } from "@/content/bosses";
import { useGame } from "@/lib/store";
import { useStudyTimer, useTheme } from "@/lib/hooks";
import { levelInfo } from "@/lib/game";
import { Mentor } from "./ui";

export default function BossView({ id }: { id: string }) {
  const router = useRouter();
  const theme = useTheme();
  const boss = getBoss(id)!;
  const xp = useGame((s) => s.xp);
  const st = useGame((s) => s.bosses[id]);
  const toggle = useGame((s) => s.toggleBossCheck);
  const setNote = useGame((s) => s.setBossNote);
  const complete = useGame((s) => s.completeBoss);
  const [open, setOpen] = useState(0);
  const [showRef, setShowRef] = useState(!!st?.completed);
  const [elapsed, setElapsed] = useState(0);
  useStudyTimer(true);

  useEffect(() => {
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, []);

  if (levelInfo(xp).level < boss.minLevel)
    return (
      <div className="py-16 text-center">
        <div className="text-6xl">🔒</div>
        <p className="mt-4 text-muted">Reach level {boss.minLevel} to challenge this {theme.terms.boss}.</p>
        <Link href="/arena" className="btn btn-primary mt-6">
          Back to arena
        </Link>
      </div>
    );

  const total = boss.steps.reduce((a, s) => a + s.checklist.length, 0);
  const checked = st ? Object.values(st.checked).filter(Boolean).length : 0;
  const hp = 1 - checked / total;

  return (
    <div className="py-4">
      <div className="mb-4 flex items-center gap-3">
        <button onClick={() => router.back()} className="rounded-full bg-surface2 p-2" aria-label="Close">
          <X size={18} />
        </button>
        <div className="flex-1 text-xs font-bold uppercase tracking-widest text-primary">{theme.terms.boss}</div>
        <div className="font-mono text-sm text-muted">
          ⏱ {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} / 45:00
        </div>
      </div>

      <div className="card p-5 text-center" style={{ backgroundImage: "radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--t-danger) 22%, transparent), transparent 70%)" }}>
        <div className={`text-7xl ${hp > 0 ? "animate-float" : "grayscale"}`}>{boss.icon}</div>
        <h1 className="mt-2 font-display text-3xl">{boss.title}</h1>
        <div className="mx-auto mt-3 max-w-sm">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-danger">BOSS HP</span>
            <span>
              {Math.round(hp * 100)}%
            </span>
          </div>
          <div className="mt-1 h-4 overflow-hidden rounded-full bg-surface2">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${hp * 100}%`, background: "linear-gradient(90deg, var(--t-danger), var(--t-accent))" }} />
          </div>
          <div className="mt-1 text-[11px] text-muted">Every point you cover deals damage.</div>
        </div>
        <p className="mt-4 text-sm">{boss.prompt}</p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <div className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">Functional</div>
          <ul className="list-disc space-y-1 pl-4 text-sm">
            {boss.functional.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <div className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">Non-functional</div>
          <ul className="list-disc space-y-1 pl-4 text-sm">
            {boss.nonFunctional.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4">
        <Mentor line="Work each step on paper or a whiteboard first. Say it out loud like a real interview, then check off what you covered honestly." />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {boss.steps.map((step, si) => {
          const stepDone = step.checklist.filter((_, ci) => st?.checked[`${si}-${ci}`]).length;
          return (
            <div key={si} className="card overflow-hidden">
              <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setOpen(open === si ? -1 : si)}>
                <span className="flex-1 font-bold">{step.title}</span>
                <span className="text-xs text-muted">
                  {stepDone}/{step.checklist.length}
                </span>
                <ChevronDown size={18} className={`transition ${open === si ? "rotate-180" : ""}`} />
              </button>
              {open === si && (
                <div className="animate-rise border-t border-line p-4">
                  <p className="text-sm text-muted">💡 {step.hint}</p>
                  <textarea
                    className="mt-3 min-h-24 w-full rounded-xl border border-line bg-surface2 p-3 text-sm outline-none focus:border-[var(--t-primary)]"
                    placeholder="Your answer / notes…"
                    value={st?.notes[si] ?? ""}
                    onChange={(e) => setNote(id, si, e.target.value)}
                  />
                  <div className="mt-3 flex flex-col gap-1.5">
                    {step.checklist.map((c, ci) => {
                      const key = `${si}-${ci}`;
                      const on = !!st?.checked[key];
                      return (
                        <label key={key} className={`flex cursor-pointer items-start gap-3 rounded-xl p-2.5 text-sm transition ${on ? "bg-primary/15" : "bg-surface2"}`}>
                          <input type="checkbox" checked={on} onChange={() => toggle(id, key)} className="mt-0.5 h-4 w-4 accent-[var(--t-primary)]" />
                          <span>{c}</span>
                        </label>
                      );
                    })}
                  </div>
                  {si < boss.steps.length - 1 && (
                    <button className="btn btn-ghost mt-3 w-full text-sm" onClick={() => setOpen(si + 1)}>
                      Next step
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        className="btn btn-primary mt-5 w-full text-lg"
        onClick={() => {
          complete(id);
          setShowRef(true);
          setTimeout(() => document.getElementById("reference")?.scrollIntoView({ behavior: "smooth" }), 100);
        }}
      >
        {st?.completed ? "Log rematch" : `Finish fight (${Math.round((1 - hp) * 100)}% damage)`}
      </button>

      {showRef && (
        <div id="reference" className="card animate-rise mt-5 p-5">
          <h3 className="font-display text-xl">📐 Reference design</h3>
          <ul className="mt-3 space-y-3">
            {boss.reference.map((r, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-primary text-xs font-bold text-on-primary">{i + 1}</span>
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">Compare honestly: what did you miss? Rematch in a week from memory to lock it in.</p>
        </div>
      )}
    </div>
  );
}
