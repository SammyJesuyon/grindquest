"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { cloudEnabled, supabase } from "@/lib/supabase";
import { useSync } from "./CloudSync";
import { toast } from "@/lib/ui";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const HOUR_KEY = "grindquest-remind-hour";

function keyBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration() {
  return (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js"));
}

type Support = "checking" | "ok" | "needs-install" | "unsupported";

export default function ReminderPanel() {
  const session = useSync((s) => s.session);
  const [support, setSupport] = useState<Support>("checking");
  const [sub, setSub] = useState<PushSubscription | null>(null);
  const [hour, setHour] = useState(20);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    const has = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    let s: Support = has ? "ok" : ios && !standalone ? "needs-install" : "unsupported";
    if (ios && !standalone) s = "needs-install";
    const saved = Number(localStorage.getItem(HOUR_KEY));
    queueMicrotask(() => {
      setSupport(s);
      if (saved >= 0 && saved <= 23 && localStorage.getItem(HOUR_KEY)) setHour(saved);
    });
    if (s === "ok")
      navigator.serviceWorker
        .getRegistration()
        .then((r) => r?.pushManager.getSubscription())
        .then((x) => setSub(x ?? null))
        .catch(() => {});
  }, []);

  if (!cloudEnabled() || !VAPID) return null;

  const save = async (s: PushSubscription, h: number) => {
    const sb = supabase()!;
    const j = s.toJSON();
    const { error } = await sb.from("push_subs").upsert({
      endpoint: s.endpoint,
      user_id: session!.user.id,
      p256dh: j.keys?.p256dh,
      auth: j.keys?.auth,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      remind_hour: h,
    });
    if (error) throw error;
  };

  const enable = async () => {
    if (!session) return;
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        toast({ icon: "🔕", title: "Notifications blocked", body: "Allow notifications for GrindQuest in your device settings, then try again.", tone: "info" });
        return;
      }
      const reg = await registration();
      await navigator.serviceWorker.ready;
      const s = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }));
      await save(s, hour);
      setSub(s);
      await fetch("/api/push/test", { method: "POST", headers: { authorization: `Bearer ${session.access_token}` } });
      toast({ icon: "🔔", title: "Reminders on", body: "A test notification is on its way.", tone: "good" });
    } catch (e) {
      toast({ icon: "⚠️", title: "Couldn't turn on reminders", body: (e as Error).message, tone: "info" });
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    if (!sub) return;
    setBusy(true);
    await supabase()!.from("push_subs").delete().eq("endpoint", sub.endpoint);
    await sub.unsubscribe().catch(() => {});
    setSub(null);
    setBusy(false);
  };

  const changeHour = async (h: number) => {
    setHour(h);
    localStorage.setItem(HOUR_KEY, String(h));
    if (sub && session) await save(sub, h).catch(() => {});
  };

  const fmt = (h: number) => new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: "numeric" });

  return (
    <div className="card p-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{sub ? "🔔" : "🔕"}</span>
        <div className="flex-1">
          <div className="font-bold">Streak reminders</div>
          <div className="text-xs text-muted">A nudge if today&apos;s mission isn&apos;t done, plus a last call at {fmt(22)}.</div>
        </div>
      </div>

      {support === "needs-install" && (
        <p className="mt-3 rounded-xl bg-surface2 p-3 text-sm">
          📲 On iPhone, notifications only work from the installed app. <Link href="/install" className="font-bold text-primary underline">Add GrindQuest to your Home Screen</Link>, open it from there, then turn reminders on.
        </p>
      )}
      {support === "unsupported" && <p className="mt-3 text-sm text-muted">This browser doesn&apos;t support push notifications.</p>}
      {support === "ok" && !session && <p className="mt-3 text-sm text-muted">Sign in to cloud save below first: reminders are sent from the server, so it needs to see today&apos;s progress.</p>}

      {support === "ok" && session && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            Remind me at
            <select value={hour} onChange={(e) => changeHour(+e.target.value)} className="rounded-lg border border-line bg-surface2 px-2 py-1.5">
              {Array.from({ length: 16 }, (_, i) => i + 7).map((h) => (
                <option key={h} value={h}>
                  {fmt(h)}
                </option>
              ))}
            </select>
          </label>
          <button className={`btn ml-auto py-2 text-sm ${sub ? "btn-ghost" : "btn-primary"}`} disabled={busy} onClick={sub ? disable : enable}>
            {busy ? "…" : sub ? "Turn off" : "Turn on"}
          </button>
        </div>
      )}
    </div>
  );
}
