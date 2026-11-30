import type { CustomThemeInput, Theme } from "@/lib/types";

const dark = {
  line: "rgba(255,255,255,0.10)",
  text: "#f4f4f7",
  muted: "#a1a1b5",
  success: "#34d399",
  danger: "#f87171",
};

export const themes: Theme[] = [
  {
    id: "shinobi",
    name: "Shinobi Path",
    genre: "Anime · Ninja",
    tagline: "Train in the hidden village. Master the forbidden scrolls of system design.",
    emoji: "🥷",
    font: "anime",
    colors: { ...dark, bg: "#120c18", surface: "#1d1426", surface2: "#2a1d36", primary: "#ff7a1a", primaryText: "#1a0f00", accent: "#ffd23f" },
    bgImage:
      "radial-gradient(1200px 500px at 50% -10%, rgba(255,122,26,0.25), transparent 60%), repeating-conic-gradient(from 0deg at 50% 0%, rgba(255,255,255,0.025) 0deg 4deg, transparent 4deg 12deg)",
    terms: { xp: "Chakra", coins: "Ryo", streak: "Will of Fire", lesson: "Scroll", quiz: "Trial", boss: "S-Rank Mission", map: "Village Map", review: "Shadow Clone Drills", mentor: "Sensei Kaito", player: "Shinobi" },
    ranks: ["Academy Initiate", "Leaf Scout", "Blade Apprentice", "Shadow Runner", "Storm Ninja", "Mist Captain", "Elite Guardian", "Sage of Patterns", "Grand Architect", "Legend of the Hidden Stack"],
    regions: ["Academy Gates", "Bamboo Labyrinth", "Forge Village", "Messenger Pass", "Archive Temple", "Storm Fortress", "Hidden Summit"],
    lines: {
      greet: ["Your training continues, shinobi. The village is counting on you.", "A true ninja trains even when no one is watching.", "Today we sharpen your mind like a kunai."],
      correct: ["Precise strike! 🔥", "That's the way of the ninja!", "Your chakra control is improving!", "Kunai-sharp answer!"],
      wrong: ["Even masters fall. Rise again.", "Study the scroll once more, young one.", "A failed jutsu teaches more than a lucky one."],
      complete: ["Scroll mastered! Your legend grows.", "The elders have taken notice."],
      streak: ["Your Will of Fire burns brighter!", "Unbroken discipline. Respect."],
    },
  },
  {
    id: "mecha",
    name: "Mecha Pilot Academy",
    genre: "Anime · Mecha",
    tagline: "Sync with your unit. Defend the city from kaiju-scale traffic spikes.",
    emoji: "🤖",
    font: "tech",
    colors: { ...dark, bg: "#07111f", surface: "#0e1c30", surface2: "#152842", primary: "#3b82f6", primaryText: "#ffffff", accent: "#ef4444" },
    bgImage:
      "radial-gradient(900px 400px at 80% -10%, rgba(59,130,246,0.30), transparent 60%), linear-gradient(135deg, rgba(239,68,68,0.06) 25%, transparent 25%, transparent 50%, rgba(239,68,68,0.06) 50%, rgba(239,68,68,0.06) 75%, transparent 75%)",
    bgSize: "auto, 28px 28px",
    terms: { xp: "Sync", coins: "Core Parts", streak: "Sortie Streak", lesson: "Sim Run", quiz: "Combat Sim", boss: "Kaiju Incursion", map: "Hangar Map", review: "Reflex Training", mentor: "Commander Aiko", player: "Pilot" },
    ranks: ["Cadet", "Trainee Pilot", "Unit Pilot", "Ace Pilot", "Squadron Lead", "Wing Commander", "Strike Captain", "Titan Commander", "Fleet Admiral", "Mythic Ace"],
    regions: ["Training Hangar", "Logic Core", "Assembly Bay", "Comms Array", "Data Bunker", "Orbital Defense", "Command Bridge"],
    lines: {
      greet: ["Pilot, systems are green. Ready for sortie?", "The city needs its best pilot today.", "Sync rate rising. Let's launch."],
      correct: ["Direct hit! ⚡", "Sync rate climbing!", "Target neutralized!", "Excellent maneuver, pilot!"],
      wrong: ["Armor damaged. Recalibrate and retry.", "Miss! Analyze the telemetry.", "Every ace crashed in the simulator first."],
      complete: ["Mission complete. Unit upgraded!", "HQ reports: outstanding performance."],
      streak: ["Sortie streak holding strong!", "Unbroken formation, pilot!"],
    },
  },
  {
    id: "spirit",
    name: "Spirit Hunter",
    genre: "Anime · Battle Shonen",
    tagline: "Seal bug-demons, awaken your inner power and climb the hunter ranks.",
    emoji: "⚔️",
    font: "anime",
    colors: { ...dark, bg: "#0d0b14", surface: "#18142a", surface2: "#231d3b", primary: "#a855f7", primaryText: "#ffffff", accent: "#22d3ee" },
    bgImage:
      "radial-gradient(800px 500px at 10% -10%, rgba(168,85,247,0.30), transparent 60%), radial-gradient(700px 400px at 100% 10%, rgba(34,211,238,0.15), transparent 60%)",
    terms: { xp: "Spirit Energy", coins: "Soul Shards", streak: "Awakening", lesson: "Technique", quiz: "Duel", boss: "Demon Lord", map: "Hunting Grounds", review: "Meditation", mentor: "Master Hayato", player: "Hunter" },
    ranks: ["Unawakened", "Bronze Seal", "Silver Seal", "Gold Seal", "Jade Seal", "Crimson Seal", "Void Seal", "Celestial Seal", "Spirit Sovereign", "Transcendent"],
    regions: ["Shrine of Origins", "Cursed Woods", "Blacksmith Ward", "Spirit Gateway", "Ancient Library", "Thunder Peaks", "Realm Beyond"],
    lines: {
      greet: ["Your spirit energy stirs. Begin today's hunt.", "Demons of complexity await. Ready your blade.", "Power is earned one technique at a time."],
      correct: ["Sealed! ✨", "Your power surges!", "A clean strike, hunter!", "That's real spirit energy!"],
      wrong: ["The demon dodged. Read its pattern.", "Focus your energy and strike again.", "Weakness now is strength later."],
      complete: ["Technique awakened! New power unlocked.", "Your seal glows brighter."],
      streak: ["Awakening intensifies!", "Your aura is unstoppable!"],
    },
  },
  {
    id: "cyber",
    name: "Neon Netrunner",
    genre: "Cyberpunk",
    tagline: "Jack into the grid. Crack megacorp systems by understanding them better than their architects.",
    emoji: "🕶️",
    font: "tech",
    colors: { ...dark, bg: "#05050a", surface: "#0f0f1a", surface2: "#181828", primary: "#00f0ff", primaryText: "#001014", accent: "#ff2bd6" },
    bgImage:
      "linear-gradient(rgba(0,240,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.05) 1px, transparent 1px), radial-gradient(900px 400px at 50% -10%, rgba(255,43,214,0.22), transparent 60%)",
    bgSize: "40px 40px, 40px 40px, auto",
    terms: { xp: "Data", coins: "Creds", streak: "Uplink", lesson: "Datashard", quiz: "Breach", boss: "Corp Firewall", map: "Grid Map", review: "Memory Defrag", mentor: "Glitch", player: "Runner" },
    ranks: ["Script Kiddie", "Wirehead", "Netrunner", "Code Ronin", "Ghost", "ICE Breaker", "Daemon", "Black Hat Legend", "Grid Architect", "Singularity"],
    regions: ["Undercity Terminal", "Cipher Alley", "Chrome Workshop", "Signal Tower", "Data Vault", "Corp Spire", "Deep Net"],
    lines: {
      greet: ["Jacked in. The grid is yours tonight, runner.", "Corps won't hack themselves. Let's go.", "New datashards just dropped."],
      correct: ["Access granted. 🟢", "Clean breach, choom!", "ICE melted!", "Root obtained."],
      wrong: ["Trace detected. Back out and retry.", "ICE bounced you. Study the code.", "Glitches teach. Recompile."],
      complete: ["Datashard decrypted! Street cred +1.", "The fixers are talking about you."],
      streak: ["Uplink stable!", "Signal strength: maximum."],
    },
  },
  {
    id: "fantasy",
    name: "Realm of Arcana",
    genre: "Fantasy RPG",
    tagline: "Learn the ancient runes of computation and slay the dragons of scale.",
    emoji: "🧙",
    font: "fantasy",
    colors: { ...dark, bg: "#0f0d0a", surface: "#1c1813", surface2: "#28221a", primary: "#e3b341", primaryText: "#1a1200", accent: "#5eead4" },
    bgImage:
      "radial-gradient(1000px 500px at 50% -15%, rgba(227,179,65,0.22), transparent 60%), radial-gradient(600px 300px at 0% 100%, rgba(94,234,212,0.08), transparent 60%)",
    terms: { xp: "Mana", coins: "Gold", streak: "Quest Chain", lesson: "Tome", quiz: "Trial", boss: "Dragon", map: "Realm Map", review: "Rune Practice", mentor: "Archmage Elowen", player: "Adventurer" },
    ranks: ["Apprentice", "Squire", "Rune Scribe", "Spellblade", "Knight", "Battlemage", "Paladin", "Archmage", "Dragon Lord", "Mythic Ascendant"],
    regions: ["Village of Beginnings", "Puzzle Caverns", "Artisan's Guild", "Courier Roads", "Grand Library", "Sky Citadel", "The Eternal Nexus"],
    lines: {
      greet: ["Welcome back, adventurer. The realm awaits.", "Your quest log has new entries.", "Sharpen your wits; dragons don't wait."],
      correct: ["Critical hit! 🗡️", "The runes obey you!", "+Wisdom!", "A spell well cast!"],
      wrong: ["Your spell fizzled. Reread the tome.", "Even archmages miscast. Try again.", "Retreat, regroup, return stronger."],
      complete: ["Tome mastered! A new path opens.", "Bards will sing of this."],
      streak: ["Your quest chain grows!", "Legendary persistence!"],
    },
  },
  {
    id: "space",
    name: "Starship Odyssey",
    genre: "Sci-fi · Space",
    tagline: "Command a starship across galaxies of distributed systems.",
    emoji: "🚀",
    font: "tech",
    colors: { ...dark, bg: "#04060f", surface: "#0b1022", surface2: "#121a33", primary: "#8b5cf6", primaryText: "#ffffff", accent: "#facc15" },
    bgImage:
      "radial-gradient(1px 1px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 60%, #fff, transparent), radial-gradient(1.5px 1.5px at 40% 80%, #c4b5fd, transparent), radial-gradient(1px 1px at 85% 15%, #fde68a, transparent), radial-gradient(900px 400px at 50% -10%, rgba(139,92,246,0.28), transparent 60%)",
    terms: { xp: "Stardust", coins: "Credits", streak: "Warp Streak", lesson: "Mission Log", quiz: "Sim Check", boss: "Alien Armada", map: "Star Chart", review: "Nav Drills", mentor: "Captain Nova", player: "Cadet" },
    ranks: ["Cadet", "Ensign", "Lieutenant", "Navigator", "Commander", "Captain", "Commodore", "Admiral", "Fleet Marshal", "Cosmic Architect"],
    regions: ["Launch Station", "Asteroid Maze", "Shipyard", "Relay Nebula", "Archive Moon", "Hyperlane Core", "Galactic Rim"],
    lines: {
      greet: ["Bridge is yours, captain. Set a course.", "Sensors detect new knowledge ahead.", "Engage warp. Today's mission is loaded."],
      correct: ["Target locked! 🌟", "Warp drive engaged!", "Flawless navigation!", "Shields holding!"],
      wrong: ["Hull breach! Run the diagnostics.", "Off course. Recalculate.", "Every admiral crashed a simulator."],
      complete: ["Mission log archived. Promotion pending.", "Starfleet HQ salutes you."],
      streak: ["Warp streak sustained!", "You're breaking light speed!"],
    },
  },
  {
    id: "heist",
    name: "The Heist Crew",
    genre: "Crime · Heist",
    tagline: "Case the system, find its weak spots, pull off the perfect architecture job.",
    emoji: "💼",
    font: "sans",
    colors: { ...dark, bg: "#0b0b0b", surface: "#161616", surface2: "#212121", primary: "#22c55e", primaryText: "#03130a", accent: "#eab308" },
    bgImage:
      "repeating-linear-gradient(45deg, rgba(234,179,8,0.03) 0 12px, transparent 12px 24px), radial-gradient(900px 400px at 50% -10%, rgba(34,197,94,0.18), transparent 60%)",
    terms: { xp: "Rep", coins: "Cash", streak: "Hot Streak", lesson: "Blueprint", quiz: "Dry Run", boss: "The Big Score", map: "Job Board", review: "Muscle Memory", mentor: "The Fixer", player: "Specialist" },
    ranks: ["Lookout", "Driver", "Pickpocket", "Safecracker", "Hacker", "Inside Man", "Planner", "Mastermind", "Kingpin", "Ghost Legend"],
    regions: ["The Safehouse", "Lock Workshop", "Tool Garage", "Wiretap Alley", "The Vault", "Casino Tower", "The Final Job"],
    lines: {
      greet: ["The crew's assembled. What's the play today?", "New job on the board. Study the blueprints.", "Smooth operators prepare. Let's prep."],
      correct: ["Clean job. 💰", "Smooth as silk.", "Vault cracked!", "That's why you're on the crew."],
      wrong: ["Alarm tripped. Lay low and replan.", "Sloppy. Study the blueprint again.", "Every pro got caught once."],
      complete: ["Job done. Your cut's coming in.", "Word on the street: you're the real deal."],
      streak: ["On a hot streak!", "Unstoppable crew!"],
    },
  },
  {
    id: "zen",
    name: "Zen Mode",
    genre: "Minimal",
    tagline: "Calm, focused, distraction-free mastery.",
    emoji: "🍃",
    font: "sans",
    colors: { bg: "#f7f7f4", surface: "#ffffff", surface2: "#efefea", line: "rgba(0,0,0,0.09)", text: "#1c1c1a", muted: "#6b6b66", primary: "#2f855a", primaryText: "#ffffff", accent: "#d69e2e", success: "#2f855a", danger: "#c53030" },
    bgImage: "none",
    terms: { xp: "XP", coins: "Coins", streak: "Streak", lesson: "Lesson", quiz: "Quiz", boss: "Design Challenge", map: "Curriculum", review: "Review", mentor: "Mentor", player: "Engineer" },
    ranks: ["Beginner", "Learner", "Junior", "Practitioner", "Mid-level", "Senior", "Staff", "Principal", "Distinguished", "Fellow"],
    regions: ["Part 1", "Part 2", "Part 3", "Part 4", "Part 5", "Part 6", "Part 7"],
    lines: {
      greet: ["Small steps, every day.", "Focus on one thing at a time.", "Consistency beats intensity."],
      correct: ["Correct.", "Well done.", "Exactly right."],
      wrong: ["Not quite. Read the explanation.", "A useful mistake."],
      complete: ["Lesson complete.", "Nice progress."],
      streak: ["Streak extended.", "Steady progress."],
    },
  },
];

export const defaultCustom: CustomThemeInput = {
  name: "My World",
  emoji: "🌟",
  primary: "#f43f5e",
  accent: "#38bdf8",
  dark: true,
  font: "anime",
  mentor: "Mentor",
  xp: "XP",
  coins: "Coins",
  player: "Hero",
  ranks: "",
};

export function buildCustomTheme(c: CustomThemeInput): Theme {
  const base = themes.find((t) => t.id === (c.dark ? "spirit" : "zen"))!;
  const ranks = c.ranks
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    ...base,
    id: "custom",
    name: c.name || "My World",
    genre: "Custom world",
    tagline: `Your own world: ${c.name}.`,
    emoji: c.emoji || "🌟",
    font: c.font,
    colors: {
      ...base.colors,
      primary: c.primary,
      primaryText: readableText(c.primary),
      accent: c.accent,
    },
    bgImage: c.dark
      ? `radial-gradient(900px 450px at 50% -10%, ${hexA(c.primary, 0.28)}, transparent 60%), radial-gradient(600px 300px at 100% 100%, ${hexA(c.accent, 0.12)}, transparent 60%)`
      : "none",
    terms: {
      streak: "Streak",
      lesson: "Lesson",
      quiz: "Challenge",
      boss: "Boss Battle",
      map: `${c.name || "World"} Map`,
      review: "Training Drills",
      xp: c.xp || "XP",
      coins: c.coins || "Coins",
      mentor: c.mentor || "Mentor",
      player: c.player || "Hero",
    },
    ranks: ranks.length >= 3 ? padRanks(ranks) : themes.find((t) => t.id === "zen")!.ranks,
    regions: base.regions.map((_, i) => `${c.name} · Zone ${i + 1}`),
    lines: {
      greet: [`Welcome back to ${c.name}, ${c.player || "hero"}.`, "Your adventure continues.", "Let's level up today."],
      correct: ["Nailed it! 🔥", "That's how it's done!", "Perfect!", `Big play, ${c.player || "hero"}!`],
      wrong: ["Close! Read the explanation and go again.", "Every legend misses sometimes.", "Learn it, then crush it."],
      complete: ["Lesson complete! Leveling up.", `${c.name || "The world"} salutes you!`],
      streak: ["Streak growing!", "Unstoppable consistency!"],
    },
  };
}

function padRanks(r: string[]) {
  const out: string[] = [];
  for (let i = 0; i < 10; i++) out.push(r[Math.min(r.length - 1, Math.floor((i * r.length) / 10))]);
  return out;
}

function hexA(hex: string, a: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function readableText(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#111111" : "#ffffff";
}
