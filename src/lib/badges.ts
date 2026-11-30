import { bosses, tracks } from "@/content";
import type { GameState } from "./store";
import { levelInfo } from "./game";

export type Badge = { id: string; emoji: string; name: string; desc: string; test: (s: GameState) => boolean };

const completedCount = (s: GameState) => Object.values(s.topics).filter((t) => t.completed).length;
const totalReviewed = (s: GameState) => Object.values(s.days).reduce((a, d) => a + d.reviewed, 0);
const totalDrills = (s: GameState) => Object.values(s.days).reduce((a, d) => a + d.drills, 0);

export const badges: Badge[] = [
  { id: "first-steps", emoji: "👣", name: "First Steps", desc: "Complete your first lesson", test: (s) => completedCount(s) >= 1 },
  { id: "scholar", emoji: "📚", name: "Scholar", desc: "Complete 10 lessons", test: (s) => completedCount(s) >= 10 },
  { id: "completionist", emoji: "🏛️", name: "Completionist", desc: "Complete every lesson", test: (s) => completedCount(s) >= tracks.reduce((a, t) => a + t.topics.length, 0) },
  { id: "spark", emoji: "✨", name: "Spark", desc: "3-day streak", test: (s) => s.bestStreak >= 3 },
  { id: "on-fire", emoji: "🔥", name: "On Fire", desc: "7-day streak", test: (s) => s.bestStreak >= 7 },
  { id: "unstoppable", emoji: "⚡", name: "Unstoppable", desc: "30-day streak", test: (s) => s.bestStreak >= 30 },
  { id: "centurion", emoji: "💯", name: "Centurion", desc: "100-day streak", test: (s) => s.bestStreak >= 100 },
  { id: "perfectionist", emoji: "🎯", name: "Perfectionist", desc: "Ace a quiz with 100%", test: (s) => Object.values(s.topics).some((t) => t.bestScore >= 1) },
  { id: "memory-palace", emoji: "🧠", name: "Memory Palace", desc: "Review 100 flashcards", test: (s) => totalReviewed(s) >= 100 },
  { id: "grinder", emoji: "⚒️", name: "Grinder", desc: "Finish 10 practice drills", test: (s) => totalDrills(s) >= 10 },
  { id: "boss-slayer", emoji: "🐉", name: "Boss Slayer", desc: "Defeat your first boss", test: (s) => Object.values(s.bosses).some((b) => b.completed) },
  { id: "architect", emoji: "🏗️", name: "Architect", desc: "Defeat every boss", test: (s) => bosses.every((b) => s.bosses[b.id]?.completed) },
  { id: "lvl10", emoji: "🌟", name: "Rising Star", desc: "Reach level 10", test: (s) => levelInfo(s.xp).level >= 10 },
  { id: "rich", emoji: "💰", name: "Treasure Hoarder", desc: "Hold 1,000 coins", test: (s) => s.coins >= 1000 },
  { id: "track-master", emoji: "🗺️", name: "Track Master", desc: "Complete an entire track", test: (s) => tracks.some((t) => t.topics.every((tp) => s.topics[tp.id]?.completed)) },
];
