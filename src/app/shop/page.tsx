"use client";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { MAX_FREEZES, streakMultiplier } from "@/lib/game";
import { toast } from "@/lib/ui";
import { Mentor, SectionTitle } from "@/components/ui";

export default function ShopPage() {
  const theme = useTheme();
  const coins = useGame((s) => s.coins);
  const freezes = useGame((s) => s.freezes);
  const boost = useGame((s) => s.boostCharges);
  const streak = useGame((s) => s.streak);
  const buy = useGame((s) => s.buy);

  const items = [
    {
      id: "freeze" as const,
      icon: "🧊",
      name: "Streak Freeze",
      desc: `Automatically protects your ${theme.terms.streak} for one missed day. Hold up to ${MAX_FREEZES}.`,
      cost: 150,
      owned: `${freezes}/${MAX_FREEZES} owned`,
      disabled: freezes >= MAX_FREEZES,
    },
    {
      id: "boost" as const,
      icon: "⚡",
      name: `Double ${theme.terms.xp} ×3`,
      desc: `Your next 3 ${theme.terms.lesson.toLowerCase()} or boss clears earn 2× ${theme.terms.xp}, stacking with your streak multiplier.`,
      cost: 200,
      owned: `${boost} charges`,
      disabled: false,
    },
  ];

  return (
    <div className="mx-auto max-w-xl py-5">
      <h1 className="font-display text-3xl tracking-wide">Shop</h1>
      <p className="text-sm text-muted">
        You have <b className="text-fg">🪙 {coins} {theme.terms.coins}</b>. Earn more from lessons, quests, chests, badges and streak milestones.
      </p>
      <div className="mt-4">
        <Mentor line="Spend wisely. A freeze has saved many legends." />
      </div>
      <div className="mt-5 flex flex-col gap-3">
        {items.map((it) => (
          <div key={it.id} className="card flex items-center gap-4 p-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-surface2 text-3xl">{it.icon}</div>
            <div className="min-w-0 flex-1">
              <div className="font-bold">{it.name}</div>
              <div className="text-xs text-muted">{it.desc}</div>
              <div className="mt-1 text-xs text-primary">{it.owned}</div>
            </div>
            <button
              className="btn btn-primary px-3 py-2 text-sm"
              disabled={coins < it.cost || it.disabled}
              onClick={() => buy(it.id) && toast({ icon: it.icon, title: `Bought ${it.name}`, tone: "good" })}
            >
              🪙 {it.cost}
            </button>
          </div>
        ))}
      </div>

      <SectionTitle>How rewards work</SectionTitle>
      <div className="card space-y-2 p-4 text-sm">
        <p>🔥 <b>Streak multiplier</b>: 3 days ×1.1 · 7 days ×1.25 · 14 days ×1.5 · 30 days ×2. You&apos;re at ×{streakMultiplier(streak)}.</p>
        <p>🏆 <b>Milestones</b>: bonus {theme.terms.coins} and freezes at 3, 7, 14, 30, 60, 100 and 365 days.</p>
        <p>🎁 <b>Loot chest</b>: complete today&apos;s mission to open one. It can drop freezes and double-{theme.terms.xp} charges.</p>
        <p>📜 <b>Quests</b>: 3 per day, plus a bonus for clearing all of them.</p>
        <p>🎯 <b>Combos</b>: consecutive correct answers add bonus {theme.terms.xp}.</p>
      </div>
    </div>
  );
}
