"use client";
import Link from "next/link";
import { useState } from "react";
import { Timer, ShoppingBag, Trophy, ChevronRight, Sparkles } from "lucide-react";
import { useGame } from "@/lib/store";
import { term, useTheme } from "@/lib/hooks";
import {
  actualPace,
  addDays,
  buildPlan,
  dailyTasks,
  dayKey,
  emptyDay,
  fmtDate,
  fmtDuration,
  levelInfo,
  mastery,
  nextMultiplierAt,
  projection,
  questsFor,
  rankIndex,
  skillLabel,
  streakMultiplier,
  READY_AT,
} from "@/lib/game";
import { getBoss, getTopic, getTrack } from "@/content";
import { Bar, Mentor, Ring, SectionTitle } from "@/components/ui";

const WHAT_IF = [15, 30, 45, 60, 90, 120];

export default function HomePage() {
  const theme = useTheme();
  const s = useGame();
  const today = dayKey();
  const d = s.days[today] ?? emptyDay();

  const goal = s.dailyMinutes;
  const { level } = levelInfo(s.xp);
  const m = mastery(s.placement, s.topics, s.bosses);
  const proj = projection(m.remainingHours, m.fraction, goal, today);
  const pace = actualPace(s.days, today, s.createdDay || today);
  const paceProj = pace.minutesPerDay >= 1 ? projection(m.remainingHours, m.fraction, pace.minutesPerDay, today) : null;
  const livePlan = buildPlan({ dailyMinutes: goal, placement: s.placement, topics: s.topics, cards: s.cards, bossState: s.bosses, level, today });
  const quests = questsFor(today);
  const mult = streakMultiplier(s.streak);
  const nextMult = nextMultiplierAt(s.streak);
  const [chest, setChest] = useState<null | { coins: number; xp: number; freeze: boolean; boost: boolean }>(null);

  const streakAtRisk = !d.goalMet && s.streak > 0;
  const tasks = dailyTasks({ day: d, dailyMinutes: goal, topics: s.topics, bosses: s.bosses });
  const timeTask = tasks[0];
  const planTasks = tasks.slice(1);
  const planDone = planTasks.filter((t) => t.done >= t.target).length;
  const nextPlan = planTasks.find((t) => t.done < t.target && t.item)?.item;
  // Once the mission is done, offer whatever the live plan suggests next as bonus work.
  const bonus = d.goalMet ? livePlan : [];
  const tasksDone = tasks.filter((t) => t.done >= t.target).length;

  return (
    <div className="mx-auto max-w-3xl py-5">
      <Mentor seed={today} />

      <h1 className="mt-6 font-display text-3xl leading-tight tracking-wide md:text-4xl">
        {s.name ? `${s.name}, ` : ""}
        <span className="text-primary">{theme.ranks[rankIndex(level)]}</span>
      </h1>
      <p className="text-sm text-muted">
        {theme.name} · Level {level} · Skill: <b className="text-fg">{skillLabel(m.fraction)}</b>
      </p>

      {/* Daily goal + streak */}
      <div className="card mt-5 flex flex-col items-center gap-5 p-5 sm:flex-row">
        <Ring value={tasks.reduce((a, t) => a + Math.min(1, t.done / t.target), 0) / tasks.length} size={132}>
          <div>
            <div className="font-display text-3xl">
              {tasksDone}/{tasks.length}
            </div>
            <div className="text-xs text-muted">mission</div>
          </div>
        </Ring>
        <div className="flex-1 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <span className={`text-4xl ${d.goalMet ? "animate-flame" : "grayscale"}`}>🔥</span>
            <div>
              <div className="font-display text-2xl">
                {s.streak} day {theme.terms.streak}
              </div>
              <div className="text-xs text-muted">
                Best {s.bestStreak} · {theme.terms.xp} ×{mult}
                {nextMult && ` · ×${streakMultiplier(nextMult)} at ${nextMult} days`}
              </div>
            </div>
          </div>
          <p className="mt-3 text-sm">
            {d.goalMet
              ? "Mission complete. Everything extra is bonus."
              : streakAtRisk
                ? `⚠️ Finish today's mission to keep your streak alive. Time alone doesn't count.`
                : `Train ${goal} min and finish today's plan to light the flame.`}
          </p>
          <div className="mt-3 flex flex-col gap-1.5 text-left">
            {[timeTask, { id: "plan", label: "Finish today's plan", icon: "📋", done: planDone, target: planTasks.length, href: "#plan" }].map((t) => {
              const ok = t.done >= t.target;
              return (
                <Link key={t.id} href={t.href} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${ok ? "bg-success/15" : "bg-surface2"}`}>
                  <span className="text-lg">{ok ? "✅" : t.icon}</span>
                  <span className={`flex-1 font-semibold ${ok ? "text-muted line-through" : ""}`}>{t.label}</span>
                  <span className="text-xs font-bold text-muted">
                    {Math.min(t.done, t.target)}/{t.target}
                    {t.id === "time" ? " min" : ""}
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            {d.goalMet && !d.chestClaimed && (
              <button className="btn btn-primary" onClick={() => setChest(s.claimChest())}>
                <span className="animate-wobble">🎁</span> Open loot chest
              </button>
            )}
            {nextPlan && !d.goalMet && <PlanLink item={nextPlan} primary label="Next in plan" />}
            <Link href="/focus" className="btn btn-ghost">
              <Timer size={18} /> Focus timer
            </Link>
          </div>
        </div>
      </div>

      {/* Today's plan: frozen at the start of the day, every item required for the streak */}
      <div id="plan" className="scroll-mt-20" />
      <SectionTitle right={<span className="text-xs text-muted">{planDone}/{planTasks.length} done · ~{(d.plan ?? []).reduce((a, p) => a + p.minutes, 0)} min</span>}>Today&apos;s plan</SectionTitle>
      <p className="-mt-1 mb-2 text-xs text-muted">Set when your day began, sized to your {goal} min. Finish every item and your minutes to keep the 🔥.</p>
      <div className="flex flex-col gap-2">
        {planTasks.map((t) =>
          t.item ? (
            <PlanLink key={t.id} item={t.item} done={t.done >= t.target} progress={t.item.kind === "review" ? `${Math.min(t.done, t.target)}/${t.target} reviewed` : undefined} />
          ) : (
            <Link key={t.id} href={t.href} className={`card flex items-center gap-3 p-3.5 ${t.done >= t.target ? "opacity-60" : ""}`}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface2 text-2xl">{t.done >= t.target ? "✅" : t.icon}</span>
              <span className="flex-1 text-sm font-semibold">{t.label}</span>
              <span className="text-xs font-bold text-muted">
                {Math.min(t.done, t.target)}/{t.target}
              </span>
            </Link>
          ),
        )}
      </div>
      {bonus.length > 0 && (
        <>
          <SectionTitle>Bonus round</SectionTitle>
          <div className="flex flex-col gap-2">
            {bonus.slice(0, 3).map((p, i) => (
              <PlanLink key={i} item={p} />
            ))}
          </div>
        </>
      )}

      {/* Projection: the deciding factor */}
      <SectionTitle>Road to Pro</SectionTitle>
      <div className="card p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted">Mastery</span>
          <span className="font-display text-2xl">{Math.round(m.fraction * 100)}%</span>
        </div>
        <div className="relative mt-2">
          <Bar value={m.fraction} className="h-3" />
          <div className="absolute top-[-4px] h-5 w-0.5 bg-accent" style={{ left: `${READY_AT * 100}%` }} title="Interview-ready" />
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>{skillLabel(m.fraction)}</span>
          <span style={{ marginLeft: `${READY_AT * 100 - 30}%` }}>Interview-ready</span>
          <span>Pro</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-surface2 p-3">
            <div className="text-xs text-muted">Interview-ready</div>
            <div className="font-display text-xl">{proj.readyDays === 0 ? "Now ✅" : fmtDuration(proj.readyDays)}</div>
            <div className="text-xs text-muted">{proj.readyDays ? fmtDate(proj.readyDate) : "Keep going"}</div>
          </div>
          <div className="rounded-2xl bg-surface2 p-3">
            <div className="text-xs text-muted">Pro level</div>
            <div className="font-display text-xl">{fmtDuration(proj.days)}</div>
            <div className="text-xs text-muted">{fmtDate(proj.proDate)}</div>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">
          About {Math.round(m.remainingHours)}h of focused practice left at {goal} min/day.
          {paceProj && pace.span >= 3 && (
            <>
              {" "}
              Your real pace is <b className="text-fg">{Math.round(pace.minutesPerDay)} min/day</b> ({Math.round(pace.consistency * 100)}% of days on goal), which puts Pro at{" "}
              <b className="text-fg">{fmtDate(paceProj.proDate)}</b>.
            </>
          )}
        </p>
        <div className="mt-4 text-xs font-bold uppercase tracking-wider text-muted">What if I trained…</div>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {WHAT_IF.map((w) => {
            const p = projection(m.remainingHours, m.fraction, w, today);
            const active = w === goal;
            return (
              <button
                key={w}
                onClick={() => s.setDailyMinutes(w)}
                className={`rounded-xl border px-2 py-2 text-center transition ${active ? "border-primary bg-primary/15" : "border-line bg-surface2 hover:border-primary/50"}`}
              >
                <div className="text-sm font-bold">{w}m</div>
                <div className="text-[10px] text-muted">{fmtDuration(p.days)}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quests */}
      <SectionTitle right={<span className="text-xs text-muted">Resets at midnight</span>}>Daily quests</SectionTitle>
      <div className="flex flex-col gap-2">
        {quests.map((q) => {
          const v = Math.min(q.target, q.metric(d, goal));
          const done = v >= q.target;
          const claimed = d.questsClaimed.includes(q.id);
          return (
            <div key={q.id} className={`card flex items-center gap-3 p-3.5 ${done && !claimed ? "glow" : ""}`}>
              <span className="text-2xl">{claimed ? "✅" : done ? "🎉" : "📜"}</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{term(q.label, theme.terms)}</div>
                <Bar value={v / q.target} className="mt-1.5" />
                <div className="mt-1 text-[11px] text-muted">
                  {v}/{q.target} · +{q.xp} {theme.terms.xp} · +{q.coins} 🪙
                </div>
              </div>
              <button className="btn btn-primary px-3 py-2 text-sm" disabled={!done || claimed} onClick={() => s.claimQuest(q.id)}>
                {claimed ? "Done" : "Claim"}
              </button>
            </div>
          );
        })}
      </div>

      <Link href="/arcade" className="card glow mt-6 flex items-center gap-4 p-4 transition active:scale-[.98]">
        <span className="animate-wobble text-4xl">🕹️</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-xl">Arcade</span>
          <span className="block text-sm text-muted">Lightning Round, Analogy Match and 11 interactive concept toys.</span>
        </span>
        <span className="text-2xl">→</span>
      </Link>

      {/* Week */}
      <SectionTitle>This week</SectionTitle>
      <Week />

      <div className="mt-6 grid grid-cols-3 gap-2">
        <Link href="/focus" className="card flex flex-col items-center gap-1 p-4 text-sm font-semibold"><Timer /> Focus</Link>
        <Link href="/shop" className="card flex flex-col items-center gap-1 p-4 text-sm font-semibold"><ShoppingBag /> Shop</Link>
        <Link href="/leaderboard" className="card flex flex-col items-center gap-1 p-4 text-sm font-semibold"><Trophy /> Ranks</Link>
      </div>

      {chest && <ChestModal reward={chest} onClose={() => setChest(null)} />}
    </div>
  );
}

function PlanLink({ item, primary, label, done, progress }: { item: ReturnType<typeof buildPlan>[number]; primary?: boolean; label?: string; done?: boolean; progress?: string }) {
  const theme = useTheme();
  let href = "/";
  let title = "";
  let sub = "";
  let icon = "📖";
  if (item.kind === "review") {
    href = "/review";
    title = `${theme.terms.review}`;
    sub = `${item.count} card${item.count === 1 ? "" : "s"} due`;
    icon = "🧠";
  } else if (item.kind === "lesson") {
    const t = getTopic(item.topicId)!;
    href = `/learn/${t.id}`;
    title = t.title;
    sub = `${theme.terms.lesson} · ${getTrack(t.trackId)?.title}`;
    icon = getTrack(t.trackId)?.icon ?? "📖";
  } else if (item.kind === "drill") {
    const t = getTopic(item.topicId)!;
    href = `/learn/${t.id}#drills`;
    title = t.drills[item.drill].task;
    sub = `Practice drill · ${t.title}`;
    icon = "⚒️";
  } else {
    const b = getBoss(item.bossId)!;
    href = `/arena/${b.id}`;
    title = `${theme.terms.boss}: ${b.title}`;
    sub = "Boss fight";
    icon = b.icon;
  }
  if (primary)
    return (
      <Link href={href} className="btn btn-primary">
        <Sparkles size={18} /> {label}
      </Link>
    );
  return (
    <Link href={href} className={`card flex items-center gap-3 p-3.5 transition hover:border-primary/60 ${done ? "opacity-60" : ""}`}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl ${done ? "bg-success/20" : "bg-surface2"}`}>{done ? "✅" : icon}</span>
      <span className="min-w-0 flex-1">
        <span className={`line-clamp-2 block text-sm font-semibold ${done ? "line-through" : ""}`}>{title}</span>
        <span className="block text-xs text-muted">
          {progress ?? sub} · {item.minutes} min
        </span>
      </span>
      {!done && <ChevronRight size={18} className="text-muted" />}
    </Link>
  );
}

function Week() {
  const days = useGame((s) => s.days);
  const goal = useGame((s) => s.dailyMinutes);
  const today = dayKey();
  const list = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const max = Math.max(goal, ...list.map((k) => (days[k]?.seconds ?? 0) / 60));
  return (
    <div className="card flex h-36 items-end justify-between gap-2 p-4">
      {list.map((k) => {
        const mins = (days[k]?.seconds ?? 0) / 60;
        const met = days[k]?.goalMet;
        return (
          <div key={k} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <div className="text-[10px] text-muted">{Math.round(mins)}</div>
            <div className="w-full max-w-8 rounded-t-lg" style={{ height: `${(mins / max) * 70}%`, minHeight: 4, background: met ? "var(--t-primary)" : "var(--t-surface2)" }} />
            <div className={`text-[11px] ${k === today ? "font-bold text-primary" : "text-muted"}`}>
              {new Date(k + "T00:00").toLocaleDateString(undefined, { weekday: "narrow" })}
              {met ? "🔥" : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ChestModal({ reward, onClose }: { reward: { coins: number; xp: number; freeze: boolean; boost: boolean }; onClose: () => void }) {
  const theme = useTheme();
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-6" onClick={onClose}>
      <div className="card animate-pop w-full max-w-sm p-6 text-center glow" onClick={(e) => e.stopPropagation()}>
        <div className="text-7xl">🎁</div>
        <h3 className="mt-3 font-display text-2xl">Loot chest opened!</h3>
        <ul className="mt-4 space-y-2 text-lg font-bold">
          <li>🪙 +{reward.coins} {theme.terms.coins}</li>
          <li>✨ +{reward.xp} {theme.terms.xp}</li>
          {reward.freeze && <li>🧊 +1 Streak Freeze</li>}
          {reward.boost && <li>⚡ +2 Double-{theme.terms.xp} charges</li>}
        </ul>
        <button className="btn btn-primary mt-6 w-full" onClick={onClose}>Nice!</button>
      </div>
    </div>
  );
}
