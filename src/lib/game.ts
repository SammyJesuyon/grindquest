import { allTopics, bosses, BOSS_HOURS, TOTAL_HOURS, tracks, allCards } from "@/content";
import type { BossProgress, CardState, DayStats, PlanItem, TopicProgress } from "./types";
import { getBoss, getTopic } from "@/content";
export type { PlanItem };

/* ---------- dates (local time) ---------- */

export const dayKey = (d: Date = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const parseDay = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (k: string, n: number) => {
  const d = parseDay(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

export const diffDays = (a: string, b: string) =>
  Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);

export const emptyDay = (): DayStats => ({
  seconds: 0,
  xp: 0,
  lessons: 0,
  correct: 0,
  reviewed: 0,
  drills: 0,
  perfect: 0,
  goalMet: false,
  chestClaimed: false,
  questsClaimed: [],
});

/* ---------- levels & ranks ---------- */

/** Total XP required to reach `level` (level 1 = 0 XP). */
export const xpForLevel = (level: number) => 100 * (level - 1) + 20 * (level - 1) * (level - 2);

export function levelInfo(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const floor = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, into: xp - floor, needed: next - floor, progress: (xp - floor) / (next - floor) };
}

export const rankIndex = (level: number) => Math.min(9, Math.floor((level - 1) / 3));

/* ---------- streak rewards ---------- */

export function streakMultiplier(streak: number) {
  if (streak >= 30) return 2;
  if (streak >= 14) return 1.5;
  if (streak >= 7) return 1.25;
  if (streak >= 3) return 1.1;
  return 1;
}

export const nextMultiplierAt = (streak: number) =>
  [3, 7, 14, 30].find((n) => n > streak) ?? null;

export const STREAK_MILESTONES: Record<number, { coins: number; freezes: number }> = {
  3: { coins: 50, freezes: 0 },
  7: { coins: 120, freezes: 1 },
  14: { coins: 200, freezes: 1 },
  30: { coins: 500, freezes: 2 },
  60: { coins: 800, freezes: 2 },
  100: { coins: 1500, freezes: 3 },
  365: { coins: 5000, freezes: 5 },
};

export const MAX_FREEZES = 5;

/* ---------- mastery & projection: the "deciding factor" ---------- */

export type SkillLabel = "Rookie" | "Junior" | "Mid-level" | "Senior" | "Staff" | "Pro";

export function trackFraction(trackId: string, placement: Record<string, number>, topics: Record<string, TopicProgress>) {
  const t = tracks.find((x) => x.id === trackId)!;
  const credit = 0.5 * (placement[trackId] ?? 0);
  const done = t.topics.filter((tp) => topics[tp.id]?.completed).length / t.topics.length;
  return credit + (1 - credit) * done;
}

export function mastery(placement: Record<string, number>, topics: Record<string, TopicProgress>, bossState: Record<string, BossProgress>) {
  const bossFrac = bosses.filter((b) => bossState[b.id]?.completed).length / bosses.length;
  let remaining = BOSS_HOURS * (1 - bossFrac);
  const perTrack = tracks.map((t) => {
    const f = trackFraction(t.id, placement, topics);
    remaining += t.hoursToPro * (1 - f);
    return { id: t.id, fraction: f };
  });
  const fraction = 1 - remaining / TOTAL_HOURS;
  return { fraction, remainingHours: remaining, perTrack, bossFrac };
}

export function skillLabel(fraction: number): SkillLabel {
  if (fraction >= 0.999) return "Pro";
  if (fraction >= 0.8) return "Staff";
  if (fraction >= 0.55) return "Senior";
  if (fraction >= 0.3) return "Mid-level";
  if (fraction >= 0.1) return "Junior";
  return "Rookie";
}

/** Interview-ready milestone = 65% mastery. */
export const READY_AT = 0.65;

export function projection(remainingHours: number, fraction: number, minutesPerDay: number, today: string) {
  const days = Math.ceil((remainingHours * 60) / Math.max(5, minutesPerDay));
  const readyHours = Math.max(0, remainingHours - TOTAL_HOURS * (1 - READY_AT));
  const readyDays = fraction >= READY_AT ? 0 : Math.ceil((readyHours * 60) / Math.max(5, minutesPerDay));
  return { days, readyDays, proDate: addDays(today, days), readyDate: addDays(today, readyDays) };
}

/** Average real minutes per day across the last `window` days since the account started. */
export function actualPace(days: Record<string, DayStats>, today: string, createdDay: string, window = 14) {
  const span = Math.max(1, Math.min(window, diffDays(createdDay, today) + 1));
  let sec = 0;
  let goalDays = 0;
  for (let i = 0; i < span; i++) {
    const d = days[addDays(today, -i)];
    if (d) {
      sec += d.seconds;
      if (d.goalMet) goalDays++;
    }
  }
  return { minutesPerDay: sec / 60 / span, consistency: goalDays / span, span };
}

export function placementLabel(placement: Record<string, number>, experience: string) {
  const vals = Object.values(placement);
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  const expBoost = { new: 0, student: 0.05, junior: 0.1, mid: 0.15, senior: 0.2 }[experience] ?? 0;
  const s = Math.min(1, avg * 0.85 + expBoost);
  if (s >= 0.8) return "Senior";
  if (s >= 0.6) return "Mid-level";
  if (s >= 0.35) return "Junior";
  return "Rookie";
}

/* ---------- unlocking & daily plan ---------- */

export function topicUnlocked(topicId: string, topics: Record<string, TopicProgress>, placement: Record<string, number>) {
  const t = allTopics.find((x) => x.id === topicId);
  if (!t) return false;
  if (t.index === 0) return true;
  if ((placement[t.trackId] ?? 0) >= 0.5) return true;
  const track = tracks.find((x) => x.id === t.trackId)!;
  return !!topics[track.topics[t.index - 1].id]?.completed;
}


export function dueCards(cards: Record<string, CardState>, today: string) {
  return allCards.filter((c) => cards[c.id] && cards[c.id].due <= today);
}

export function buildPlan(opts: {
  dailyMinutes: number;
  placement: Record<string, number>;
  topics: Record<string, TopicProgress>;
  cards: Record<string, CardState>;
  bossState: Record<string, BossProgress>;
  level: number;
  today: string;
}): PlanItem[] {
  const { dailyMinutes, placement, topics, cards, bossState, level, today } = opts;
  const plan: PlanItem[] = [];
  let budget = dailyMinutes;

  const due = dueCards(cards, today).length;
  if (due > 0) {
    const m = Math.min(10, Math.max(2, Math.ceil(due * 0.5)));
    plan.push({ kind: "review", minutes: m, count: due });
    budget -= m;
  }

  // Unfinished drills from completed lessons come first: practice is what makes you pro.
  const pendingDrills: PlanItem[] = [];
  for (const t of allTopics) {
    const p = topics[t.id];
    if (!p?.completed) continue;
    t.drills.forEach((d, i) => {
      if (!p.drillsDone.includes(i)) pendingDrills.push({ kind: "drill", topicId: t.id, drill: i, minutes: d.minutes });
    });
  }

  // Weakest tracks first so the fastest path to "pro" closes the biggest gaps.
  const order = [...tracks].sort((a, b) => {
    const fa = trackFraction(a.id, placement, topics);
    const fb = trackFraction(b.id, placement, topics);
    return fa - fb || tracks.indexOf(a) - tracks.indexOf(b);
  });
  const lessons: PlanItem[] = [];
  for (const tr of order) {
    const next = tr.topics.find((tp) => !topics[tp.id]?.completed && topicUnlocked(tp.id, topics, placement));
    if (next) lessons.push({ kind: "lesson", topicId: next.id, minutes: next.minutes });
  }

  const boss = bosses.find((b) => level >= b.minLevel && !bossState[b.id]?.completed);

  // Mix: lesson → drill → lesson → boss … until the budget is used.
  let li = 0;
  let di = 0;
  let guard = 0;
  while (budget > 0 && guard++ < 12) {
    const lesson = lessons[li];
    if (lesson && budget >= lesson.minutes * 0.6) {
      plan.push(lesson);
      budget -= lesson.minutes;
      li++;
    }
    const drill = pendingDrills[di];
    if (budget > 0 && drill && budget >= Math.min(drill.minutes, 15)) {
      plan.push(drill);
      budget -= drill.minutes;
      di++;
    }
    if (boss && budget >= 30 && !plan.some((p) => p.kind === "boss")) {
      plan.push({ kind: "boss", bossId: boss.id, minutes: 45 });
      budget -= 45;
    }
    if (!lessons[li] && !pendingDrills[di]) break;
  }
  if (plan.length === 0 && lessons[0]) plan.push(lessons[0]);
  return plan;
}

/* ---------- spaced repetition (Leitner) ---------- */

export const BOX_INTERVALS = [0, 1, 2, 4, 7, 15, 30];

export function nextCardState(prev: CardState | undefined, knew: boolean, today: string): CardState {
  const box = knew ? Math.min(6, (prev?.box ?? 1) + 1) : 1;
  return { box, due: addDays(today, knew ? BOX_INTERVALS[box] : 1) };
}

/* ---------- quests ---------- */

export type Quest = {
  id: string;
  label: string;
  target: number;
  metric: (d: DayStats, goalMinutes: number) => number;
  xp: number;
  coins: number;
};

export const QUEST_POOL: Quest[] = [
  { id: "lesson1", label: "Complete 1 {lesson}", target: 1, metric: (d) => d.lessons, xp: 40, coins: 25 },
  { id: "lesson2", label: "Complete 2 {lesson}s", target: 2, metric: (d) => d.lessons, xp: 80, coins: 45 },
  { id: "correct10", label: "Land 10 correct answers", target: 10, metric: (d) => d.correct, xp: 50, coins: 30 },
  { id: "review10", label: "Review 10 flashcards", target: 10, metric: (d) => d.reviewed, xp: 40, coins: 25 },
  { id: "perfect", label: "Ace a {quiz} with 100%", target: 1, metric: (d) => d.perfect, xp: 60, coins: 35 },
  { id: "drill1", label: "Finish 1 practice drill", target: 1, metric: (d) => d.drills, xp: 50, coins: 30 },
  { id: "focus20", label: "Train for 20 minutes", target: 20, metric: (d) => Math.floor(d.seconds / 60), xp: 40, coins: 25 },
];

export const GOAL_QUEST: Quest = {
  id: "goal",
  label: "Complete today's mission",
  target: 1,
  metric: (d) => (d.goalMet ? 1 : 0),
  xp: 60,
  coins: 40,
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

export function questsFor(day: string): Quest[] {
  const pool = [...QUEST_POOL];
  const picked: Quest[] = [GOAL_QUEST];
  let h = hash(day);
  while (picked.length < 3) {
    const i = h % pool.length;
    const q = pool.splice(i, 1)[0];
    if (!(q.id === "lesson2" && picked.some((p) => p.id === "lesson1"))) picked.push(q);
    h = hash(String(h));
  }
  return picked;
}

/** Deterministic shuffle for quiz options, so the answer isn't always in the same slot. */
export function shuffledOrder(n: number, seed: string) {
  const idx = Array.from({ length: n }, (_, i) => i);
  let h = hash(seed);
  for (let i = n - 1; i > 0; i--) {
    h = hash(String(h) + i);
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

export const fmtDate = (k: string) =>
  parseDay(k).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function fmtDuration(days: number) {
  if (days <= 0) return "now";
  if (days < 14) return `${days} day${days === 1 ? "" : "s"}`;
  if (days < 60) return `${Math.round(days / 7)} weeks`;
  const months = days / 30.4;
  if (months < 24) return `${Math.round(months)} months`;
  return `${(months / 12).toFixed(1)} years`;
}

/* ───────────── Daily mission (what keeps the streak alive) ───────────── */
export type DailyTask = { id: string; label: string; icon: string; done: number; target: number; href: string; item?: PlanItem };

/** Review items ask for at most this many cards, even when more are due. */
export const REVIEW_TASK_CAP = 10;

export function planLabel(item: PlanItem): string {
  if (item.kind === "review") return `Review ${Math.min(item.count, REVIEW_TASK_CAP)} card${Math.min(item.count, REVIEW_TASK_CAP) === 1 ? "" : "s"}`;
  if (item.kind === "lesson") return `Lesson: ${getTopic(item.topicId)?.title ?? item.topicId}`;
  if (item.kind === "drill") return `Drill: ${getTopic(item.topicId)?.title ?? item.topicId}`;
  return `Boss: ${getBoss(item.bossId)?.title ?? item.bossId}`;
}

const PLAN_ICON = { review: "🧠", lesson: "📘", drill: "⚒️", boss: "🐉" } as const;

function planHref(item: PlanItem) {
  if (item.kind === "review") return "/review";
  if (item.kind === "lesson") return `/learn/${item.topicId}`;
  if (item.kind === "drill") return `/learn/${item.topicId}#drills`;
  return `/arena/${item.bossId}`;
}

/** Progress on one planned item. */
export function planProgress(item: PlanItem, day: DayStats, topics: Record<string, TopicProgress>, bossState: Record<string, BossProgress>) {
  if (item.kind === "review") return { done: day.reviewed, target: Math.min(item.count, REVIEW_TASK_CAP) };
  if (item.kind === "lesson") return { done: topics[item.topicId]?.completed ? 1 : 0, target: 1 };
  if (item.kind === "drill") return { done: topics[item.topicId]?.drillsDone.includes(item.drill) ? 1 : 0, target: 1 };
  return { done: bossState[item.bossId]?.completed ? 1 : 0, target: 1 };
}

/**
 * Today's mission: the study minutes AND every item the plan set for today.
 * The plan is frozen when the day starts, so the target can't move mid-day.
 */
export function dailyTasks(opts: { day: DayStats; dailyMinutes: number; topics: Record<string, TopicProgress>; bosses: Record<string, BossProgress> }): DailyTask[] {
  const { day, dailyMinutes, topics, bosses: bossState } = opts;
  const tasks: DailyTask[] = [
    { id: "time", label: `Train for ${dailyMinutes} min`, icon: "⏱️", done: Math.floor(day.seconds / 60), target: dailyMinutes, href: "/focus" },
  ];
  const plan = day.plan ?? [];
  plan.forEach((item, i) => {
    tasks.push({ id: `plan-${i}`, label: planLabel(item), icon: PLAN_ICON[item.kind], href: planHref(item), item, ...planProgress(item, day, topics, bossState) });
  });
  // Nothing left to learn: keep sharp with answers instead.
  if (plan.length === 0) tasks.push({ id: "correct", label: "Land 10 correct answers", icon: "🎯", done: day.correct, target: 10, href: "/review" });
  return tasks;
}

export const missionComplete = (tasks: DailyTask[]) => tasks.every((t) => t.done >= t.target);
