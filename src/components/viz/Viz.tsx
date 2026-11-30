"use client";
import { useEffect, useRef, useState } from "react";
import type { VizId } from "@/content/stories";

/** setInterval that always calls the latest callback. */
function useInterval(fn: () => void, ms: number, on = true) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms, on]);
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

function Chip({ on, onClick, children }: { on?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${on ? "bg-primary text-on-primary" : "bg-surface2"}`}>
      {children}
    </button>
  );
}

function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: "good" | "bad" }) {
  return (
    <div className="rounded-xl bg-surface2 px-3 py-2 text-center">
      <div className={`font-display text-xl ${tone === "good" ? "text-success" : tone === "bad" ? "text-danger" : ""}`}>{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

/* ───────────── Big-O growth race ───────────── */
function BigO() {
  const [n, setN] = useState(10);
  const rows = [
    { label: "O(1)", f: () => 1, who: "🚀" },
    { label: "O(log n)", f: (x: number) => Math.max(1, Math.log2(x)), who: "🐇" },
    { label: "O(n)", f: (x: number) => x, who: "🚲" },
    { label: "O(n log n)", f: (x: number) => x * Math.max(1, Math.log2(x)), who: "🚶" },
    { label: "O(n²)", f: (x: number) => x * x, who: "🐌" },
  ];
  const max = n * n;
  const human = (ops: number) => {
    const s = ops * 0.001; // 1 op = 1ms
    if (s < 1) return `${Math.round(s * 1000)} ms`;
    if (s < 60) return `${s.toFixed(1)} s`;
    if (s < 3600) return `${(s / 60).toFixed(1)} min`;
    return `${(s / 3600).toFixed(1)} h`;
  };
  return (
    <div>
      <label className="flex items-center gap-3 text-sm font-bold">
        n = <span className="font-display text-2xl text-primary">{n}</span>
        <input type="range" min={1} max={2000} value={n} onChange={(e) => setN(+e.target.value)} className="flex-1 accent-[var(--t-primary)]" />
      </label>
      <div className="mt-4 space-y-3">
        {rows.map((r) => {
          const ops = r.f(n);
          return (
            <div key={r.label}>
              <div className="flex justify-between text-xs">
                <span className="font-bold">{r.label}</span>
                <span className="text-muted">
                  {Math.round(ops).toLocaleString()} ops · {human(ops)}
                </span>
              </div>
              <div className="relative mt-1 h-7 rounded-full bg-surface2">
                <div className="h-full rounded-full bg-primary/70 transition-all duration-300" style={{ width: `${Math.max(3, (ops / max) * 100)}%` }} />
                <span className="absolute top-0.5 text-lg transition-all duration-300" style={{ left: `calc(${Math.max(3, (ops / max) * 100)}% - 22px)` }}>
                  {r.who}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">If 1 operation took 1 ms. Slide n to 2000: O(n²) needs over an hour while O(log n) finishes in 11 ms.</p>
    </div>
  );
}

/* ───────────── Latency in human time ───────────── */
function Latency() {
  const rows = [
    { what: "L1 cache", ns: 1, human: "1 second", e: "⚡", feel: "a heartbeat" },
    { what: "RAM", ns: 100, human: "1.7 minutes", e: "🧠", feel: "making toast" },
    { what: "SSD read", ns: 100_000, human: "1.2 days", e: "💾", feel: "a long weekend" },
    { what: "Same-datacenter round trip", ns: 500_000, human: "5.8 days", e: "🏢", feel: "a week off" },
    { what: "Hard-disk seek", ns: 10_000_000, human: "3.8 months", e: "💿", feel: "a whole season" },
    { what: "US ↔ Europe round trip", ns: 150_000_000, human: "4.8 years", e: "🌍", feel: "a university degree" },
  ];
  const [shown, setShown] = useState(1);
  const max = Math.log10(150_000_000);
  return (
    <div>
      <p className="text-sm text-muted">Pretend 1 nanosecond is 1 second. Tap to go further from the CPU.</p>
      <div className="mt-3 space-y-2.5">
        {rows.slice(0, shown).map((r) => (
          <div key={r.what} className="animate-rise">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-bold">
                {r.e} {r.what}
              </span>
              <span className="font-display text-primary">{r.human}</span>
            </div>
            <div className="mt-1 h-2.5 rounded-full bg-surface2">
              <div className="grow-bar h-full rounded-full bg-accent" style={{ width: `${Math.max(4, (Math.log10(r.ns) / max) * 100)}%` }} />
            </div>
            <div className="text-xs text-muted">≈ {r.feel} (log scale)</div>
          </div>
        ))}
      </div>
      {shown < rows.length ? (
        <button className="btn btn-primary mt-4 w-full" onClick={() => setShown(shown + 1)}>
          Go further → {rows[shown].e}
        </button>
      ) : (
        <p className="mt-4 rounded-xl bg-surface2 p-3 text-sm">🎯 Lesson: keep data close. Memory beats disk, and the same region beats another continent.</p>
      )}
    </div>
  );
}

/* ───────────── Binary search guessing game ───────────── */
function BinarySearch() {
  const [secret, setSecret] = useState(() => 1 + Math.floor(Math.random() * 100));
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(100);
  const [guesses, setGuesses] = useState<number[]>([]);
  const [bot, setBot] = useState(false);
  const won = guesses.includes(secret);

  const guess = (g: number) => {
    if (won || g < lo || g > hi) return;
    setGuesses((x) => [...x, g]);
    if (g < secret) setLo(g + 1);
    else if (g > secret) setHi(g - 1);
  };
  useInterval(() => guess(Math.floor((lo + hi) / 2)), 700, bot && !won);
  const reset = (withBot: boolean) => {
    setSecret(1 + Math.floor(Math.random() * 100));
    setLo(1);
    setHi(100);
    setGuesses([]);
    setBot(withBot);
  };
  const last = guesses[guesses.length - 1];

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span>
          I picked 1–100. Guesses: <b className="font-display text-lg text-primary">{guesses.length}</b>
        </span>
        <span className="text-muted">Binary search needs ≤ 7</span>
      </div>
      <div className="mt-2 h-6 text-center text-sm font-bold">
        {won ? (
          <span className="text-success">🎉 Found {secret} in {guesses.length}!</span>
        ) : last !== undefined ? (
          <span>{last < secret ? `${last} is too low ⬆️` : `${last} is too high ⬇️`}</span>
        ) : (
          "Tap a number. Tip: start in the middle."
        )}
      </div>
      <div className="mt-2 grid grid-cols-10 gap-1">
        {Array.from({ length: 100 }, (_, i) => i + 1).map((v) => {
          const out = v < lo || v > hi;
          const hit = won && v === secret;
          return (
            <button
              key={v}
              onClick={() => guess(v)}
              className={`aspect-square rounded text-[10px] font-bold transition-all duration-300 ${
                hit ? "animate-pop bg-success text-black" : out ? "scale-75 bg-surface2 opacity-25" : guesses.includes(v) ? "bg-accent text-black" : "bg-surface2 hover:bg-primary hover:text-on-primary"
              }`}
            >
              {v}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-ghost flex-1 py-2 text-sm" onClick={() => reset(false)}>
          New number
        </button>
        <button className="btn btn-primary flex-1 py-2 text-sm" onClick={() => reset(true)}>
          🤖 Watch the bot
        </button>
      </div>
    </div>
  );
}

/* ───────────── Load balancer ───────────── */
type Req = { id: number; server: number; left: number };
function LoadBalancer() {
  const [algo, setAlgo] = useState<"rr" | "lc">("rr");
  const [down, setDown] = useState<boolean[]>([false, false, false]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [served, setServed] = useState([0, 0, 0]);
  const [dropped, setDropped] = useState(0);
  const [flying, setFlying] = useState<{ id: number; server: number }[]>([]);
  const seq = useRef(0);
  const rr = useRef(0);

  useInterval(() => {
    const id = ++seq.current;
    const alive = [0, 1, 2].filter((i) => !down[i]);
    const remaining = reqs.map((r) => ({ ...r, left: r.left - 1 })).filter((r) => r.left > 0 && !down[r.server]);
    if (!alive.length) {
      setDropped((d) => d + 1);
      setReqs(remaining);
      return;
    }
    let server: number;
    if (algo === "rr") {
      server = alive[rr.current++ % alive.length];
    } else {
      const load = (i: number) => remaining.filter((r) => r.server === i).length;
      server = alive.reduce((a, b) => (load(b) < load(a) ? b : a));
    }
    const slow = id % 5 === 0;
    setReqs([...remaining, { id, server, left: slow ? 14 : 2 + (id % 3) }]);
    setServed((s) => s.map((v, i) => (i === server ? v + 1 : v)));
    setFlying((f) => [...f.slice(-6), { id, server }]);
  }, 450);

  const xs = [60, 160, 260];
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Chip on={algo === "rr"} onClick={() => setAlgo("rr")}>
          Round robin
        </Chip>
        <Chip on={algo === "lc"} onClick={() => setAlgo("lc")}>
          Least connections
        </Chip>
      </div>
      <svg viewBox="0 0 320 190" className="mt-2 w-full">
        <text x="160" y="22" textAnchor="middle" fontSize="20">
          👥
        </text>
        <line x1="160" y1="30" x2="160" y2="52" stroke="var(--t-line)" strokeWidth="2" />
        <rect x="120" y="52" width="80" height="28" rx="8" fill="var(--t-primary)" />
        <text x="160" y="71" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--t-primary-text)">
          LOAD BALANCER
        </text>
        {xs.map((x, i) => (
          <line key={i} x1="160" y1="80" x2={x} y2="125" stroke={down[i] ? "var(--t-danger)" : "var(--t-line)"} strokeWidth="2" strokeDasharray={down[i] ? "4 4" : undefined} />
        ))}
        {flying.map((f) => (
          <circle key={f.id} r="5" fill="var(--t-accent)">
            <animateMotion dur="0.4s" fill="freeze" path={`M160,80 L${xs[f.server]},125`} />
          </circle>
        ))}
        {xs.map((x, i) => {
          const active = reqs.filter((r) => r.server === i).length;
          return (
            <g key={i} onClick={() => setDown((d) => d.map((v, j) => (j === i ? !v : v)))} style={{ cursor: "pointer" }}>
              <rect x={x - 42} y="125" width="84" height="56" rx="10" fill="var(--t-surface2)" stroke={down[i] ? "var(--t-danger)" : active > 4 ? "var(--t-accent)" : "var(--t-line)"} strokeWidth="2" />
              <text x={x} y="146" textAnchor="middle" fontSize="16">
                {down[i] ? "💀" : active > 4 ? "🥵" : "🖥️"}
              </text>
              <text x={x} y="162" textAnchor="middle" fontSize="10" fill="var(--t-text)">
                {down[i] ? "DOWN" : `${active} active`}
              </text>
              <text x={x} y="175" textAnchor="middle" fontSize="9" fill="var(--t-muted)">
                {served[i]} served
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-xs text-muted">
        Every 5th request is slow. Tap a server to kill or revive it: health checks route around it.
        {dropped > 0 && <span className="text-danger"> {dropped} requests dropped with every server down!</span>}
      </p>
    </div>
  );
}

/* ───────────── Cache lab ───────────── */
const FOODS = ["🥛", "🍞", "🧀", "🥚", "🍎", "🥩"];
function CacheLab() {
  const [cache, setCache] = useState<string[]>([]); // most recent last
  const [stats, setStats] = useState({ hits: 0, misses: 0, ms: 0 });
  const [last, setLast] = useState<{ item: string; hit: boolean; evicted?: string } | null>(null);
  const [auto, setAuto] = useState(false);
  const tick = useRef(0);
  const SIZE = 3;

  const get = (item: string) => {
    const hit = cache.includes(item);
    let evicted: string | undefined;
    let next = cache.filter((c) => c !== item);
    if (!hit && next.length >= SIZE) {
      evicted = next[0];
      next = next.slice(1);
    }
    setCache([...next, item]);
    setStats((s) => ({ hits: s.hits + (hit ? 1 : 0), misses: s.misses + (hit ? 0 : 1), ms: s.ms + (hit ? 2 : 80) }));
    setLast({ item, hit, evicted });
  };
  // Skewed traffic: milk and bread are popular.
  useInterval(() => {
    const t = ++tick.current;
    const r = hash("k" + t);
    get(r < 0.45 ? "🥛" : r < 0.75 ? "🍞" : FOODS[2 + Math.floor(hash("j" + t) * 4)]);
  }, 600, auto);

  const total = stats.hits + stats.misses;
  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
        <div className="rounded-xl border-2 border-dashed border-line p-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted">🧊 Cache (fridge) · 2 ms</div>
          <div className="mt-1 flex min-h-10 justify-center gap-1 text-2xl">
            {cache.map((c, i) => (
              <span key={c} className={last?.item === c ? "animate-pop" : ""} title={i === 0 ? "least recently used" : ""}>
                {c}
              </span>
            ))}
          </div>
          <div className="text-[10px] text-muted">← LRU · MRU →</div>
        </div>
        <div className="text-xl">⇄</div>
        <div className="rounded-xl bg-surface2 p-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted">🏪 Database (shop) · 80 ms</div>
          <div className="mt-1 text-lg">{FOODS.join("")}</div>
        </div>
      </div>
      <div className="mt-2 h-6 text-center text-sm font-bold">
        {last &&
          (last.hit ? (
            <span className="text-success">HIT {last.item} from the fridge ⚡ 2 ms</span>
          ) : (
            <span className="text-danger">
              MISS {last.item}: trip to the shop 🐢 80 ms{last.evicted ? `, evicted ${last.evicted}` : ""}
            </span>
          ))}
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {FOODS.map((f) => (
          <button key={f} onClick={() => get(f)} className="rounded-xl bg-surface2 p-2 text-2xl transition active:scale-90">
            {f}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Hit rate" value={total ? `${Math.round((stats.hits / total) * 100)}%` : "–"} tone="good" />
        <Stat label="Avg latency" value={total ? `${Math.round(stats.ms / total)} ms` : "–"} />
        <Stat label="Misses" value={stats.misses} tone="bad" />
      </div>
      <button className="btn btn-ghost mt-3 w-full py-2 text-sm" onClick={() => setAuto(!auto)}>
        {auto ? "⏸ Stop traffic" : "▶ Simulate real traffic (milk & bread are popular)"}
      </button>
    </div>
  );
}

/* ───────────── Queue rush ───────────── */
function QueueRush() {
  const [queue, setQueue] = useState(0);
  const [workers, setWorkers] = useState(2);
  const [rate, setRate] = useState(2);
  const [done, setDone] = useState(0);
  useInterval(() => {
    const processed = Math.min(queue + rate, workers);
    setQueue((q) => Math.max(0, q + rate - workers));
    setDone((d) => d + processed);
  }, 600);
  const wait = workers ? (queue / workers) * 0.6 : Infinity;
  return (
    <div>
      <div className="flex items-center gap-2 text-2xl">
        <span title="producers">🧑‍💻</span>
        <span className="text-sm text-muted">→</span>
        <div className="flex min-h-12 flex-1 flex-wrap items-center gap-0.5 rounded-xl bg-surface2 p-2">
          {Array.from({ length: Math.min(queue, 40) }, (_, i) => (
            <span key={i} className="text-sm">
              🧾
            </span>
          ))}
          {queue > 40 && <span className="text-xs font-bold">+{queue - 40}</span>}
          {queue === 0 && <span className="text-xs text-muted">queue empty</span>}
        </div>
        <span className="text-sm text-muted">→</span>
        <div className="flex flex-col text-base leading-none">
          {Array.from({ length: workers }, (_, i) => (
            <span key={i} className={queue ? "animate-wobble" : ""}>
              👷
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <label>
          Incoming / tick: <b>{rate}</b>
          <input type="range" min={0} max={6} value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full accent-[var(--t-primary)]" />
        </label>
        <label>
          Workers: <b>{workers}</b>
          <input type="range" min={1} max={6} value={workers} onChange={(e) => setWorkers(+e.target.value)} className="w-full accent-[var(--t-primary)]" />
        </label>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Queued" value={queue} tone={queue > 20 ? "bad" : undefined} />
        <Stat label="Wait" value={wait === Infinity ? "∞" : `${wait.toFixed(1)} s`} />
        <Stat label="Done" value={done} tone="good" />
      </div>
      <button className="btn btn-primary mt-3 w-full py-2 text-sm" onClick={() => setQueue((q) => q + 25)}>
        💥 Traffic spike (+25)
      </button>
      <p className="mt-2 text-xs text-muted">The spike doesn&apos;t crash anything: the queue just grows. When incoming &gt; workers it grows forever, so scale workers on queue depth.</p>
    </div>
  );
}

/* ───────────── Token bucket ───────────── */
function TokenBucket() {
  const CAP = 5;
  const [tokens, setTokens] = useState(CAP);
  const [log, setLog] = useState<{ id: number; ok: boolean }[]>([]);
  const seq = useRef(0);
  useInterval(() => setTokens((t) => Math.min(CAP, t + 1)), 1000);
  const send = (n = 1) => {
    let t = tokens;
    const out: { id: number; ok: boolean }[] = [];
    for (let i = 0; i < n; i++) {
      const ok = t > 0;
      if (ok) t--;
      out.push({ id: ++seq.current, ok });
    }
    setTokens(t);
    setLog((l) => [...out.reverse(), ...l].slice(0, 12));
  };
  const blocked = log.filter((l) => !l.ok).length;
  return (
    <div>
      <div className="flex items-end gap-4">
        <div className="relative h-28 w-24 overflow-hidden rounded-b-3xl border-4 border-t-0 border-line">
          <div className="absolute inset-x-0 bottom-0 bg-accent/30 transition-all duration-500" style={{ height: `${(tokens / CAP) * 100}%` }} />
          <div className="absolute inset-0 flex flex-col-reverse items-center gap-0.5 p-1 text-lg">
            {Array.from({ length: tokens }, (_, i) => (
              <span key={i} className="animate-pop leading-none">
                🪙
              </span>
            ))}
          </div>
        </div>
        <div className="flex-1 text-sm">
          <div>
            <b className="font-display text-2xl text-primary">{tokens}</b> / {CAP} tokens
          </div>
          <div className="text-muted">+1 token every second</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {log.map((l) => (
              <span key={l.id} className={`animate-pop rounded px-1.5 py-0.5 text-[10px] font-bold ${l.ok ? "bg-success/20 text-success" : "bg-danger/20 text-danger"}`}>
                {l.ok ? "200" : "429"}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-primary flex-1 py-2 text-sm" onClick={() => send(1)}>
          📨 Send request
        </button>
        <button className="btn btn-ghost flex-1 py-2 text-sm" onClick={() => send(10)}>
          🤖 Bot spam ×10
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">
        A burst up to 5 is fine; a flood gets <b>429 Too Many Requests</b>
        {blocked > 0 ? ` (${blocked} blocked so far)` : ""}. Wait a few seconds and the bucket refills.
      </p>
    </div>
  );
}

/* ───────────── Consistent hashing ring ───────────── */
const KEYS = Array.from({ length: 30 }, (_, i) => `user${i}`);
const SERVER_NAMES = ["A", "B", "C", "D", "E", "F", "G"];
const COLORS = ["#ff5d73", "#4cc9f0", "#ffd166", "#06d6a0", "#b388ff", "#ff9f1c", "#f15bb5"];
function HashRing() {
  const [count, setCount] = useState(3);
  const [moved, setMoved] = useState<{ ring: number; mod: number; keys: string[] } | null>(null);
  const servers = SERVER_NAMES.slice(0, count).map((n, i) => ({ n, i, pos: hash("srv-" + n) }));
  const ownerOf = (k: string, list: typeof servers) => {
    const p = hash(k);
    const sorted = [...list].sort((a, b) => a.pos - b.pos);
    return (sorted.find((s) => s.pos >= p) ?? sorted[0]).i;
  };
  const change = (next: number) => {
    if (next < 2 || next > SERVER_NAMES.length) return;
    const nextServers = SERVER_NAMES.slice(0, next).map((n, i) => ({ n, i, pos: hash("srv-" + n) }));
    const keys = KEYS.filter((k) => ownerOf(k, servers) !== ownerOf(k, nextServers));
    const mod = KEYS.filter((k) => Math.floor(hash(k) * 1e6) % count !== Math.floor(hash(k) * 1e6) % next).length;
    setMoved({ ring: keys.length, mod, keys });
    setCount(next);
  };
  const xy = (p: number, r: number) => [110 + r * Math.sin(p * 2 * Math.PI), 110 - r * Math.cos(p * 2 * Math.PI)];
  return (
    <div>
      <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-64">
        <circle cx="110" cy="110" r="80" fill="none" stroke="var(--t-line)" strokeWidth="3" />
        {KEYS.map((k) => {
          const [x, y] = xy(hash(k), 80);
          const o = ownerOf(k, servers);
          const m = moved?.keys.includes(k);
          return <circle key={k} cx={x} cy={y} r={m ? 6 : 4} fill={COLORS[o]} stroke={m ? "white" : "none"} strokeWidth="1.5" style={{ transition: "all .4s" }} />;
        })}
        {servers.map((s) => {
          const [x, y] = xy(s.pos, 100);
          return (
            <g key={s.n} className="animate-pop">
              <circle cx={x} cy={y} r="11" fill={COLORS[s.i]} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#000">
                {s.n}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex gap-2">
        <button className="btn btn-ghost flex-1 py-2 text-sm" disabled={count <= 2} onClick={() => change(count - 1)}>
          ➖ Remove server
        </button>
        <button className="btn btn-primary flex-1 py-2 text-sm" disabled={count >= SERVER_NAMES.length} onClick={() => change(count + 1)}>
          ➕ Add server
        </button>
      </div>
      {moved && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="Keys moved (ring)" value={`${moved.ring}/30`} tone="good" />
          <Stat label="With hash mod N" value={`${moved.mod}/30`} tone="bad" />
        </div>
      )}
      <p className="mt-2 text-xs text-muted">Each key belongs to the next server clockwise. Moved keys are outlined. With mod N almost every key moves, and every cache misses at once.</p>
    </div>
  );
}

/* ───────────── CAP partition ───────────── */
function Cap() {
  const [mode, setMode] = useState<"CP" | "AP">("CP");
  const [cut, setCut] = useState(false);
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [msg, setMsg] = useState("Write to Shop A, read from Shop B.");
  const write = () => {
    if (cut && mode === "CP") return setMsg("❌ Write refused: can't reach Shop B to agree. Consistent, but unavailable.");
    const v = a + 1;
    setA(v);
    if (!cut) {
      setB(v);
      setMsg(`✅ Stock set to ${v} in both shops.`);
    } else setMsg(`✅ Shop A accepted stock = ${v}. Shop B never heard about it…`);
  };
  const read = () => {
    if (cut && mode === "CP") return setMsg("❌ Shop B refuses to answer: it might be stale. (Error / timeout)");
    setMsg(b === a ? `✅ Shop B says ${b}. Correct.` : `⚠️ Shop B says ${b}, but the truth is ${a}. Available, but stale!`);
  };
  const heal = () => {
    setCut(!cut);
    if (cut) {
      setB(a);
      setMsg("🔧 Line restored. Shops sync up again.");
    } else setMsg("✂️ Phone line cut! Now choose: refuse (CP) or answer anyway (AP)?");
  };
  return (
    <div>
      <div className="flex gap-2">
        <Chip on={mode === "CP"} onClick={() => setMode("CP")}>
          CP: refuse when unsure
        </Chip>
        <Chip on={mode === "AP"} onClick={() => setMode("AP")}>
          AP: always answer
        </Chip>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <div className="flex-1 rounded-xl bg-surface2 p-3 text-center">
          <div className="text-3xl">🏪</div>
          <div className="text-xs font-bold">Shop A</div>
          <div className="font-display text-2xl text-primary">{a}</div>
        </div>
        <button onClick={heal} className={`flex-1 text-center text-2xl ${cut ? "animate-shake" : ""}`} aria-label="toggle partition">
          {cut ? "📞 ✂️ 📞" : "📞───📞"}
          <div className="text-[10px] font-bold text-muted">{cut ? "tap to repair" : "tap to cut"}</div>
        </button>
        <div className="flex-1 rounded-xl bg-surface2 p-3 text-center">
          <div className="text-3xl">🏬</div>
          <div className="text-xs font-bold">Shop B</div>
          <div className={`font-display text-2xl ${b !== a ? "text-danger" : "text-primary"}`}>{b}</div>
        </div>
      </div>
      <div className="mt-3 min-h-10 rounded-xl bg-surface2 p-2 text-center text-sm">{msg}</div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-primary flex-1 py-2 text-sm" onClick={write}>
          ✍️ Write at A
        </button>
        <button className="btn btn-ghost flex-1 py-2 text-sm" onClick={read}>
          👀 Read at B
        </button>
      </div>
    </div>
  );
}

/* ───────────── Replication & failover ───────────── */
function Replication() {
  const [nodes, setNodes] = useState([
    { v: 0, alive: true },
    { v: 0, alive: true },
    { v: 0, alive: true },
  ]);
  const [leader, setLeader] = useState(0);
  const [lag, setLag] = useState(true);
  const [msg, setMsg] = useState("Writes go to the 👑 leader, then copy to followers.");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nodesRef = useRef(nodes);
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const write = () => {
    if (!nodes[leader].alive) return setMsg("No leader! Wait for the election.");
    const v = nodes[leader].v + 1;
    setNodes((n) => n.map((x, i) => (i === leader ? { ...x, v } : x)));
    setMsg(`Leader wrote v${v}. Copying to followers…`);
    [0, 1, 2]
      .filter((i) => i !== leader)
      .forEach((i, k) => later(() => setNodes((n) => n.map((x, j) => (j === i && x.alive ? { ...x, v: Math.max(x.v, v) } : x))), lag ? 1800 + k * 900 : 150));
  };
  const readFollower = () => {
    const f = [0, 1, 2].find((i) => i !== leader && nodes[i].alive);
    if (f === undefined) return;
    const lv = nodes[leader].v;
    setMsg(nodes[f].v < lv ? `⚠️ Follower returned v${nodes[f].v}, leader has v${lv}. That's replication lag!` : `✅ Follower is up to date (v${nodes[f].v}).`);
  };
  const kill = () => {
    setNodes((n) => n.map((x, i) => (i === leader ? { ...x, alive: false } : x)));
    setMsg("💀 Leader crashed! Followers start an election…");
    later(() => {
      const n = nodesRef.current;
      const cand = [0, 1, 2].filter((i) => n[i].alive).sort((x, y) => n[y].v - n[x].v)[0];
      if (cand === undefined) return;
      setLeader(cand);
      setMsg(`👑 Node ${cand + 1} won the election (most up-to-date). Any unreplicated writes were lost.`);
    }, 1500);
  };
  const reviveAll = () => {
    setNodes((n) => n.map(() => ({ v: Math.max(...n.map((y) => y.v)), alive: true })));
    setMsg("All nodes back and caught up.");
  };
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {nodes.map((n, i) => (
          <div key={i} className={`rounded-xl p-3 text-center ${i === leader ? "glow bg-surface2" : "bg-surface2"} ${n.alive ? "" : "opacity-40"}`}>
            <div className="text-2xl">{!n.alive ? "💀" : i === leader ? "👑" : "📗"}</div>
            <div className="text-[10px] font-bold uppercase text-muted">{i === leader ? "leader" : "follower"}</div>
            <div className={`font-display text-xl ${n.v < nodes[leader].v ? "text-danger" : "text-primary"}`}>v{n.v}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 min-h-10 rounded-xl bg-surface2 p-2 text-center text-sm">{msg}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="btn btn-primary py-2 text-sm" onClick={write}>
          ✍️ Write
        </button>
        <button className="btn btn-ghost py-2 text-sm" onClick={readFollower}>
          👀 Read follower
        </button>
        <button className="btn btn-ghost py-2 text-sm" onClick={kill} disabled={!nodes[leader].alive}>
          💥 Kill leader
        </button>
        <button className="btn btn-ghost py-2 text-sm" onClick={reviveAll}>
          ♻️ Revive all
        </button>
      </div>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={lag} onChange={(e) => setLag(e.target.checked)} /> Async replication (slow copies)
      </label>
    </div>
  );
}

/* ───────────── Race condition ───────────── */
type Op = { t: 0 | 1; kind: "read" | "write" };
function Race() {
  const [locked, setLocked] = useState(false);
  const [state, setState] = useState({ counter: 0, reg: [0, 0], step: 0, log: [] as string[] });
  const [running, setRunning] = useState(false);
  // Each thread does 5 × (read, write+1). Without a lock they interleave badly.
  const schedule: Op[] = [];
  for (let i = 0; i < 5; i++) {
    if (locked) {
      schedule.push({ t: 0, kind: "read" }, { t: 0, kind: "write" }, { t: 1, kind: "read" }, { t: 1, kind: "write" });
    } else {
      schedule.push({ t: 0, kind: "read" }, { t: 1, kind: "read" }, { t: 0, kind: "write" }, { t: 1, kind: "write" });
    }
  }
  const done = state.step >= schedule.length;
  useInterval(() => {
    setState((s) => {
      if (s.step >= schedule.length) return s;
      const op = schedule[s.step];
      const reg = [...s.reg];
      let counter = s.counter;
      let line: string;
      const who = op.t === 0 ? "🧵1" : "🧵2";
      if (op.kind === "read") {
        reg[op.t] = counter;
        line = `${who}${locked ? " 🔒" : ""} reads ${counter}`;
      } else {
        counter = reg[op.t] + 1;
        line = `${who} writes ${counter}${locked ? " 🔓" : ""}`;
      }
      return { counter, reg, step: s.step + 1, log: [line, ...s.log].slice(0, 5) };
    });
  }, 350, running && !done);
  const start = (lock: boolean) => {
    setLocked(lock);
    setState({ counter: 0, reg: [0, 0], step: 0, log: [] });
    setRunning(true);
  };
  return (
    <div>
      <p className="text-sm text-muted">Two threads each add 1 to a shared counter 5 times. The answer should be 10.</p>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
        <div className="rounded-xl bg-surface2 p-2">
          <div className="text-2xl">🧵1</div>
          <div className="text-xs text-muted">local: {state.reg[0]}</div>
        </div>
        <div>
          <div className={`font-display text-4xl ${done ? (state.counter === 10 ? "text-success" : "text-danger") : "text-primary"}`}>{state.counter}</div>
          <div className="text-[10px] font-bold uppercase text-muted">counter</div>
        </div>
        <div className="rounded-xl bg-surface2 p-2">
          <div className="text-2xl">🧵2</div>
          <div className="text-xs text-muted">local: {state.reg[1]}</div>
        </div>
      </div>
      <div className="mt-2 min-h-24 rounded-xl bg-surface2 p-2 font-mono text-xs">
        {state.log.map((l, i) => (
          <div key={state.step - i} className={i === 0 ? "animate-rise font-bold" : "opacity-60"}>
            {l}
          </div>
        ))}
        {done && (
          <div className={`mt-1 font-bold ${state.counter === 10 ? "text-success" : "text-danger"}`}>
            {state.counter === 10 ? "✅ 10. The lock made each read+write atomic." : `💥 ${state.counter}, not 10! ${10 - state.counter} updates were lost.`}
          </div>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-ghost flex-1 py-2 text-sm" onClick={() => start(false)}>
          ▶ Run without lock
        </button>
        <button className="btn btn-primary flex-1 py-2 text-sm" onClick={() => start(true)}>
          🔒 Run with lock
        </button>
      </div>
    </div>
  );
}

const MAP: Record<VizId, () => React.ReactElement> = {
  bigo: BigO,
  latency: Latency,
  "binary-search": BinarySearch,
  "load-balancer": LoadBalancer,
  cache: CacheLab,
  queue: QueueRush,
  "token-bucket": TokenBucket,
  "hash-ring": HashRing,
  cap: Cap,
  replication: Replication,
  race: Race,
};

export default function Viz({ id }: { id: VizId }) {
  const C = MAP[id];
  return <C />;
}
