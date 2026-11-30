"use client";
import { useEffect, useMemo, useRef } from "react";
import { useGame, themeOf } from "./store";

export function useTheme() {
  const themeId = useGame((s) => s.themeId);
  const custom = useGame((s) => s.custom);
  return useMemo(() => themeOf({ themeId, custom }), [themeId, custom]);
}

/**
 * Counts real, active study time while mounted. Time only accrues while the tab is
 * visible and the user interacted within the last 2 minutes, so the streak stays honest.
 */
export function useStudyTimer(active = true) {
  const add = useGame((s) => s.addStudySeconds);
  const lastActivity = useRef(0);
  useEffect(() => {
    if (!active) return;
    lastActivity.current = Date.now();
    const mark = () => (lastActivity.current = Date.now());
    const events = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const TICK = 10;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActivity.current > 120_000) return;
      add(TICK);
    }, TICK * 1000);
    return () => {
      window.clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, mark));
    };
  }, [active, add]);
}

export function term(text: string, terms: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, k) => terms[k] ?? k);
}
