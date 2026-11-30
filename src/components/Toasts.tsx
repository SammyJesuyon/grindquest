"use client";
import { useUi } from "@/lib/ui";

export default function Toasts() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center gap-2 px-3 pt-[max(env(safe-area-inset-top),0.75rem)]">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={`pointer-events-auto animate-rise card flex w-full max-w-md items-center gap-3 px-4 py-3 text-left shadow-2xl ${t.tone === "epic" ? "glow" : ""}`}
        >
          <span className="animate-pop text-2xl">{t.icon}</span>
          <span className="min-w-0">
            <span className="block font-bold leading-tight">{t.title}</span>
            {t.body && <span className="block text-sm text-muted">{t.body}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}
