# ⚔️ GrindQuest

Gamified system design & software engineering training. Streaks, loot chests, quests, boss fights and themed worlds (anime ninja, mecha, battle shonen, cyberpunk, fantasy, space, heist, zen, or build your own).

Installs on iPhone/Android/desktop as a PWA. Works offline and local-first; optional free Supabase backend adds cloud save, cross-device sync and a leaderboard.

## Features

- **Placement test + experience level** → starting skill level per track (Rookie → Pro)
- **Daily minutes picker → "Road to Pro" projection**: interview-ready and pro dates, a what-if table for 15–120 min/day, and a recalculation from your real pace
- **Adaptive daily plan**: due flashcards, weakest track first, practice drills and bosses fitted to your time budget
- **Story-mode lessons**: every lesson opens with a real-world analogy, then swipeable bite-size cards (one idea each, "tell me more" for depth), flip-card quick checks and power-up takeaways. Full text is one tap away.
- **11 interactive concept toys**: Big-O growth race, latency in human time, binary-search guessing game, load balancer, cache lab (LRU), queue rush, token bucket, consistent-hash ring, CAP partition, leader failover and a race-condition simulator
- **Arcade**: 60-second Lightning Round, Analogy Match and the Concept Lab (arcade XP capped at 5 runs a day)
- **28 lessons across 7 tracks** (Foundations, DSA Patterns, Software Craft, APIs, Databases, Scaling, Distributed Systems), each with a quiz, flashcards and real-world drills
- **6 boss fights**: system design interview problems with a 6-step framework, a boss HP bar, notes and a reference design
- **Rewards**: XP with streak multipliers (×1.1 → ×2), combos, levels, themed ranks, coins, streak freezes, double-XP boosts, daily loot chests, 3 daily quests, streak milestones and 15 badges
- **Spaced repetition** (Leitner boxes) flashcard review
- **Focus timer** that counts toward the daily goal (wall-clock based, survives the phone locking)
- **Honest time tracking**: study time only counts while the tab is visible and you've interacted in the last 2 minutes

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # game-logic tests
npm run build        # production build
```

### Docker

```bash
docker build -t grindquest .
docker run -p 3000:3000 grindquest
```

## Cloud save (optional, Supabase free tier)

1. Create a project at supabase.com.
2. Run `supabase/migrations/*.sql` (SQL editor, or `npx supabase db push`).
3. Copy `.env.example` → `.env.local` and fill in the URL + anon/publishable key.
4. Auth → Providers → Email: enabled. Optionally turn off "Confirm email" for instant sign-up.

Local full-stack test: `npx supabase start` (Docker), then use the printed API URL and anon key in `.env.local`.

## Deploy (Vercel free tier)

Import the GitHub repo in Vercel, add the two `NEXT_PUBLIC_SUPABASE_*` env vars, deploy. Add the Vercel URL to Supabase Auth → URL Configuration.

## Project layout

```
src/content/     curriculum (tracks-a/b.ts), bosses.ts, themes.ts
src/lib/         game.ts (rules, pacing, quests), store.ts (save + rewards), badges.ts, supabase.ts
src/components/  shell, quiz, lesson, boss, theme picker, cloud sync
src/app/         routes: / map learn/[id] review arena arena/[id] focus shop profile leaderboard onboarding install
supabase/        database migration (saves table + RLS + leaderboard function)
```
