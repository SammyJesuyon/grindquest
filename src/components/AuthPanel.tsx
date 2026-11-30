"use client";
import { useState } from "react";
import { supabase, cloudEnabled } from "@/lib/supabase";
import { useSync, syncNow } from "./CloudSync";

export default function AuthPanel() {
  const session = useSync((s) => s.session);
  const status = useSync((s) => s.status);
  const lastSync = useSync((s) => s.lastSync);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!cloudEnabled())
    return (
      <div className="card p-4 text-sm text-muted">
        ☁️ Cloud save isn&apos;t configured yet. Progress is saved on this device. Once Supabase keys are added, you can sync across iPhone, laptop and any device.
      </div>
    );

  const sb = supabase()!;

  if (session)
    return (
      <div className="card p-4 text-left text-sm">
        <div className="font-bold">☁️ Cloud save on</div>
        <div className="text-muted">Signed in as {session.user.email}</div>
        <div className="mt-1 text-xs text-muted">
          Status: {status}
          {lastSync ? ` · last sync ${new Date(lastSync).toLocaleTimeString()}` : ""}
        </div>
        <div className="mt-3 flex gap-2">
          <button className="btn btn-ghost px-3 py-2 text-sm" onClick={() => syncNow()}>
            Sync now
          </button>
          <button className="btn btn-ghost px-3 py-2 text-sm" onClick={() => sb.auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res =
      mode === "signin"
        ? await sb.auth.signInWithPassword({ email, password })
        : await sb.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (res.error) setMsg(res.error.message);
    else if (mode === "signup" && !res.data.session) setMsg("Check your email to confirm your account, then sign in.");
  };

  return (
    <form onSubmit={submit} className="card p-4 text-left">
      <div className="font-bold">☁️ {mode === "signin" ? "Sign in to sync" : "Create a cloud save"}</div>
      <p className="text-xs text-muted">Sync progress across devices and join the leaderboard.</p>
      <input
        type="email"
        required
        autoComplete="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mt-3 w-full rounded-xl border border-line bg-surface2 px-3 py-2.5 outline-none"
      />
      <input
        type="password"
        required
        minLength={8}
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        placeholder="Password (8+ characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-2 w-full rounded-xl border border-line bg-surface2 px-3 py-2.5 outline-none"
      />
      {msg && <p className="mt-2 text-sm text-accent">{msg}</p>}
      <button className="btn btn-primary mt-3 w-full" disabled={busy}>
        {busy ? "…" : mode === "signin" ? "Sign in" : "Create account"}
      </button>
      <button type="button" className="mt-2 w-full text-xs text-muted underline" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
        {mode === "signin" ? "New here? Create an account" : "Have an account? Sign in"}
      </button>
    </form>
  );
}
