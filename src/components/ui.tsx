"use client";
import { useMemo } from "react";
import { useTheme } from "@/lib/hooks";

export function Ring({ value, size = 120, stroke = 12, children }: { value: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--t-surface2)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--t-primary)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function Bar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-2.5 overflow-hidden rounded-full bg-surface2 ${className}`}>
      <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export function Mentor({ line, kind = "greet", seed = "" }: { line?: string; kind?: "greet" | "correct" | "wrong" | "complete" | "streak"; seed?: string }) {
  const theme = useTheme();
  const text = useMemo(() => {
    if (line) return line;
    const arr = theme.lines[kind];
    let h = 0;
    for (const ch of seed + kind) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return arr[h % arr.length];
  }, [line, theme, kind, seed]);
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-surface2 text-3xl">{theme.emoji}</div>
      <div className="card relative rounded-tl-sm px-4 py-3">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">{theme.terms.mentor}</div>
        <div className="text-sm leading-snug">{text}</div>
      </div>
    </div>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-end justify-between">
      <h2 className="font-display text-xl tracking-wide">{children}</h2>
      {right}
    </div>
  );
}
