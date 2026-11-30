"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { allCards, bosses, getBoss, getTopic } from "@/content";
import { buildCustomTheme, defaultCustom, themes } from "@/content/themes";
import { badges } from "./badges";
import {
  addDays,
  dailyTasks,
  dayKey,
  diffDays,
  emptyDay,
  levelInfo,
  MAX_FREEZES,
  missionComplete,
  nextCardState,
  questsFor,
  rankIndex,
  buildPlan,
  STREAK_MILESTONES,
  streakMultiplier,
} from "./game";
import type { BossProgress, CardState, CustomThemeInput, DayStats, Experience, Theme, TopicProgress } from "./types";
import { confetti, toast } from "./ui";

export type GameState = {
  version: 1;
  onboarded: boolean;
  name: string;
  themeId: string;
  custom: CustomThemeInput;
  dailyMinutes: number;
  experience: Experience;
  placement: Record<string, number>;
  createdDay: string;
  xp: number;
  coins: number;
  freezes: number;
  boostCharges: number;
  streak: number;
  bestStreak: number;
  lastGoalDay: string | null;
  days: Record<string, DayStats>;
  topics: Record<string, TopicProgress>;
  bosses: Record<string, BossProgress>;
  cards: Record<string, CardState>;
  badges: Record<string, number>;
  arcade: { best: Record<string, number>; day: string; runs: number };
  updatedAt: number;
};

type Actions = {
  completeOnboarding: (p: { name: string; themeId: string; dailyMinutes: number; experience: Experience; placement: Record<string, number> }) => void;
  setTheme: (id: string) => void;
  setCustom: (c: CustomThemeInput) => void;
  setDailyMinutes: (m: number) => void;
  setName: (n: string) => void;
  reconcile: () => void;
  addStudySeconds: (sec: number) => void;
  answer: (correct: boolean, combo: number) => number;
  completeLesson: (topicId: string, score: number) => void;
  completeDrill: (topicId: string, idx: number) => void;
  reviewCard: (cardId: string, knew: boolean) => void;
  toggleBossCheck: (bossId: string, key: string) => void;
  setBossNote: (bossId: string, step: number, text: string) => void;
  completeBoss: (bossId: string) => void;
  claimChest: () => { coins: number; xp: number; freeze: boolean; boost: boolean } | null;
  claimQuest: (questId: string) => void;
  buy: (item: "freeze" | "boost") => boolean;
  arcadeFinish: (game: string, score: number, xpBase: number) => { gained: number; best: boolean; rewarded: boolean };
  replaceState: (s: Partial<GameState>) => void;
  reset: () => void;
};

const initial = (): GameState => ({
  version: 1,
  onboarded: false,
  name: "",
  themeId: "shinobi",
  custom: defaultCustom,
  dailyMinutes: 30,
  experience: "new",
  placement: {},
  createdDay: "",
  xp: 0,
  coins: 0,
  freezes: 1,
  boostCharges: 0,
  streak: 0,
  bestStreak: 0,
  lastGoalDay: null,
  days: {},
  topics: {},
  bosses: {},
  cards: {},
  badges: {},
  arcade: { best: {}, day: "", runs: 0 },
  updatedAt: 0,
});

export function themeOf(s: Pick<GameState, "themeId" | "custom">): Theme {
  if (s.themeId === "custom") return buildCustomTheme(s.custom);
  return themes.find((t) => t.id === s.themeId) ?? themes[0];
}

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

let saveReady = false;
/** Load the save from this device, then allow writes. */
export async function loadSave() {
  await useGame.persist.rehydrate();
  saveReady = true;
}

export const useGame = create<GameState & Actions>()(
  persist(
    (set, get) => {
      /** A fresh day, with today's review task fixed from the cards due right now. */
      const planFor = (): DayStats["plan"] => {
        const s = get();
        return buildPlan({ dailyMinutes: s.dailyMinutes, placement: s.placement, topics: s.topics, cards: s.cards, bossState: s.bosses, level: levelInfo(s.xp).level, today: dayKey() });
      };
      const newDay = (): DayStats => ({ ...emptyDay(), plan: planFor() });
      /** Start today (freezing its plan) before anything changes progress. */
      const ensureDay = () => {
        const today = dayKey();
        const d = get().days[today];
        if (!d) set((s) => ({ days: { ...s.days, [today]: newDay() } }));
        else if (!d.plan && !d.goalMet) set((s) => ({ days: { ...s.days, [today]: { ...d, plan: planFor() } } }));
      };

      /** Patch today's stats. */
      const patchDay = (fn: (d: DayStats) => Partial<DayStats>) => {
        const today = dayKey();
        const d = get().days[today] ?? newDay();
        set((s) => ({ days: { ...s.days, [today]: { ...d, ...fn(d) } } }));
      };

      /** Award XP with streak multiplier (+ optional boost). Handles level-ups. Returns XP gained. */
      const gainXp = (base: number, useBoost = false) => {
        const s = get();
        let mult = streakMultiplier(s.streak);
        let boost = false;
        if (useBoost && s.boostCharges > 0) {
          mult *= 2;
          boost = true;
        }
        const gained = Math.round(base * mult);
        const before = levelInfo(s.xp).level;
        const after = levelInfo(s.xp + gained).level;
        set({ xp: s.xp + gained, boostCharges: boost ? s.boostCharges - 1 : s.boostCharges });
        patchDay((d) => ({ xp: d.xp + gained }));
        if (after > before) {
          const theme = themeOf(get());
          const rankUp = rankIndex(after) > rankIndex(before);
          set((st) => ({ coins: st.coins + 25 * (after - before) }));
          toast({
            icon: rankUp ? "👑" : "⬆️",
            title: rankUp ? `Rank up: ${theme.ranks[rankIndex(after)]}!` : `Level ${after}!`,
            body: `+${25 * (after - before)} ${theme.terms.coins}`,
            tone: "epic",
          });
          confetti();
        }
        return gained;
      };

      const checkBadges = () => {
        const s = get();
        const earned: string[] = [];
        for (const b of badges) if (!s.badges[b.id] && b.test(s)) earned.push(b.id);
        if (!earned.length) return;
        const now = Date.now();
        set((st) => ({
          badges: { ...st.badges, ...Object.fromEntries(earned.map((id) => [id, now])) },
          coins: st.coins + 50 * earned.length,
        }));
        for (const id of earned) {
          const b = badges.find((x) => x.id === id)!;
          toast({ icon: b.emoji, title: `Badge: ${b.name}`, body: `${b.desc} · +50 ${themeOf(get()).terms.coins}`, tone: "epic" });
        }
      };

      const touch = () => set({ updatedAt: Date.now() });

      const maybeMeetGoal = () => {
        const s = get();
        const today = dayKey();
        const d = s.days[today];
        if (!d || d.goalMet) return;
        const tasks = dailyTasks({ day: d, dailyMinutes: s.dailyMinutes, topics: s.topics, bosses: s.bosses });
        if (!missionComplete(tasks)) return;
        let streak = s.streak;
        if (s.lastGoalDay !== today) {
          streak = s.lastGoalDay === addDays(today, -1) ? s.streak + 1 : 1;
        }
        const best = Math.max(s.bestStreak, streak);
        set({ streak, bestStreak: best, lastGoalDay: today });
        patchDay(() => ({ goalMet: true }));
        const theme = themeOf(get());
        toast({ icon: "🔥", title: `Daily mission complete! ${theme.terms.streak}: ${streak}`, body: pick(theme.lines.streak) + " Your loot chest is ready.", tone: "epic" });
        confetti();
        const m = STREAK_MILESTONES[streak];
        if (m) {
          set((st) => ({ coins: st.coins + m.coins, freezes: Math.min(MAX_FREEZES, st.freezes + m.freezes) }));
          toast({ icon: "🏆", title: `${streak}-day milestone!`, body: `+${m.coins} ${theme.terms.coins}${m.freezes ? ` · +${m.freezes} 🧊 freeze` : ""}`, tone: "epic" });
        }
        checkBadges();
      };

      return {
        ...initial(),

        completeOnboarding: (p) => {
          set({ ...p, onboarded: true, createdDay: dayKey(), coins: 100 });
          ensureDay();
          touch();
        },
        setTheme: (id) => (set({ themeId: id }), touch()),
        setCustom: (c) => (set({ custom: c, themeId: "custom" }), touch()),
        setDailyMinutes: (m) => {
          set({ dailyMinutes: m });
          maybeMeetGoal();
          touch();
        },
        setName: (n) => (set({ name: n }), touch()),

        reconcile: () => {
          const s = get();
          const today = dayKey();
          if (s.onboarded) ensureDay();
          if (!s.onboarded || !s.lastGoalDay) return;
          const gap = diffDays(s.lastGoalDay, today);
          if (gap <= 1) return;
          const missed = gap - 1;
          if (s.streak > 0 && s.freezes >= missed) {
            set({ freezes: s.freezes - missed, lastGoalDay: addDays(today, -1) });
            toast({ icon: "🧊", title: `Streak saved!`, body: `Used ${missed} freeze${missed > 1 ? "s" : ""} for missed day${missed > 1 ? "s" : ""}.`, tone: "info" });
          } else if (s.streak > 0) {
            toast({ icon: "💔", title: `Streak lost (${s.streak} days)`, body: "Start a new one today. Freezes protect streaks; buy them in the shop.", tone: "info" });
            set({ streak: 0 });
          }
          touch();
        },

        addStudySeconds: (sec) => {
          ensureDay();
          if (sec <= 0) return;
          patchDay((d) => ({ seconds: d.seconds + sec }));
          maybeMeetGoal();
          touch();
        },

        answer: (correct, combo) => {
          ensureDay();
          if (!correct) return 0;
          patchDay((d) => ({ correct: d.correct + 1 }));
          const gained = gainXp(10 + Math.min(combo - 1, 5) * 2);
          maybeMeetGoal();
          touch();
          return gained;
        },

        completeLesson: (topicId, score) => {
          ensureDay();
          const topic = getTopic(topicId);
          if (!topic) return;
          const s = get();
          const prev = s.topics[topicId];
          const first = !prev?.completed;
          const passed = score >= 0.75;
          const perfect = score >= 1;
          const theme = themeOf(s);
          const next: TopicProgress = {
            completed: prev?.completed || passed,
            bestScore: Math.max(prev?.bestScore ?? 0, score),
            attempts: (prev?.attempts ?? 0) + 1,
            completedAt: prev?.completedAt ?? (passed ? Date.now() : undefined),
            drillsDone: prev?.drillsDone ?? [],
          };
          set((st) => ({ topics: { ...st.topics, [topicId]: next } }));
          if (perfect) patchDay((d) => ({ perfect: d.perfect + 1 }));
          if (passed && first) {
            const cards = { ...get().cards };
            topic.flashcards.forEach((_, i) => {
              const id = `${topicId}#${i}`;
              if (!cards[id]) cards[id] = { box: 1, due: addDays(dayKey(), 1) };
            });
            set((st) => ({ cards, coins: st.coins + 20 }));
            patchDay((d) => ({ lessons: d.lessons + 1 }));
            const xp = gainXp(50 + (perfect ? 25 : 0), true);
            toast({ icon: theme.emoji, title: `${theme.terms.lesson} mastered!`, body: `+${xp} ${theme.terms.xp} · +20 ${theme.terms.coins} · ${pick(theme.lines.complete)}`, tone: "good" });
            confetti();
          } else if (passed) {
            const xp = gainXp(perfect ? 20 : 10);
            toast({ icon: "🔁", title: "Replay complete", body: `+${xp} ${theme.terms.xp}`, tone: "good" });
          } else {
            toast({ icon: "📖", title: `Need 75% to pass`, body: `You scored ${Math.round(score * 100)}%. Review and retry.`, tone: "info" });
          }
          maybeMeetGoal();
          checkBadges();
          touch();
        },

        completeDrill: (topicId, idx) => {
          ensureDay();
          const s = get();
          const prev = s.topics[topicId];
          if (!prev || prev.drillsDone.includes(idx)) return;
          const drill = getTopic(topicId)?.drills[idx];
          if (!drill) return;
          set((st) => ({ topics: { ...st.topics, [topicId]: { ...prev, drillsDone: [...prev.drillsDone, idx] } }, coins: st.coins + 15 }));
          patchDay((d) => ({ drills: d.drills + 1 }));
          const xp = gainXp(15 + Math.round(drill.minutes / 2));
          const theme = themeOf(get());
          toast({ icon: "⚒️", title: "Drill complete", body: `+${xp} ${theme.terms.xp} · +${drill.minutes} min logged`, tone: "good" });
          get().addStudySeconds(drill.minutes * 60);
          checkBadges();
        },

        reviewCard: (cardId, knew) => {
          ensureDay();
          const today = dayKey();
          set((s) => ({ cards: { ...s.cards, [cardId]: nextCardState(s.cards[cardId], knew, today) } }));
          patchDay((d) => ({ reviewed: d.reviewed + 1 }));
          gainXp(knew ? 4 : 2);
          maybeMeetGoal();
          checkBadges();
          touch();
        },

        toggleBossCheck: (bossId, key) => {
          set((s) => {
            const b = s.bosses[bossId] ?? { completed: false, score: 0, checked: {}, notes: {} };
            return { bosses: { ...s.bosses, [bossId]: { ...b, checked: { ...b.checked, [key]: !b.checked[key] } } } };
          });
          touch();
        },

        setBossNote: (bossId, step, text) => {
          set((s) => {
            const b = s.bosses[bossId] ?? { completed: false, score: 0, checked: {}, notes: {} };
            return { bosses: { ...s.bosses, [bossId]: { ...b, notes: { ...b.notes, [step]: text } } } };
          });
          touch();
        },

        completeBoss: (bossId) => {
          ensureDay();
          const boss = getBoss(bossId);
          if (!boss) return;
          const s = get();
          const b = s.bosses[bossId] ?? { completed: false, score: 0, checked: {}, notes: {} };
          const total = boss.steps.reduce((a, st) => a + st.checklist.length, 0);
          const done = Object.values(b.checked).filter(Boolean).length;
          const score = done / total;
          const first = !b.completed;
          set((st) => ({ bosses: { ...st.bosses, [bossId]: { ...b, completed: true, score: Math.max(b.score, score) } } }));
          const theme = themeOf(get());
          if (first) {
            const xp = gainXp(Math.round(boss.xp * (0.5 + 0.5 * score)), true);
            set((st) => ({ coins: st.coins + 100 }));
            toast({ icon: "🐉", title: `${theme.terms.boss} cleared!`, body: `+${xp} ${theme.terms.xp} · +100 ${theme.terms.coins} · score ${Math.round(score * 100)}%`, tone: "epic" });
            confetti();
          } else {
            toast({ icon: "🔁", title: "Rematch logged", body: `Score ${Math.round(score * 100)}%`, tone: "good" });
          }
          maybeMeetGoal();
          checkBadges();
          touch();
        },

        claimChest: () => {
          const s = get();
          const today = dayKey();
          const d = s.days[today];
          if (!d?.goalMet || d.chestClaimed) return null;
          const coins = 40 + Math.floor(Math.random() * 81);
          const freeze = Math.random() < 0.25 && s.freezes < MAX_FREEZES;
          const boost = !freeze && Math.random() < 0.3;
          patchDay(() => ({ chestClaimed: true }));
          set((st) => ({
            coins: st.coins + coins,
            freezes: st.freezes + (freeze ? 1 : 0),
            boostCharges: st.boostCharges + (boost ? 2 : 0),
          }));
          const xp = gainXp(30 + Math.floor(Math.random() * 71));
          confetti();
          checkBadges();
          touch();
          return { coins, xp, freeze, boost };
        },

        claimQuest: (questId) => {
          const s = get();
          const today = dayKey();
          const d = s.days[today] ?? emptyDay();
          if (d.questsClaimed.includes(questId)) return;
          const q = questsFor(today).find((x) => x.id === questId);
          if (!q || q.metric(d, s.dailyMinutes) < q.target) return;
          patchDay((dd) => ({ questsClaimed: [...dd.questsClaimed, questId] }));
          set((st) => ({ coins: st.coins + q.coins }));
          const xp = gainXp(q.xp);
          const theme = themeOf(get());
          toast({ icon: "📜", title: "Quest complete!", body: `+${xp} ${theme.terms.xp} · +${q.coins} ${theme.terms.coins}`, tone: "good" });
          const claimedAll = questsFor(today).every((x) => [...d.questsClaimed, questId].includes(x.id));
          if (claimedAll) {
            set((st) => ({ coins: st.coins + 75 }));
            toast({ icon: "🌈", title: "All quests cleared!", body: `Bonus +75 ${theme.terms.coins}`, tone: "epic" });
            confetti();
          }
          checkBadges();
          touch();
        },

        buy: (item) => {
          const s = get();
          const cost = item === "freeze" ? 150 : 200;
          if (s.coins < cost) return false;
          if (item === "freeze" && s.freezes >= MAX_FREEZES) return false;
          set({
            coins: s.coins - cost,
            freezes: s.freezes + (item === "freeze" ? 1 : 0),
            boostCharges: s.boostCharges + (item === "boost" ? 3 : 0),
          });
          touch();
          return true;
        },

        arcadeFinish: (game, score, xpBase) => {
          const s = get();
          const today = dayKey();
          const a = s.arcade ?? { best: {}, day: "", runs: 0 };
          const runs = a.day === today ? a.runs : 0;
          const best = score > (a.best[game] ?? 0);
          // XP from the arcade is capped at 5 rewarded runs a day so it can't replace real lessons.
          const rewarded = runs < 5 && xpBase > 0;
          const gained = rewarded ? gainXp(xpBase) : 0;
          set({ arcade: { best: best ? { ...a.best, [game]: score } : a.best, day: today, runs: runs + 1 } });
          if (best && a.best[game]) toast({ icon: "🏆", title: "New high score!", body: `${score} beats your old best of ${a.best[game]}.` });
          touch();
          return { gained, best, rewarded };
        },

        replaceState: (incoming) => set({ ...initial(), ...incoming }),
        reset: () => set({ ...initial(), updatedAt: Date.now() }),
      };
    },
    {
      name: "grindquest-save",
      version: 1,
      // Never write before the saved game has been loaded, or an early tick could overwrite the save.
      storage: createJSONStorage(() => ({
        getItem: (k) => localStorage.getItem(k),
        setItem: (k, v) => {
          if (saveReady) localStorage.setItem(k, v);
        },
        removeItem: (k) => localStorage.removeItem(k),
      })),
      skipHydration: true,
      partialize: (s) => {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(s)) if (typeof v !== "function") out[k] = v;
        return out as GameState;
      },
    },
  ),
);

export function snapshot(): GameState {
  const s = useGame.getState();
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) if (typeof v !== "function") out[k] = v;
  return out as GameState;
}

export const totalCards = allCards.length;
export const totalBosses = bosses.length;
