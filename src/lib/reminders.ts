import { buildPlan, dailyTasks, diffDays, emptyDay, levelInfo } from "./game";
import type { GameState } from "./store";

/** Final nudge before midnight, in the user's local time. */
export const LAST_CHANCE_HOUR = 22;

/** The user's local calendar day (YYYY-MM-DD) and hour in their time zone. */
export function localParts(now: Date, tz: string) {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now);
  } catch {
    parts = new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now);
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { day: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) % 24 };
}

/** Is this hour one of the user's reminder slots? */
export const isSlot = (hour: number, remindHour: number) => hour === remindHour || (remindHour < LAST_CHANCE_HOUR && hour === LAST_CHANCE_HOUR);

/** Streak that is still alive today (yesterday met, or missed days covered by freezes). */
export function liveStreak(s: Pick<GameState, "streak" | "lastGoalDay" | "freezes">, day: string) {
  if (!s.lastGoalDay || !s.streak) return 0;
  const gap = diffDays(s.lastGoalDay, day);
  if (gap <= 1) return s.streak;
  return s.freezes >= gap - 1 ? s.streak : 0;
}

/** The reminder to send right now, or null when there's nothing to nag about. */
export function reminderFor(save: GameState | undefined, day: string, hour: number, remindHour: number): { title: string; body: string } | null {
  if (!save?.onboarded) return null;
  const d = save.days?.[day];
  if (d?.goalMet) return null;
  const streak = liveStreak(save, day);
  const last = hour === LAST_CHANCE_HOUR && remindHour < LAST_CHANCE_HOUR;
  if (last && streak === 0) return null; // one nudge is enough when there's no streak to lose
  // If the app hasn't opened today, the plan isn't frozen yet: build what it would be.
  const plan =
    d?.plan ??
    buildPlan({ dailyMinutes: save.dailyMinutes, placement: save.placement ?? {}, topics: save.topics ?? {}, cards: save.cards ?? {}, bossState: save.bosses ?? {}, level: levelInfo(save.xp ?? 0).level, today: day });
  const left = dailyTasks({ day: { ...emptyDay(), ...d, plan }, dailyMinutes: save.dailyMinutes, topics: save.topics ?? {}, bosses: save.bosses ?? {} }).filter((t) => t.done < t.target);
  const names = left.map((t) => (t.id === "time" ? `${t.target - t.done} more min` : t.label));
  const todo = names.length > 3 ? `${names.slice(0, 3).join(", ")} +${names.length - 3} more` : names.join(", ");
  const hoursLeft = 24 - hour;
  const title = last
    ? `⏳ ${hoursLeft}h left to save your ${streak}-day streak!`
    : streak > 0
      ? `🔥 Your ${streak}-day streak ends at midnight`
      : "🔥 Light today's flame";
  const body = `Still to do: ${todo}.`;
  return { title, body };
}

