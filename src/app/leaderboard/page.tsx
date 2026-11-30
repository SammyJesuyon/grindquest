"use client";
import { useEffect, useState } from "react";
import { supabase, cloudEnabled } from "@/lib/supabase";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { themes } from "@/content/themes";
import AuthPanel from "@/components/AuthPanel";
import { useSync } from "@/components/CloudSync";

type Row = { display_name: string; xp: number; streak: number; best_streak: number; theme: string };

export default function LeaderboardPage() {
  const theme = useTheme();
  const name = useGame((s) => s.name);
  const xp = useGame((s) => s.xp);
  const session = useSync((s) => s.session);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    sb.rpc("leaderboard", { lim: 50 }).then(({ data, error }) => {
      if (error) setErr(error.message);
      else setRows(data as Row[]);
    });
  }, [session]);

  return (
    <div className="mx-auto max-w-xl py-5">
      <h1 className="font-display text-3xl tracking-wide">Leaderboard</h1>
      <p className="text-sm text-muted">Top grinders by total {theme.terms.xp}, across every world.</p>

      {!cloudEnabled() || !session ? (
        <div className="mt-5">
          <div className="card mb-3 flex items-center gap-3 p-4">
            <span className="font-display text-2xl">#?</span>
            <span className="flex-1 font-bold">{name || "You"}</span>
            <span className="font-bold">{xp}</span>
          </div>
          <AuthPanel />
        </div>
      ) : err ? (
        <p className="mt-5 text-sm text-danger">{err}</p>
      ) : !rows ? (
        <p className="mt-5 text-muted">Loading…</p>
      ) : (
        <div className="mt-5 flex flex-col gap-2">
          {rows.map((r, i) => (
            <div key={i} className={`card flex items-center gap-3 p-3.5 ${r.display_name === name && r.xp === xp ? "glow" : ""}`}>
              <span className="w-8 text-center font-display text-xl">{i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>
              <span className="text-xl">{themes.find((t) => t.id === r.theme)?.emoji ?? "🌟"}</span>
              <span className="min-w-0 flex-1 truncate font-bold">{r.display_name}</span>
              <span className="text-xs text-muted">🔥{r.streak}</span>
              <span className="w-16 text-right font-bold">{r.xp}</span>
            </div>
          ))}
          {rows.length === 0 && <p className="text-muted">Nobody yet. Be the first!</p>}
        </div>
      )}
    </div>
  );
}
