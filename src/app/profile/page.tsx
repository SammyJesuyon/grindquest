"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { tracks } from "@/content";
import { badges } from "@/lib/badges";
import { useGame, snapshot } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { levelInfo, mastery, rankIndex, skillLabel, trackFraction } from "@/lib/game";
import ThemePicker from "@/components/ThemePicker";
import AuthPanel from "@/components/AuthPanel";
import ReminderPanel from "@/components/ReminderPanel";
import { Bar, SectionTitle } from "@/components/ui";

const MINUTES = [15, 30, 45, 60, 90, 120];

export default function ProfilePage() {
  const theme = useTheme();
  const s = useGame();
  const { level, into, needed, progress } = levelInfo(s.xp);
  const m = useMemo(() => mastery(s.placement, s.topics, s.bosses), [s.placement, s.topics, s.bosses]);
  const [editName, setEditName] = useState(false);
  const [name, setName] = useState(s.name);
  const totalMin = Math.round(Object.values(s.days).reduce((a, d) => a + d.seconds, 0) / 60);
  const lessons = Object.values(s.topics).filter((t) => t.completed).length;

  const exportSave = () => {
    const blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `grindquest-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  const importSave = (f: File) => {
    f.text().then((txt) => {
      try {
        const data = JSON.parse(txt);
        if (data && data.version === 1 && typeof data.xp === "number") {
          s.replaceState({ ...data, updatedAt: Date.now() });
          alert("Save imported!");
        } else alert("That file isn't a GrindQuest save.");
      } catch {
        alert("Couldn't read that file.");
      }
    });
  };

  return (
    <div className="mx-auto max-w-2xl py-5">
      <div className="card flex items-center gap-4 p-5">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-primary text-5xl">{theme.emoji}</div>
        <div className="min-w-0 flex-1">
          {editName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                s.setName(name.trim().slice(0, 24));
                setEditName(false);
              }}
              className="flex gap-2"
            >
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-line bg-surface2 px-2 py-1" />
              <button className="btn btn-primary px-3 py-1 text-sm">Save</button>
            </form>
          ) : (
            <button onClick={() => setEditName(true)} className="truncate text-left font-display text-2xl">
              {s.name || theme.terms.player} ✏️
            </button>
          )}
          <div className="text-sm text-primary">{theme.ranks[rankIndex(level)]}</div>
          <div className="mt-2 flex items-center gap-2 text-xs text-muted">
            <span>Lv {level}</span>
            <Bar value={progress} className="flex-1" />
            <span>
              {into}/{needed}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["🔥", s.bestStreak, "Best streak"],
          ["⏱", `${totalMin}m`, "Trained"],
          ["📖", lessons, "Lessons"],
          ["🎯", `${Math.round(m.fraction * 100)}%`, skillLabel(m.fraction)],
        ].map(([icon, v, label]) => (
          <div key={String(label)} className="card p-3 text-center">
            <div className="text-xl">{icon}</div>
            <div className="font-display text-xl">{v}</div>
            <div className="text-[11px] text-muted">{label}</div>
          </div>
        ))}
      </div>

      <SectionTitle>Skill radar</SectionTitle>
      <div className="card p-4">
        {tracks.map((t) => {
          const f = trackFraction(t.id, s.placement, s.topics);
          return (
            <div key={t.id} className="mb-3 last:mb-0">
              <div className="flex justify-between text-sm">
                <span>
                  {t.icon} {t.title}
                </span>
                <span className="text-muted">{Math.round(f * 100)}%</span>
              </div>
              <Bar value={f} className="mt-1" />
            </div>
          );
        })}
      </div>

      <SectionTitle right={<span className="text-xs text-muted">{Object.keys(s.badges).length}/{badges.length}</span>}>Badges</SectionTitle>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {badges.map((b) => {
          const got = !!s.badges[b.id];
          return (
            <div key={b.id} className={`card p-3 text-center ${got ? "" : "opacity-40 grayscale"}`} title={b.desc}>
              <div className="text-3xl">{b.emoji}</div>
              <div className="mt-1 text-xs font-bold leading-tight">{b.name}</div>
              <div className="text-[10px] text-muted">{b.desc}</div>
            </div>
          );
        })}
      </div>

      <SectionTitle>Daily goal</SectionTitle>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {MINUTES.map((mm) => (
          <button key={mm} onClick={() => s.setDailyMinutes(mm)} className={`rounded-xl px-2 py-3 font-bold ${s.dailyMinutes === mm ? "bg-primary text-on-primary" : "bg-surface2"}`}>
            {mm}m
          </button>
        ))}
      </div>

      <SectionTitle>World</SectionTitle>
      <ThemePicker />

      <SectionTitle>Reminders</SectionTitle>
      <ReminderPanel />

      <SectionTitle>Cloud save</SectionTitle>
      <AuthPanel />

      <SectionTitle>Data</SectionTitle>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-ghost text-sm" onClick={exportSave}>
          Export save
        </button>
        <label className="btn btn-ghost cursor-pointer text-sm">
          Import save
          <input type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importSave(e.target.files[0])} />
        </label>
        <Link href="/install" className="btn btn-ghost text-sm">
          📱 Install on iPhone
        </Link>
        <button
          className="btn btn-ghost text-sm text-danger"
          onClick={() => {
            if (confirm("Reset ALL progress on this device? This can't be undone.")) s.reset();
          }}
        >
          Reset progress
        </button>
      </div>
    </div>
  );
}
