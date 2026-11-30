import { describe, expect, it, beforeEach, vi, afterEach } from "vitest";
import { allTopics, bosses, placementQuestions, tracks, TOTAL_HOURS } from "@/content";
import { themes, buildCustomTheme, defaultCustom } from "@/content/themes";
import {
  addDays,
  buildPlan,
  dayKey,
  dueCards,
  diffDays,
  levelInfo,
  mastery,
  nextCardState,
  projection,
  questsFor,
  shuffledOrder,
  skillLabel,
  streakMultiplier,
  xpForLevel,
} from "@/lib/game";
import { useGame } from "@/lib/store";

describe("content integrity", () => {
  it("every quiz answer index is valid and every topic has drills and cards", () => {
    for (const t of allTopics) {
      expect(t.quiz.length).toBeGreaterThanOrEqual(4);
      expect(t.flashcards.length).toBeGreaterThan(0);
      expect(t.drills.length).toBeGreaterThan(0);
      for (const q of t.quiz) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
      }
    }
  });
  it("ids are unique", () => {
    const ids = allTopics.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(bosses.map((b) => b.id)).size).toBe(bosses.length);
  });
  it("placement has two questions per track", () => {
    expect(placementQuestions.length).toBe(tracks.length * 2);
  });
  it("every theme has 10 ranks and a region per track", () => {
    for (const t of [...themes, buildCustomTheme(defaultCustom)]) {
      expect(t.ranks.length).toBe(10);
      expect(t.regions.length).toBeGreaterThanOrEqual(tracks.length);
    }
  });
});

describe("levels & multipliers", () => {
  it("levels grow monotonically", () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(xpForLevel(2)).level).toBe(2);
    expect(levelInfo(xpForLevel(10) - 1).level).toBe(9);
  });
  it("streak multiplier tiers", () => {
    expect(streakMultiplier(0)).toBe(1);
    expect(streakMultiplier(3)).toBe(1.1);
    expect(streakMultiplier(7)).toBe(1.25);
    expect(streakMultiplier(14)).toBe(1.5);
    expect(streakMultiplier(45)).toBe(2);
  });
});

describe("projection (the deciding factor)", () => {
  it("more minutes per day means an earlier pro date", () => {
    const m = mastery({}, {}, {});
    expect(m.remainingHours).toBeCloseTo(TOTAL_HOURS);
    const slow = projection(m.remainingHours, m.fraction, 15, "2026-01-01");
    const fast = projection(m.remainingHours, m.fraction, 120, "2026-01-01");
    expect(fast.days).toBeLessThan(slow.days);
    expect(fast.readyDays).toBeLessThan(fast.days);
  });
  it("placement reduces remaining hours", () => {
    const none = mastery({}, {}, {});
    const strong = mastery(Object.fromEntries(tracks.map((t) => [t.id, 1])), {}, {});
    expect(strong.remainingHours).toBeLessThan(none.remainingHours);
    expect(skillLabel(1)).toBe("Pro");
    expect(skillLabel(0)).toBe("Rookie");
  });
});

describe("quests, plan, spaced repetition", () => {
  it("quests are deterministic per day, unique, and always include the goal", () => {
    const a = questsFor("2026-03-04");
    expect(a.map((q) => q.id)).toEqual(questsFor("2026-03-04").map((q) => q.id));
    expect(a[0].id).toBe("goal");
    expect(new Set(a.map((q) => q.id)).size).toBe(3);
  });
  it("shuffledOrder is a permutation", () => {
    expect([...shuffledOrder(4, "x")].sort()).toEqual([0, 1, 2, 3]);
  });
  it("a fresh plan starts with a lesson", () => {
    const plan = buildPlan({ dailyMinutes: 30, placement: {}, topics: {}, cards: {}, bossState: {}, level: 1, today: "2026-01-01" });
    expect(plan[0].kind).toBe("lesson");
  });
  it("leitner boxes", () => {
    const s1 = nextCardState(undefined, true, "2026-01-01");
    expect(s1.box).toBe(2);
    expect(diffDays("2026-01-01", s1.due)).toBe(2);
    expect(nextCardState(s1, false, "2026-01-05")).toEqual({ box: 1, due: "2026-01-06" });
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("store: streaks, freezes, rewards", () => {
  const at = (iso: string) => vi.setSystemTime(new Date(iso));
  beforeEach(() => {
    vi.useFakeTimers();
    at("2026-05-01T10:00:00");
    useGame.getState().reset();
    useGame.getState().completeOnboarding({ name: "T", themeId: "zen", dailyMinutes: 15, experience: "new", placement: {} });
  });
  afterEach(() => vi.useRealTimers());

  // A full day's mission: every item in today's frozen plan, plus the minutes.
  const finishPlan = () => {
    const g = useGame.getState;
    for (const item of g().days[dayKey()]?.plan ?? []) {
      if (item.kind === "lesson") g().completeLesson(item.topicId, 1);
      if (item.kind === "drill") g().completeDrill(item.topicId, item.drill);
      if (item.kind === "boss") g().completeBoss(item.bossId);
      if (item.kind === "review") for (const c of dueCards(g().cards, dayKey())) g().reviewCard(c.id, true);
    }
  };
  const train = (min: number) => {
    useGame.getState().reconcile();
    finishPlan();
    useGame.getState().addStudySeconds(min * 60);
  };

  it("stalling the clock without finishing the plan does not earn a streak", () => {
    useGame.getState().reconcile();
    const plan = useGame.getState().days[dayKey()].plan!;
    expect(plan.length).toBeGreaterThan(0);
    useGame.getState().addStudySeconds(60 * 60);
    expect(useGame.getState().streak).toBe(0);
    finishPlan();
    expect(useGame.getState().streak).toBe(1);
  });

  it("the plan is frozen: finishing a lesson doesn't add new work to today", () => {
    useGame.getState().reconcile();
    const before = JSON.stringify(useGame.getState().days[dayKey()].plan);
    finishPlan();
    expect(JSON.stringify(useGame.getState().days[dayKey()].plan)).toBe(before);
  });

  it("hitting the goal on consecutive days builds a streak", () => {
    train(15);
    expect(useGame.getState().streak).toBe(1);
    at("2026-05-02T09:00:00");
    useGame.getState().reconcile();
    train(15);
    expect(useGame.getState().streak).toBe(2);
    train(30); // extra training the same day doesn't double count
    expect(useGame.getState().streak).toBe(2);
  });

  it("a missed day consumes a freeze instead of breaking the streak", () => {
    train(15);
    expect(useGame.getState().freezes).toBe(1);
    at("2026-05-03T09:00:00"); // missed May 2
    useGame.getState().reconcile();
    expect(useGame.getState().freezes).toBe(0);
    train(15);
    expect(useGame.getState().streak).toBe(2);
  });

  it("without freezes, a missed day resets the streak", () => {
    useGame.setState({ freezes: 0 });
    train(15);
    at("2026-05-04T09:00:00");
    useGame.getState().reconcile();
    expect(useGame.getState().streak).toBe(0);
    train(15);
    expect(useGame.getState().streak).toBe(1);
  });

  it("lessons need 75% to pass and award XP once", () => {
    const id = allTopics[0].id;
    useGame.getState().completeLesson(id, 0.5);
    expect(useGame.getState().topics[id].completed).toBe(false);
    useGame.getState().completeLesson(id, 1);
    const xp1 = useGame.getState().xp;
    expect(useGame.getState().topics[id].completed).toBe(true);
    expect(Object.keys(useGame.getState().cards).length).toBe(allTopics[0].flashcards.length);
    useGame.getState().completeLesson(id, 1);
    expect(useGame.getState().xp - xp1).toBeLessThan(50); // replays give small XP only
  });

  it("chest only opens once per day after the goal", () => {
    expect(useGame.getState().claimChest()).toBeNull();
    train(15);
    expect(useGame.getState().claimChest()).not.toBeNull();
    expect(useGame.getState().claimChest()).toBeNull();
  });

  it("shop respects balance", () => {
    useGame.setState({ coins: 100 });
    expect(useGame.getState().buy("freeze")).toBe(false);
    useGame.setState({ coins: 500 });
    expect(useGame.getState().buy("freeze")).toBe(true);
    expect(useGame.getState().freezes).toBe(2);
  });
});

import { dailyTasks, missionComplete, emptyDay as freshDay } from "@/lib/game";
describe("daily mission", () => {
  const plan = [
    { kind: "lesson" as const, topicId: "big-o", minutes: 12 },
    { kind: "drill" as const, topicId: "latency", drill: 0, minutes: 10 },
    { kind: "review" as const, count: 25, minutes: 10 },
  ];
  it("time alone does not complete the mission", () => {
    const day = { ...freshDay(), seconds: 30 * 60, plan };
    expect(missionComplete(dailyTasks({ day, dailyMinutes: 30, topics: {}, bosses: {} }))).toBe(false);
  });
  it("needs the minutes plus every planned item (reviews capped at 10)", () => {
    const topics = { "big-o": { completed: true, bestScore: 1, attempts: 1, drillsDone: [] }, latency: { completed: true, bestScore: 1, attempts: 1, drillsDone: [0] } };
    const day = { ...freshDay(), seconds: 30 * 60, plan, reviewed: 9 };
    expect(missionComplete(dailyTasks({ day, dailyMinutes: 30, topics, bosses: {} }))).toBe(false);
    expect(missionComplete(dailyTasks({ day: { ...day, reviewed: 10 }, dailyMinutes: 30, topics, bosses: {} }))).toBe(true);
    expect(missionComplete(dailyTasks({ day: { ...day, reviewed: 10, seconds: 0 }, dailyMinutes: 30, topics, bosses: {} }))).toBe(false);
  });
  it("an empty plan (curriculum finished) asks for correct answers", () => {
    expect(dailyTasks({ day: freshDay(), dailyMinutes: 30, topics: {}, bosses: {} })[1].id).toBe("correct");
  });
});

import { isSlot, localParts, reminderFor, liveStreak } from "@/lib/reminders";
describe("streak reminders", () => {
  const base = () => {
    useGame.getState().reset();
    useGame.getState().completeOnboarding({ name: "T", themeId: "zen", dailyMinutes: 30, experience: "new", placement: {} });
    return { ...useGame.getState() };
  };
  it("local time follows the user's time zone", () => {
    const p = localParts(new Date("2026-06-01T23:30:00Z"), "Africa/Lagos");
    expect(p).toEqual({ day: "2026-06-02", hour: 0 });
    expect(localParts(new Date("2026-06-01T23:30:00Z"), "Not/AZone").day).toBe("2026-06-01");
  });
  it("slots are the chosen hour plus a 10pm last call", () => {
    expect(isSlot(20, 20)).toBe(true);
    expect(isSlot(22, 20)).toBe(true);
    expect(isSlot(21, 20)).toBe(false);
  });
  it("no reminder once the mission is done", () => {
    const s = base();
    s.days = { "2026-06-02": { ...s.days["2026-06-02"], goalMet: true } as never };
    expect(reminderFor(s, "2026-06-02", 20, 20)).toBeNull();
  });
  it("lists what's left and warns about the streak", () => {
    const s = { ...base(), streak: 4, lastGoalDay: "2026-06-01" };
    const r = reminderFor(s, "2026-06-02", 20, 20)!;
    expect(r.title).toContain("4-day streak");
    expect(r.body).toContain("30 more min");
    expect(r.body).toContain("Lesson:");
    expect(reminderFor(s, "2026-06-02", 22, 20)!.title).toContain("2h left");
  });
  it("broken streaks aren't advertised; no last call without a streak", () => {
    const s = { ...base(), streak: 4, lastGoalDay: "2026-05-20", freezes: 0 };
    expect(liveStreak(s, "2026-06-02")).toBe(0);
    expect(reminderFor(s, "2026-06-02", 22, 20)).toBeNull();
    expect(reminderFor(s, "2026-06-02", 20, 20)!.title).toContain("Light");
  });
});
