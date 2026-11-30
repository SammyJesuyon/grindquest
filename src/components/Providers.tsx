"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { loadSave, useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { useUi } from "@/lib/ui";
import AppShell from "./AppShell";
import Toasts from "./Toasts";
import CloudSync from "./CloudSync";

const FONT_VAR: Record<string, string> = {
  anime: "var(--font-bangers)",
  tech: "var(--font-orbitron)",
  fantasy: "var(--font-cinzel)",
  sans: "var(--font-grotesk)",
};

export default function Providers({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const theme = useTheme();
  const onboarded = useGame((s) => s.onboarded);
  const pathname = usePathname();
  const router = useRouter();
  const celebrate = useUi((s) => s.celebrate);

  useEffect(() => {
    loadSave().then(() => {
      useGame.getState().reconcile();
      setHydrated(true);
    });
    const onVisible = () => document.visibilityState === "visible" && useGame.getState().reconcile();
    document.addEventListener("visibilitychange", onVisible);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    const r = document.documentElement.style;
    const c = theme.colors;
    r.setProperty("--t-bg", c.bg);
    r.setProperty("--t-surface", c.surface);
    r.setProperty("--t-surface2", c.surface2);
    r.setProperty("--t-line", c.line);
    r.setProperty("--t-text", c.text);
    r.setProperty("--t-muted", c.muted);
    r.setProperty("--t-primary", c.primary);
    r.setProperty("--t-primary-text", c.primaryText);
    r.setProperty("--t-accent", c.accent);
    r.setProperty("--t-success", c.success);
    r.setProperty("--t-danger", c.danger);
    r.setProperty("--t-display", FONT_VAR[theme.font]);
    r.setProperty("--t-bg-image", theme.bgImage);
    r.setProperty("--t-bg-size", theme.bgSize ?? "auto");
    document.documentElement.style.colorScheme = theme.id === "zen" ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", c.bg);
  }, [theme]);

  useEffect(() => {
    if (!hydrated) return;
    if (!onboarded && pathname !== "/onboarding") router.replace("/onboarding");
  }, [hydrated, onboarded, pathname, router]);

  useEffect(() => {
    if (!celebrate) return;
    import("canvas-confetti").then(({ default: confetti }) => {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.7 },
        colors: [theme.colors.primary, theme.colors.accent, "#ffffff"],
        disableForReducedMotion: true,
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrate]);

  if (!hydrated || (!onboarded && pathname !== "/onboarding")) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="text-center">
          <div className="animate-float text-6xl">⚔️</div>
          <p className="mt-4 font-display text-3xl tracking-wide text-primary">GrindQuest</p>
          <p className="mt-1 text-sm text-muted">Loading your save…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppShell>{children}</AppShell>
      <Toasts />
      <CloudSync />
    </>
  );
}
