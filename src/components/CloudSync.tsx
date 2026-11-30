"use client";
import { useEffect, useRef } from "react";
import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { snapshot, useGame } from "@/lib/store";
import { toast } from "@/lib/ui";

type SyncState = { session: Session | null; status: "off" | "idle" | "syncing" | "error"; lastSync: number | null };
export const useSync = create<SyncState>(() => ({ session: null, status: "off", lastSync: null }));

async function push() {
  const sb = supabase();
  const session = useSync.getState().session;
  if (!sb || !session) return;
  const s = snapshot();
  useSync.setState({ status: "syncing" });
  const { error } = await sb.from("saves").upsert({
    user_id: session.user.id,
    display_name: s.name || "Anonymous",
    xp: s.xp,
    streak: s.streak,
    best_streak: s.bestStreak,
    theme: s.themeId,
    data: s,
    updated_at: new Date(s.updatedAt || Date.now()).toISOString(),
  });
  useSync.setState({ status: error ? "error" : "idle", lastSync: error ? useSync.getState().lastSync : Date.now() });
}

async function pullThenMerge() {
  const sb = supabase();
  const session = useSync.getState().session;
  if (!sb || !session) return;
  useSync.setState({ status: "syncing" });
  const { data, error } = await sb.from("saves").select("data, updated_at").eq("user_id", session.user.id).maybeSingle();
  if (error) {
    useSync.setState({ status: "error" });
    return;
  }
  const local = snapshot();
  const remote = data?.data as ReturnType<typeof snapshot> | undefined;
  if (remote && (remote.updatedAt ?? 0) > (local.updatedAt ?? 0)) {
    useGame.getState().replaceState(remote);
    useGame.getState().reconcile();
    toast({ icon: "☁️", title: "Cloud save loaded", body: "Your progress was restored from the cloud.", tone: "info" });
    useSync.setState({ status: "idle", lastSync: Date.now() });
  } else {
    await push();
  }
}

export const syncNow = pullThenMerge;

export default function CloudSync() {
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    useSync.setState({ status: "idle" });
    sb.auth.getSession().then(({ data }) => {
      useSync.setState({ session: data.session });
      if (data.session) pullThenMerge();
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      useSync.setState({ session });
      if (event === "SIGNED_IN") pullThenMerge();
    });
    const unsub = useGame.subscribe((s, prev) => {
      if (s.updatedAt === prev.updatedAt || !useSync.getState().session) return;
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(push, 3000);
    });
    const onHide = () => document.visibilityState === "hidden" && push();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      sub.subscription.unsubscribe();
      unsub();
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  return null;
}
