"use client";
import { useState } from "react";
import { themes, buildCustomTheme } from "@/content/themes";
import { useGame } from "@/lib/store";
import type { CustomThemeInput, FontStyle } from "@/lib/types";

export default function ThemePicker({ onPicked }: { onPicked?: () => void }) {
  const themeId = useGame((s) => s.themeId);
  const setTheme = useGame((s) => s.setTheme);
  const custom = useGame((s) => s.custom);
  const [building, setBuilding] = useState(themeId === "custom");

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTheme(t.id);
              setBuilding(false);
              onPicked?.();
            }}
            className={`relative overflow-hidden rounded-2xl border p-4 text-left transition ${themeId === t.id ? "border-[var(--t-primary)] ring-2 ring-[var(--t-primary)]" : "border-line"}`}
            style={{ background: t.colors.surface, color: t.colors.text, backgroundImage: t.bgImage, backgroundSize: t.bgSize ?? "auto" }}
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl">{t.emoji}</span>
              <div>
                <div className="text-lg font-extrabold">{t.name}</div>
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.colors.primary }}>
                  {t.genre}
                </div>
              </div>
            </div>
            <p className="mt-2 text-sm" style={{ color: t.colors.muted }}>
              {t.tagline}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
              {[t.terms.xp, t.terms.coins, t.terms.boss].map((x) => (
                <span key={x} className="rounded-full px-2 py-0.5" style={{ background: t.colors.surface2 }}>
                  {x}
                </span>
              ))}
            </div>
          </button>
        ))}
        <button
          onClick={() => setBuilding(true)}
          className={`rounded-2xl border border-dashed p-4 text-left transition ${themeId === "custom" ? "border-[var(--t-primary)] ring-2 ring-[var(--t-primary)]" : "border-line"}`}
        >
          <div className="flex items-center gap-3">
            <span className="text-4xl">{themeId === "custom" ? custom.emoji : "🎨"}</span>
            <div>
              <div className="text-lg font-extrabold">{themeId === "custom" ? custom.name : "Create your own world"}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-primary">Any niche you like</div>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted">K-pop idol trainee, football academy, wizard school, samurai… name it, pick colors, rename everything.</p>
        </button>
      </div>
      {building && <CustomBuilder onDone={onPicked} />}
    </div>
  );
}

const PRESETS: { label: string; v: Partial<CustomThemeInput> }[] = [
  { label: "⚽ Football Academy", v: { name: "Football Academy", emoji: "⚽", primary: "#22c55e", accent: "#facc15", xp: "Goals", coins: "Transfer Fund", mentor: "Coach Silva", player: "Striker", ranks: "Youth Squad, Reserves, Starter, Captain, Ballon Contender, GOAT", font: "sans" } },
  { label: "🎤 Idol Trainee", v: { name: "Idol Trainee Arc", emoji: "🎤", primary: "#ec4899", accent: "#a78bfa", xp: "Fans", coins: "Hearts", mentor: "Producer Min", player: "Trainee", ranks: "Trainee, Debut, Rookie Idol, Main Vocal, Center, Legend", font: "anime" } },
  { label: "🗡️ Samurai", v: { name: "Way of the Samurai", emoji: "🗡️", primary: "#dc2626", accent: "#f5f5f4", xp: "Honor", coins: "Koku", mentor: "Old Master Ren", player: "Ronin", ranks: "Ronin, Ashigaru, Samurai, Hatamoto, Daimyo, Shogun", font: "anime" } },
  { label: "🏎️ Racing", v: { name: "Grand Prix", emoji: "🏎️", primary: "#ef4444", accent: "#fbbf24", xp: "Horsepower", coins: "Sponsorship", mentor: "Team Principal", player: "Driver", ranks: "Karting, F4, F3, F2, Race Winner, World Champion", font: "tech" } },
];

function CustomBuilder({ onDone }: { onDone?: () => void }) {
  const saved = useGame((s) => s.custom);
  const setCustom = useGame((s) => s.setCustom);
  const [c, setC] = useState<CustomThemeInput>(saved);
  const preview = buildCustomTheme(c);
  const upd = (p: Partial<CustomThemeInput>) => setC((x) => ({ ...x, ...p }));

  const field = (label: string, key: keyof CustomThemeInput, placeholder = "") => (
    <label className="block">
      <span className="text-xs font-semibold text-muted">{label}</span>
      <input
        className="mt-1 w-full rounded-xl border border-line bg-surface2 px-3 py-2.5 outline-none focus:border-[var(--t-primary)]"
        value={String(c[key])}
        placeholder={placeholder}
        maxLength={key === "ranks" ? 200 : 40}
        onChange={(e) => upd({ [key]: e.target.value } as Partial<CustomThemeInput>)}
      />
    </label>
  );

  return (
    <div className="card mt-4 p-4 animate-rise">
      <h3 className="font-display text-xl">World builder</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.label} className="rounded-full bg-surface2 px-3 py-1.5 text-xs font-semibold" onClick={() => upd(p.v)}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {field("World name", "name", "e.g. Wizard School")}
        {field("Emoji", "emoji", "🌟")}
        {field("Mentor name", "mentor", "e.g. Professor Vale")}
        {field("You are a…", "player", "Hero")}
        {field("XP is called", "xp", "XP")}
        {field("Coins are called", "coins", "Coins")}
        <div className="sm:col-span-2">{field("Rank ladder (comma separated, 3+)", "ranks", "Novice, Adept, Master, Legend")}</div>
        <label className="flex items-center gap-3">
          <span className="text-xs font-semibold text-muted">Primary</span>
          <input type="color" value={c.primary} onChange={(e) => upd({ primary: e.target.value })} className="h-10 w-14 rounded-lg bg-transparent" />
          <span className="text-xs font-semibold text-muted">Accent</span>
          <input type="color" value={c.accent} onChange={(e) => upd({ accent: e.target.value })} className="h-10 w-14 rounded-lg bg-transparent" />
        </label>
        <label className="flex items-center gap-3">
          <span className="text-xs font-semibold text-muted">Style</span>
          <select
            className="rounded-xl border border-line bg-surface2 px-3 py-2.5"
            value={c.font}
            onChange={(e) => upd({ font: e.target.value as FontStyle })}
          >
            <option value="anime">Anime / comic</option>
            <option value="tech">Sci-fi / tech</option>
            <option value="fantasy">Fantasy / epic</option>
            <option value="sans">Clean / modern</option>
          </select>
          <label className="flex items-center gap-1 text-sm">
            <input type="checkbox" checked={c.dark} onChange={(e) => upd({ dark: e.target.checked })} /> Dark
          </label>
        </label>
      </div>
      <div className="mt-4 rounded-2xl p-4" style={{ background: preview.colors.surface, color: preview.colors.text, backgroundImage: preview.bgImage }}>
        <div className="text-3xl">{preview.emoji}</div>
        <div className="font-extrabold">{preview.name}</div>
        <div className="text-xs" style={{ color: preview.colors.muted }}>
          Ranks: {preview.ranks.filter((r, i, a) => a.indexOf(r) === i).join(" → ")}
        </div>
        <span className="mt-2 inline-block rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: preview.colors.primary, color: preview.colors.primaryText }}>
          +50 {preview.terms.xp}
        </span>
      </div>
      <button
        className="btn btn-primary mt-4 w-full"
        onClick={() => {
          setCustom(c);
          onDone?.();
        }}
      >
        Enter {c.name || "my world"}
      </button>
    </div>
  );
}
