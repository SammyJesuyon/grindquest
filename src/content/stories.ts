/**
 * Story layer for each lesson: a real-world analogy to hook the learner,
 * an emoji per section, and an optional interactive visualization.
 */
export type VizId =
  | "bigo"
  | "latency"
  | "binary-search"
  | "load-balancer"
  | "cache"
  | "queue"
  | "token-bucket"
  | "hash-ring"
  | "cap"
  | "replication"
  | "race";

export type Story = {
  /** Emojis acted out in the hook scene. */
  scene: string[];
  /** "It's like…" headline. */
  analogy: string;
  /** Two short lines that land the analogy. */
  story: string;
  /** One emoji per lesson section. */
  icons: string[];
  viz?: VizId;
};

export const stories: Record<string, Story> = {
  "big-o": {
    scene: ["📚", "🔍", "⏳"],
    analogy: "Finding a friend in a crowd",
    story: "Calling their name works the same for 10 or 10,000 people: O(1). Checking every face one by one gets slower as the crowd grows: O(n).",
    icons: ["📈", "🧮", "💳"],
    viz: "bigo",
  },
  latency: {
    scene: ["⚡", "🐢", "🌍"],
    analogy: "If 1 nanosecond were 1 second…",
    story: "Reading memory is a coffee break. Reading the disk is a long holiday. A round trip across the ocean is years. Speed comes from staying close.",
    icons: ["🪜", "✉️", "🔢"],
    viz: "latency",
  },
  concurrency: {
    scene: ["👩‍🍳", "👨‍🍳", "🍳"],
    analogy: "Two cooks, one frying pan",
    story: "Threads are cooks sharing a kitchen. Without taking turns they grab the same pan and ruin the dish: that's a race condition. A lock is the rule that one cook holds the pan at a time.",
    icons: ["🏭", "🔒", "🔁"],
    viz: "race",
  },
  networking: {
    scene: ["📦", "🚚", "🏠"],
    analogy: "Registered mail vs shouting across the street",
    story: "TCP is registered mail: numbered, tracked, re-sent if lost. UDP is shouting: fast, but some words get lost. DNS is the phone book that turns names into addresses.",
    icons: ["📮", "🔐", "📖"],
  },
  "hashing-two-pointers": {
    scene: ["🧥", "🎟️", "✨"],
    analogy: "A coat check",
    story: "Hand over your coat, get ticket #42. Later the attendant goes straight to hook 42, no searching. That instant lookup is a hash map.",
    icons: ["🗝️", "👉", "🕵️"],
  },
  "window-binary-search": {
    scene: ["📖", "✂️", "🎯"],
    analogy: "Finding a word in a dictionary",
    story: "You don't read page by page. You open the middle, see you went too far, and cut the book in half again. Twenty halvings find any word in a million pages.",
    icons: ["🪟", "🎯", "🐛"],
    viz: "binary-search",
  },
  "trees-graphs": {
    scene: ["🌳", "🗺️", "🧭"],
    analogy: "A family tree and a subway map",
    story: "Trees are family trees: one root, branches down, no loops. Graphs are subway maps: any station can link to any other, and you need a plan to explore without going in circles.",
    icons: ["🌲", "🕸️", "🚇"],
  },
  "dynamic-programming": {
    scene: ["🧗", "📝", "🏔️"],
    analogy: "Climbing stairs with a notebook",
    story: "Counting ways to reach step 50 from scratch takes forever. Write down the answer for each step as you go, and step 50 is just step 49 + step 48. That notebook is DP.",
    icons: ["4️⃣", "🔎", "⛰️"],
  },
  "clean-code-solid": {
    scene: ["🧰", "🏷️", "✨"],
    analogy: "A well-labelled toolbox",
    story: "Each drawer holds one kind of tool and says so on the front. Anyone can find the screwdriver. Messy code is the junk drawer everyone is afraid to open.",
    icons: ["👓", "🧱", "🧲"],
  },
  "design-patterns": {
    scene: ["📐", "🏗️", "🏘️"],
    analogy: "Recipes, not ingredients",
    story: "Chefs don't invent bread from scratch each time; they reuse a proven recipe. Design patterns are proven recipes for common code problems.",
    icons: ["🏭", "🔌", "📣"],
  },
  testing: {
    scene: ["🚗", "🧪", "✅"],
    analogy: "Crash-testing a car",
    story: "Test each part on the bench (unit), then parts together (integration), then a few full test drives (end-to-end). Lots of cheap bench tests, few expensive drives.",
    icons: ["🔺", "🎯", "🔁"],
  },
  "git-ci": {
    scene: ["💾", "🌿", "🚀"],
    analogy: "Save points in a video game",
    story: "Commits are save points. Branches are parallel playthroughs. CI is the referee that checks every save before it joins the main story.",
    icons: ["🌿", "👀", "🚦"],
  },
  "api-styles": {
    scene: ["🍽️", "📜", "🧑‍🍳"],
    analogy: "Ordering at a restaurant",
    story: "REST is a fixed menu. GraphQL is telling the chef exactly what goes on your plate. gRPC is the kitchen's fast internal intercom between chefs.",
    icons: ["📜", "⚡", "🧩"],
  },
  auth: {
    scene: ["🎫", "🛂", "🏟️"],
    analogy: "Wristbands at a festival",
    story: "Check ID once at the gate (authentication), get a wristband (token). Each stage glances at the band to see what you can enter (authorization).",
    icons: ["🎟️", "🔑", "🛡️"],
  },
  "api-design": {
    scene: ["🛎️", "🔁", "😌"],
    analogy: "A lift button",
    story: "Pressing the lift button ten times doesn't call ten lifts. Good APIs behave the same: repeat a request safely and get the same result. That's idempotency.",
    icons: ["🔁", "📄", "🏷️"],
  },
  "rate-limiting": {
    scene: ["🪣", "🪙", "🚫"],
    analogy: "A bucket of arcade tokens",
    story: "Every second you get a token, up to a full bucket. Each request spends one. Empty bucket? Wait. Bursts are fine, floods are not.",
    icons: ["🪣", "📍", "🧯"],
    viz: "token-bucket",
  },
  "sql-nosql": {
    scene: ["🗄️", "📁", "🧩"],
    analogy: "Spreadsheet vs folder of notes",
    story: "SQL is a strict spreadsheet: every row has the same columns and tables link together. NoSQL is a folder of flexible notes: fast to grab one, harder to join many.",
    icons: ["📊", "🗂️", "🤔"],
  },
  indexing: {
    scene: ["📕", "🔖", "⚡"],
    analogy: "The index at the back of a book",
    story: "Without it you flip every page to find 'caching'. With it you jump to page 214. Each index makes finding faster but adds work every time the book changes.",
    icons: ["🌲", "🗃️", "⚖️"],
  },
  transactions: {
    scene: ["💸", "🏦", "🤝"],
    analogy: "A bank transfer",
    story: "Moving money takes it out of one account and into another. Both must happen, or neither. A transaction is that all-or-nothing promise.",
    icons: ["⚛️", "👻", "🔒"],
  },
  "replication-sharding": {
    scene: ["📚", "📚", "📚"],
    analogy: "Library branches",
    story: "Replication is the same books in every branch, so more people can read at once. Sharding is splitting the collection: A–M downtown, N–Z uptown.",
    icons: ["👯", "🍕", "😵"],
    viz: "replication",
  },
  "load-balancing": {
    scene: ["🧑‍🤝‍🧑", "🛎️", "🍔"],
    analogy: "A restaurant host",
    story: "Guests arrive at the door. The host spreads them across waiters so nobody is swamped, and skips the waiter who just went home sick.",
    icons: ["📏", "🔀", "🟢"],
    viz: "load-balancer",
  },
  caching: {
    scene: ["🧊", "🥛", "🏪"],
    analogy: "The fridge vs the supermarket",
    story: "Walking to the shop for milk takes 20 minutes. The fridge takes 5 seconds. A cache is a small fridge of things you use often; the trick is not drinking spoiled milk.",
    icons: ["📍", "♻️", "💥"],
    viz: "cache",
  },
  queues: {
    scene: ["🧾", "📌", "👨‍🍳"],
    analogy: "Order tickets in a busy kitchen",
    story: "Waiters pin orders on a rail and go back to the guests. Cooks take tickets at their own pace. A rush makes the rail longer, not the waiters slower.",
    icons: ["⏩", "📜", "✉️"],
    viz: "queue",
  },
  "cdn-storage": {
    scene: ["🎬", "🌍", "🏪"],
    analogy: "Local shops stocking a bestseller",
    story: "Shipping every copy from one warehouse is slow. Put copies in shops near readers and they grab one down the street. That's a CDN.",
    icons: ["🪣", "🌐", "🔎"],
  },
  cap: {
    scene: ["📞", "✂️", "📞"],
    analogy: "Two shops after the phone line is cut",
    story: "Two branches share stock over the phone. The line goes dead. Either stop selling until it's back (consistent) or keep selling and risk overselling (available).",
    icons: ["🔺", "⏱️", "🎛️"],
    viz: "cap",
  },
  consensus: {
    scene: ["🗳️", "👑", "📢"],
    analogy: "A group chat electing a leader",
    story: "Friends pick one person to book the restaurant. If they go quiet, the group votes a new one. A majority must agree, so there's never two bookings.",
    icons: ["🌈", "👑", "⏰"],
  },
  "consistent-hashing": {
    scene: ["⭕", "🖥️", "🔑"],
    analogy: "Seats around a round table",
    story: "Keys and servers sit around a circle. Each key goes to the next server clockwise. Add a server and only its neighbours' keys move, not everyone's.",
    icons: ["➗", "⭕", "🧭"],
    viz: "hash-ring",
  },
  reliability: {
    scene: ["🚒", "🔔", "🧯"],
    analogy: "A fire station",
    story: "Smoke alarms (monitoring) spot trouble early. Sprinklers (retries, circuit breakers) contain it. Drills (incident practice) make sure everyone knows the plan.",
    icons: ["🧯", "🔭", "📟"],
  },
};

export const vizTitles: Record<VizId, { title: string; blurb: string; topic: string }> = {
  bigo: { title: "Growth race", blurb: "Drag n and watch O(n²) explode.", topic: "big-o" },
  latency: { title: "Human-time latency", blurb: "Nanoseconds stretched into seconds.", topic: "latency" },
  "binary-search": { title: "Guess the number", blurb: "Beat binary search at its own game.", topic: "window-binary-search" },
  "load-balancer": { title: "Load balancer", blurb: "Route traffic, kill a server, watch it heal.", topic: "load-balancing" },
  cache: { title: "Cache lab", blurb: "Hits, misses and LRU eviction live.", topic: "caching" },
  queue: { title: "Queue rush", blurb: "Spike traffic, add workers, drain it.", topic: "queues" },
  "token-bucket": { title: "Token bucket", blurb: "Spam requests and get rate limited.", topic: "rate-limiting" },
  "hash-ring": { title: "Hash ring", blurb: "Add servers and count the keys that move.", topic: "consistent-hashing" },
  cap: { title: "Network partition", blurb: "Cut the wire. Pick C or A.", topic: "cap" },
  replication: { title: "Leader & followers", blurb: "Write, lag, failover.", topic: "replication-sharding" },
  race: { title: "Race condition", blurb: "Two threads, one counter, lost updates.", topic: "concurrency" },
};
