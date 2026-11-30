export type Question = {
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

export type Flashcard = { front: string; back: string };

export type Drill = { task: string; minutes: number };

export type Topic = {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; body: string }[];
  keyPoints: string[];
  flashcards: Flashcard[];
  quiz: Question[];
  drills: Drill[];
};

export type Track = {
  id: string;
  title: string;
  icon: string;
  description: string;
  hoursToPro: number;
  topics: Topic[];
};

export type BossStep = {
  title: string;
  hint: string;
  checklist: string[];
};

export type Boss = {
  id: string;
  title: string;
  icon: string;
  minLevel: number;
  xp: number;
  prompt: string;
  functional: string[];
  nonFunctional: string[];
  steps: BossStep[];
  reference: string[];
};

export type FontStyle = "anime" | "tech" | "fantasy" | "sans";

export type ThemeColors = {
  bg: string;
  surface: string;
  surface2: string;
  line: string;
  text: string;
  muted: string;
  primary: string;
  primaryText: string;
  accent: string;
  success: string;
  danger: string;
};

export type Theme = {
  id: string;
  name: string;
  genre: string;
  tagline: string;
  emoji: string;
  font: FontStyle;
  colors: ThemeColors;
  bgImage: string;
  bgSize?: string;
  terms: {
    xp: string;
    coins: string;
    streak: string;
    lesson: string;
    quiz: string;
    boss: string;
    map: string;
    review: string;
    mentor: string;
    player: string;
  };
  ranks: string[];
  regions: string[];
  lines: {
    greet: string[];
    correct: string[];
    wrong: string[];
    complete: string[];
    streak: string[];
  };
};

export type CustomThemeInput = {
  name: string;
  emoji: string;
  primary: string;
  accent: string;
  dark: boolean;
  font: FontStyle;
  mentor: string;
  xp: string;
  coins: string;
  player: string;
  ranks: string;
};

export type DayStats = {
  seconds: number;
  xp: number;
  lessons: number;
  correct: number;
  reviewed: number;
  drills: number;
  perfect: number;
  goalMet: boolean;
  chestClaimed: boolean;
  questsClaimed: string[];
  /** The day's plan, frozen when the day starts. Finishing it (plus the minutes) keeps the streak. */
  plan?: PlanItem[];
};

export type PlanItem =
  | { kind: "review"; minutes: number; count: number }
  | { kind: "lesson"; topicId: string; minutes: number }
  | { kind: "drill"; topicId: string; drill: number; minutes: number }
  | { kind: "boss"; bossId: string; minutes: number };

export type TopicProgress = {
  completed: boolean;
  bestScore: number;
  attempts: number;
  completedAt?: number;
  drillsDone: number[];
};

export type BossProgress = {
  completed: boolean;
  score: number;
  checked: Record<string, boolean>;
  notes: Record<number, string>;
};

export type CardState = { box: number; due: string };

export type Experience = "new" | "student" | "junior" | "mid" | "senior";
