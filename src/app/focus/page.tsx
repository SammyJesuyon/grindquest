"use client";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { dayKey } from "@/lib/game";
import { Ring, Mentor } from "@/components/ui";
import { toast } from "@/lib/ui";

const PRESETS = [10, 25, 45, 60];

export default function FocusPage() {
  const theme = useTheme();
  const add = useGame((s) => s.addStudySeconds);
  const todaySec = useGame((s) => s.days[dayKey()]?.seconds ?? 0);
  const goal = useGame((s) => s.dailyMinutes);
  const [length, setLength] = useState(25);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(25 * 60);
  const startedAt = useRef<number | null>(null);
  const credited = useRef(0);
  const [task, setTask] = useState("");

  // Wall-clock based so the timer stays correct if the phone locks or the tab sleeps.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - (startedAt.current ?? Date.now())) / 1000);
      const remaining = Math.max(0, length * 60 - elapsed);
      setLeft(remaining);
      const due = Math.min(elapsed, length * 60) - credited.current;
      if (due >= 10) {
        add(due);
        credited.current += due;
      }
      if (remaining === 0) {
        setRunning(false);
        toast({ icon: "⏰", title: "Focus session complete!", body: `${length} minutes logged. Take a 5 minute break.`, tone: "epic" });
        try {
          navigator.vibrate?.(300);
        } catch {}
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, length, add]);

  const start = () => {
    startedAt.current = Date.now() - (length * 60 - left) * 1000;
    setRunning(true);
  };
  const stop = () => {
    setRunning(false);
    const elapsed = Math.floor((Date.now() - (startedAt.current ?? Date.now())) / 1000);
    const due = Math.min(elapsed, length * 60) - credited.current;
    if (due > 0) {
      add(due);
      credited.current += due;
    }
  };
  const reset = (m: number) => {
    setRunning(false);
    setLength(m);
    setLeft(m * 60);
    credited.current = 0;
  };

  return (
    <div className="mx-auto max-w-md py-5 text-center">
      <h1 className="font-display text-3xl tracking-wide">Focus Dojo</h1>
      <p className="text-sm text-muted">Use for drills, LeetCode, reading papers or building. Every minute counts toward your goal.</p>
      <div className="mt-4 text-left">
        <Mentor line={running ? "Deep focus. Phone face-down. I'll guard your streak." : "Pick a task. One thing. Then start the timer."} />
      </div>
      <input
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="What are you working on?"
        className="mt-5 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-center outline-none focus:border-[var(--t-primary)]"
      />
      <div className="mt-6 flex justify-center">
        <Ring value={1 - left / (length * 60)} size={230} stroke={16}>
          <div>
            <div className="font-display text-5xl tabular-nums">
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </div>
            <div className="text-xs text-muted">{running ? "focusing…" : "ready"}</div>
          </div>
        </Ring>
      </div>
      <div className="mt-6 flex justify-center gap-2">
        {PRESETS.map((p) => (
          <button key={p} disabled={running} onClick={() => reset(p)} className={`rounded-full px-4 py-2 text-sm font-bold ${length === p ? "bg-primary text-on-primary" : "bg-surface2"}`}>
            {p}m
          </button>
        ))}
      </div>
      <div className="mt-5 flex gap-3">
        {running ? (
          <button className="btn btn-ghost flex-1 py-4" onClick={stop}>
            Pause
          </button>
        ) : (
          <button className="btn btn-primary flex-1 py-4 text-lg" onClick={left === 0 ? () => reset(length) : start}>
            {left === 0 ? "Again" : left === length * 60 ? "Start" : "Resume"}
          </button>
        )}
      </div>
      <p className="mt-5 text-sm text-muted">
        Today: <b className="text-fg">{Math.floor(todaySec / 60)}</b> / {goal} min {theme.emoji}
      </p>
    </div>
  );
}
