"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map, Brain, Swords, User, Gamepad2 } from "lucide-react";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { levelInfo, streakMultiplier, dayKey } from "@/lib/game";

const NAV = [
  { href: "/", icon: Home, key: "home" },
  { href: "/map", icon: Map, key: "map" },
  { href: "/review", icon: Brain, key: "review" },
  { href: "/arcade", icon: Gamepad2, key: "arcade" },
  { href: "/arena", icon: Swords, key: "arena" },
  { href: "/profile", icon: User, key: "profile" },
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const theme = useTheme();
  const immersive = path === "/onboarding" || path.startsWith("/learn/") || path.startsWith("/arena/");

  const labels: Record<string, string> = {
    home: "Home",
    map: "Map",
    review: "Review",
    arcade: "Arcade",
    arena: "Arena",
    profile: "Me",
  };

  if (immersive) return <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 pt-safe pb-10">{children}</main>;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-1 border-r border-line p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="text-3xl">{theme.emoji}</span>
          <span className="font-display text-2xl tracking-wide text-primary">GrindQuest</span>
        </Link>
        {NAV.map(({ href, icon: Icon, key }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition ${active ? "bg-primary text-on-primary" : "text-muted hover:bg-surface2 hover:text-fg"}`}
            >
              <Icon size={20} /> {labels[key]}
            </Link>
          );
        })}
        <div className="mt-auto text-xs text-muted">{theme.name}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Hud />
        <main className="w-full flex-1 px-4 pb-28 md:px-8 md:pb-10">{children}</main>
      </div>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md justify-around pt-1.5">
          {NAV.map(({ href, icon: Icon, key }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href} className={`flex w-14 flex-col items-center gap-0.5 py-1 text-[10px] font-semibold ${active ? "text-primary" : "text-muted"}`}>
                <Icon size={22} strokeWidth={active ? 2.6 : 2} />
                {labels[key]}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Hud() {
  const theme = useTheme();
  const xp = useGame((s) => s.xp);
  const coins = useGame((s) => s.coins);
  const streak = useGame((s) => s.streak);
  const freezes = useGame((s) => s.freezes);
  const goalToday = useGame((s) => s.days[dayKey()]?.goalMet ?? false);
  const { level, progress } = levelInfo(xp);
  const mult = streakMultiplier(streak);
  return (
    <header className="pt-safe sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <div className="flex items-center gap-2 px-4 py-2.5 md:px-8">
        <Link href="/profile" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-display text-lg text-on-primary">{level}</span>
          <span className="hidden w-28 sm:block">
            <span className="block h-2 overflow-hidden rounded-full bg-surface2">
              <span className="block h-full rounded-full bg-primary transition-all" style={{ width: `${progress * 100}%` }} />
            </span>
            <span className="text-[11px] text-muted">{theme.terms.xp}</span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2 text-sm font-bold">
          <span title={theme.terms.streak} className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${goalToday ? "bg-primary/20 text-primary" : "bg-surface2 text-muted"}`}>
            <span className={goalToday ? "animate-flame" : "grayscale"}>🔥</span>
            {streak}
            {mult > 1 && <span className="text-[10px] text-accent">×{mult}</span>}
          </span>
          <span title="Streak freezes" className="flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1">🧊 {freezes}</span>
          <Link href="/shop" title={theme.terms.coins} className="flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1">🪙 {coins}</Link>
        </div>
      </div>
    </header>
  );
}
