"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { X, Check, ChevronRight } from "lucide-react";
import { getTopic, getTrack, allTopics, tracks } from "@/content";
import { useGame } from "@/lib/store";
import { useStudyTimer, useTheme } from "@/lib/hooks";
import { topicUnlocked } from "@/lib/game";
import Quiz from "./Quiz";
import StoryDeck from "./StoryDeck";
import { Mentor, Ring } from "./ui";

export default function LessonView({ id }: { id: string }) {
  const router = useRouter();
  const theme = useTheme();
  const topic = getTopic(id)!;
  const track = getTrack(topic.trackId)!;
  const progress = useGame((s) => s.topics[id]);
  const topics = useGame((s) => s.topics);
  const placement = useGame((s) => s.placement);
  const completeLesson = useGame((s) => s.completeLesson);
  const completeDrill = useGame((s) => s.completeDrill);
  const [phase, setPhase] = useState<"read" | "quiz" | "result">("read");
  const [score, setScore] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [classic, setClassic] = useState(false);
  useStudyTimer(true);

  const unlocked = topicUnlocked(id, topics, placement);
  useEffect(() => {
    if (location.hash === "#drills") document.getElementById("drills")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const regionIdx = tracks.findIndex((t) => t.id === track.id);
  const nextTopic = allTopics.find((t) => t.trackId === topic.trackId && t.index === topic.index + 1);

  if (!unlocked)
    return (
      <div className="py-16 text-center">
        <div className="text-6xl">🔒</div>
        <h1 className="mt-4 font-display text-2xl">Locked</h1>
        <p className="mt-2 text-muted">Clear the previous {theme.terms.lesson.toLowerCase()} in {track.title} first.</p>
        <Link href="/map" className="btn btn-primary mt-6">
          Back to map
        </Link>
      </div>
    );

  return (
    <div className="py-4">
      <div className="mb-5 flex items-center gap-3">
        <button onClick={() => router.back()} className="rounded-full bg-surface2 p-2" aria-label="Close">
          <X size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-bold uppercase tracking-widest text-primary">
            {track.icon} {theme.regions[regionIdx]} · {theme.terms.lesson}
          </div>
          <div className="truncate font-semibold">{topic.title}</div>
        </div>
        {phase === "read" && (
          <>
            <button className="rounded-full bg-surface2 px-3 py-1.5 text-xs font-bold" onClick={() => setClassic(!classic)}>
              {classic ? "🎴 Cards" : "📖 Full text"}
            </button>
            <button className="rounded-full bg-surface2 px-3 py-1.5 text-xs font-bold" onClick={() => setPhase("quiz")}>
              Skip ⏭
            </button>
          </>
        )}
      </div>

      {phase === "read" && !classic && (
        <>
          <StoryDeck topic={topic} onDone={() => setPhase("quiz")} />
          {progress?.completed && <Drills id={id} onDone={completeDrill} done={progress.drillsDone} />}
        </>
      )}

      {phase === "read" && classic && (
        <div className="animate-rise">
          <h1 className="font-display text-3xl leading-tight tracking-wide md:text-4xl">{topic.title}</h1>
          <p className="mt-1 text-muted">{topic.summary}</p>
          <div className="mt-5">
            <Mentor seed={id} />
          </div>

          <div className="prose-lesson mt-6 flex flex-col gap-4">
            {topic.sections.map((s, i) => (
              <section key={i} className="card p-5">
                <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-sm text-on-primary">{i + 1}</span>
                  {s.heading}
                </h2>
                <p>{s.body}</p>
              </section>
            ))}
          </div>

          <div className="card mt-4 p-5" style={{ borderColor: "color-mix(in srgb, var(--t-accent) 50%, transparent)" }}>
            <h3 className="mb-2 font-bold text-accent">⚡ Key takeaways</h3>
            <ul className="space-y-2">
              {topic.keyPoints.map((k) => (
                <li key={k} className="flex gap-2 text-sm">
                  <Check size={16} className="mt-0.5 shrink-0 text-success" />
                  {k}
                </li>
              ))}
            </ul>
          </div>

          <button className="btn btn-primary mt-6 w-full text-lg" onClick={() => setPhase("quiz")}>
            Begin the {theme.terms.quiz} ⚔️
          </button>

          {progress?.completed && <Drills id={id} onDone={completeDrill} done={progress.drillsDone} />}
        </div>
      )}

      {phase === "quiz" && (
        <Quiz
          key={attempt}
          questions={topic.quiz}
          seed={id + attempt}
          onFinish={(sc) => {
            setScore(sc);
            completeLesson(id, sc);
            setPhase("result");
          }}
        />
      )}

      {phase === "result" && (
        <div className="animate-rise text-center">
          <div className="mt-4 flex justify-center">
            <Ring value={score} size={150}>
              <div>
                <div className="font-display text-4xl">{Math.round(score * 100)}%</div>
                <div className="text-xs text-muted">score</div>
              </div>
            </Ring>
          </div>
          <h2 className="mt-4 font-display text-3xl">{score >= 1 ? "Flawless victory! ⭐" : score >= 0.75 ? `${theme.terms.lesson} cleared!` : "Not yet…"}</h2>
          <div className="mx-auto mt-4 max-w-md text-left">
            <Mentor kind={score >= 0.75 ? "complete" : "wrong"} seed={id + score} />
          </div>
          {score >= 0.75 && (
            <p className="mt-4 text-sm text-muted">🧠 {topic.flashcards.length} flashcards added to {theme.terms.review}. They come back on a spaced schedule.</p>
          )}
          <div className="mx-auto mt-6 flex max-w-md flex-col gap-2">
            {score < 0.75 ? (
              <>
                <button className="btn btn-primary" onClick={() => (setAttempt((a) => a + 1), setPhase("quiz"))}>
                  Retry {theme.terms.quiz}
                </button>
                <button className="btn btn-ghost" onClick={() => setPhase("read")}>
                  Re-read {theme.terms.lesson.toLowerCase()}
                </button>
              </>
            ) : (
              <>
                {nextTopic && (
                  <Link href={`/learn/${nextTopic.id}`} className="btn btn-primary">
                    Next: {nextTopic.title} <ChevronRight size={18} />
                  </Link>
                )}
                <Link href="/" className="btn btn-ghost">
                  Back to home
                </Link>
              </>
            )}
          </div>
          {score >= 0.75 && <Drills id={id} onDone={completeDrill} done={useGame.getState().topics[id]?.drillsDone ?? []} />}
        </div>
      )}
    </div>
  );
}

function Drills({ id, done, onDone }: { id: string; done: number[]; onDone: (id: string, i: number) => void }) {
  const topic = getTopic(id)!;
  const live = useGame((s) => s.topics[id]?.drillsDone) ?? done;
  return (
    <div id="drills" className="mt-8 text-left">
      <h3 className="font-display text-xl">⚒️ Practice drills</h3>
      <p className="text-sm text-muted">Real practice is what turns knowledge into skill. Do these outside the app, then claim them here. Minutes count toward your daily goal.</p>
      <div className="mt-3 flex flex-col gap-2">
        {topic.drills.map((d, i) => {
          const isDone = live.includes(i);
          return (
            <div key={i} className="card flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className={`text-sm font-medium ${isDone ? "text-muted line-through" : ""}`}>{d.task}</div>
                <div className="text-xs text-muted">~{d.minutes} min</div>
              </div>
              <button className="btn btn-primary px-3 py-2 text-sm" disabled={isDone} onClick={() => onDone(id, i)}>
                {isDone ? "Done ✓" : "I did it"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
