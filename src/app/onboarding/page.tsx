"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { placementQuestions, tracks } from "@/content";
import { useGame } from "@/lib/store";
import { useTheme } from "@/lib/hooks";
import { dayKey, fmtDate, fmtDuration, mastery, placementLabel, projection, shuffledOrder } from "@/lib/game";
import type { Experience } from "@/lib/types";
import ThemePicker from "@/components/ThemePicker";
import AuthPanel from "@/components/AuthPanel";
import { cloudEnabled } from "@/lib/supabase";
import { Bar } from "@/components/ui";

const EXPERIENCE: { id: Experience; label: string; sub: string }[] = [
  { id: "new", label: "Brand new", sub: "Learning to code / first steps" },
  { id: "student", label: "CS student / bootcamp", sub: "Know the basics, never shipped at scale" },
  { id: "junior", label: "Junior engineer (0–2 yrs)", sub: "Shipping features at work" },
  { id: "mid", label: "Mid-level (2–5 yrs)", sub: "Own services, want senior interviews" },
  { id: "senior", label: "Senior+", sub: "Sharpening for staff-level / FAANG loops" },
];

const MINUTES = [15, 30, 45, 60, 90, 120];

export default function Onboarding() {
  const router = useRouter();
  const theme = useTheme();
  const complete = useGame((s) => s.completeOnboarding);
  const themeId = useGame((s) => s.themeId);
  const onboarded = useGame((s) => s.onboarded);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [experience, setExperience] = useState<Experience>("student");
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [qi, setQi] = useState(0);
  const [minutes, setMinutes] = useState(30);
  const [showSignIn, setShowSignIn] = useState(false);

  const placement = useMemo(() => {
    const out: Record<string, number> = {};
    for (const t of tracks) {
      const qs = placementQuestions.filter((q) => q.trackId === t.id);
      out[t.id] = qs.filter((q) => answers[q.id] === q.answer).length / qs.length;
    }
    return out;
  }, [answers]);

  const m = mastery(placement, {}, {});
  const today = dayKey();

  useEffect(() => {
    if (onboarded) router.replace("/");
  }, [onboarded, router]);
  if (onboarded) return null;

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));
  const steps = 6;

  return (
    <div className="mx-auto max-w-xl py-6">
      <div className="mb-6 flex items-center gap-3">
        {step > 0 ? (
          <button onClick={back} className="rounded-full bg-surface2 p-2" aria-label="Back">
            <ChevronLeft size={18} />
          </button>
        ) : (
          <span className="w-9" />
        )}
        <Bar value={(step + 1) / steps} className="flex-1" />
      </div>

      {step === 0 && (
        <div className="animate-rise text-center">
          <div className="animate-float text-7xl">⚔️</div>
          <h1 className="mt-4 font-display text-5xl tracking-wide text-primary">GrindQuest</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted">
            Grind system design & software engineering like an RPG. Streaks, loot, boss fights, and a world you choose.
          </p>
          <label className="mt-8 block text-left">
            <span className="text-sm font-semibold text-muted">What should we call you?</span>
            <input
              autoFocus
              value={name}
              maxLength={24}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your hero name"
              className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-lg outline-none focus:border-[var(--t-primary)]"
            />
          </label>
          <button className="btn btn-primary mt-5 w-full text-lg" onClick={next}>
            Begin the journey
          </button>
          {cloudEnabled() && (
            <div className="mt-6">
              {showSignIn ? (
                <AuthPanel />
              ) : (
                <button className="text-sm text-muted underline" onClick={() => setShowSignIn(true)}>
                  Already have a cloud save? Sign in
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="animate-rise">
          <h2 className="font-display text-3xl">Choose your world</h2>
          <p className="mb-4 text-sm text-muted">Your world reskins everything: ranks, rewards, bosses, your mentor. Change it anytime.</p>
          <ThemePicker />
          <button className="btn btn-primary sticky bottom-4 mt-5 w-full text-lg" onClick={next}>
            Enter {theme.name} {theme.emoji}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="animate-rise">
          <h2 className="font-display text-3xl">Where are you now?</h2>
          <p className="mb-4 text-sm text-muted">{theme.terms.mentor}: &quot;Be honest. The placement trial will verify.&quot;</p>
          <div className="flex flex-col gap-2">
            {EXPERIENCE.map((e) => (
              <button
                key={e.id}
                onClick={() => setExperience(e.id)}
                className={`card p-4 text-left transition ${experience === e.id ? "glow" : ""}`}
              >
                <div className="font-bold">{e.label}</div>
                <div className="text-sm text-muted">{e.sub}</div>
              </button>
            ))}
          </div>
          <button className="btn btn-primary mt-5 w-full" onClick={next}>
            Take the placement {theme.terms.quiz}
          </button>
        </div>
      )}

      {step === 3 && (
        <Placement
          qi={qi}
          setQi={setQi}
          setAnswers={setAnswers}
          onDone={next}
        />
      )}

      {step === 4 && (
        <div className="animate-rise">
          <h2 className="font-display text-3xl">Daily commitment</h2>
          <p className="mb-4 text-sm text-muted">How long can you train each day? Train that long and finish the day&apos;s tasks (a new lesson + due reviews) to keep your 🔥 streak alive.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MINUTES.map((mm) => {
              const p = projection(m.remainingHours, m.fraction, mm, today);
              return (
                <button key={mm} onClick={() => setMinutes(mm)} className={`card p-4 text-left ${minutes === mm ? "glow" : ""}`}>
                  <div className="font-display text-2xl">{mm} min</div>
                  <div className="text-xs text-muted">Pro in {fmtDuration(p.days)}</div>
                  <div className="text-xs text-muted">Interview-ready in {fmtDuration(p.readyDays)}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted">
            Estimates cover lessons, practice drills and design boss fights, adjusted by your placement. They update daily from your real pace.
          </p>
          <button className="btn btn-primary mt-5 w-full" onClick={next}>
            Lock it in
          </button>
        </div>
      )}

      {step === 5 && (
        <div className="animate-rise text-center">
          <div className="animate-pop text-7xl">{theme.emoji}</div>
          <h2 className="mt-3 font-display text-3xl">Placement complete</h2>
          <p className="mt-2 text-muted">You start as</p>
          <div className="mt-1 font-display text-4xl text-primary">{placementLabel(placement, experience)}</div>
          <div className="card mt-6 p-4 text-left">
            {tracks.map((t) => (
              <div key={t.id} className="mb-2.5 last:mb-0">
                <div className="flex justify-between text-sm">
                  <span>
                    {t.icon} {t.title}
                  </span>
                  <span className="text-muted">{Math.round(placement[t.id] * 100)}%</span>
                </div>
                <Bar value={placement[t.id]} className="mt-1" />
              </div>
            ))}
          </div>
          <div className="card mt-3 p-4">
            <div className="text-sm text-muted">At {minutes} min/day you reach Pro around</div>
            <div className="font-display text-2xl">{fmtDate(projection(m.remainingHours, m.fraction, minutes, today).proDate)}</div>
            <div className="text-xs text-muted">Train more on any day to pull it closer. Your plan targets weak areas first.</div>
          </div>
          <button
            className="btn btn-primary mt-6 w-full text-lg"
            onClick={() => {
              complete({ name: name.trim() || theme.terms.player, themeId, dailyMinutes: minutes, experience, placement });
              router.replace("/");
            }}
          >
            Start training 🔥
          </button>
          <p className="mt-3 text-xs text-muted">Starter pack: 100 🪙 and 1 🧊 streak freeze.</p>
        </div>
      )}
    </div>
  );
}

function Placement({
  qi,
  setQi,
  setAnswers,
  onDone,
}: {
  qi: number;
  setQi: (n: number) => void;
  setAnswers: (f: (a: Record<string, number | null>) => Record<string, number | null>) => void;
  onDone: () => void;
}) {
  const theme = useTheme();
  const q = placementQuestions[qi];
  const order = useMemo(() => shuffledOrder(q.options.length, q.id), [q]);
  const track = tracks.find((t) => t.id === q.trackId)!;
  const pick = (v: number | null) => {
    setAnswers((a) => ({ ...a, [q.id]: v }));
    if (qi + 1 >= placementQuestions.length) onDone();
    else setQi(qi + 1);
  };
  return (
    <div key={q.id} className="animate-rise">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          Placement {theme.terms.quiz} · {qi + 1}/{placementQuestions.length}
        </span>
        <button className="underline" onClick={onDone}>
          Skip test
        </button>
      </div>
      <div className="mt-4 text-xs font-bold uppercase tracking-wider text-primary">
        {track.icon} {track.title}
      </div>
      <h2 className="mt-1 text-xl font-bold leading-snug">{q.q}</h2>
      <div className="mt-5 flex flex-col gap-2">
        {order.map((i) => (
          <button key={i} onClick={() => pick(i)} className="card p-4 text-left font-medium transition hover:border-[var(--t-primary)]">
            {q.options[i]}
          </button>
        ))}
        <button onClick={() => pick(null)} className="mt-1 rounded-2xl p-3 text-sm text-muted underline">
          I don&apos;t know yet
        </button>
      </div>
    </div>
  );
}
