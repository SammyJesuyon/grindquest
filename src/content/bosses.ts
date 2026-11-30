import type { Boss, BossStep } from "@/lib/types";

const framework = (s: {
  req: string[];
  est: string[];
  api: string[];
  data: string[];
  hld: string[];
  deep: string[];
}): BossStep[] => [
  { title: "1 · Clarify requirements", hint: "Spend ~5 minutes. Ask, don't assume. Separate functional from non-functional.", checklist: s.req },
  { title: "2 · Estimate scale", hint: "QPS (avg + peak), storage, bandwidth. Round aggressively.", checklist: s.est },
  { title: "3 · Define the API", hint: "Endpoints or RPCs with inputs/outputs. Mention auth and pagination.", checklist: s.api },
  { title: "4 · Data model", hint: "Entities, keys, which database and why.", checklist: s.data },
  { title: "5 · High-level design", hint: "Draw boxes: clients, LB, services, caches, queues, stores. Walk one request end to end.", checklist: s.hld },
  { title: "6 · Deep dives & trade-offs", hint: "Bottlenecks, failure modes, scaling the hottest path. State trade-offs explicitly.", checklist: s.deep },
];

export const bosses: Boss[] = [
  {
    id: "url-shortener",
    title: "URL Shortener",
    icon: "🔗",
    minLevel: 2,
    xp: 200,
    prompt: "Design a service like a link shortener: users submit long URLs and get short links that redirect quickly, at massive read scale.",
    functional: ["Create short URL from long URL", "Redirect short → long", "Optional custom alias and expiry", "Basic click analytics"],
    nonFunctional: ["Redirect latency < 50 ms p99", "Highly available reads", "100:1 read/write ratio", "Codes are unique and short (≤ 7 chars)"],
    steps: framework({
      req: ["Asked about custom aliases & expiry", "Clarified read/write ratio", "Stated latency + availability goals"],
      est: ["Estimated writes/s (e.g. 100M new URLs/month ≈ 40/s)", "Estimated reads/s (≈ 4K/s, peak 20K/s)", "Estimated storage for 5 years"],
      api: ["POST /urls {longUrl, alias?, expiry?} → shortCode", "GET /{code} → 301/302 redirect", "Chose 302 if analytics are needed (301 is cached by browsers)"],
      data: ["Table: code (PK) → long_url, owner, created_at, expires_at", "Chose a KV store or SQL with justification", "Index on code; no joins on the hot path"],
      hld: ["Write path: API → ID generator → DB", "Read path: LB → cache (Redis) → DB on miss", "Analytics events sent async via queue"],
      deep: ["Code generation: base62 of a counter/ID range vs hash + collision check", "7 chars of base62 ≈ 3.5 trillion codes", "Cache hot links; CDN/edge redirects", "Handling expiry & abuse (rate limits, malware scanning)"],
    }),
    reference: [
      "Base62-encode a unique 64-bit id from a distributed ID generator (Snowflake-style or pre-allocated ranges per server). No collisions, no coordination per request.",
      "Store mappings in a horizontally scalable KV store (DynamoDB/Cassandra) keyed by code; Redis cache in front with LRU for hot links.",
      "Use 302 redirects so clicks reach your servers for analytics; push click events to Kafka and aggregate asynchronously.",
      "Rate-limit creation per user/IP, scan URLs for malware, and run a background job to purge expired links.",
    ],
  },
  {
    id: "rate-limiter-svc",
    title: "Distributed Rate Limiter",
    icon: "🚦",
    minLevel: 3,
    xp: 220,
    prompt: "Design a rate limiting service used by an API gateway to enforce per-user and per-API-key limits across hundreds of servers.",
    functional: ["Limit requests per key per time window", "Configurable rules per endpoint/tier", "Return 429 with headers when exceeded"],
    nonFunctional: ["Adds < 5 ms latency", "Accurate across many gateway nodes", "Fail-open or fail-closed decision documented", "Millions of keys"],
    steps: framework({
      req: ["Clarified what keys limits apply to (user, IP, API key)", "Asked about burst tolerance", "Decided behavior if limiter is down"],
      est: ["Estimated total QPS checked (e.g. 1M/s)", "Memory per key × number of keys", "Latency budget per check"],
      api: ["Internal check(key, rule) → allow/deny + remaining", "Admin API to manage rules", "Response headers: X-RateLimit-Limit/Remaining, Retry-After"],
      data: ["Counters in Redis with TTL", "Rules stored in config DB, cached in gateways", "Key format e.g. rl:{key}:{window}"],
      hld: ["Gateway middleware calls limiter / Redis cluster", "Rules pushed to gateways", "Redis cluster sharded by key"],
      deep: ["Algorithm choice: token bucket vs sliding window counter", "Atomicity with Lua scripts", "Local pre-aggregation to cut Redis load", "Multi-region: local limits vs global sync trade-off"],
    }),
    reference: [
      "Run a token bucket or sliding-window counter in Redis via an atomic Lua script (read, refill, decrement, set TTL) keyed by client + rule.",
      "Gateways cache rules locally and call a sharded Redis cluster; p99 adds ~1–2 ms within the same AZ.",
      "For extreme QPS, gateways keep small local token allowances and sync with Redis periodically, trading a little accuracy for latency.",
      "Fail-open for most endpoints (availability) but fail-closed for sensitive ones like login, to stop credential stuffing.",
    ],
  },
  {
    id: "chat",
    title: "Real-time Chat",
    icon: "💬",
    minLevel: 5,
    xp: 280,
    prompt: "Design a messaging app with 1:1 and group chats, online presence, and message history across devices.",
    functional: ["1:1 and group messaging (≤ 500 members)", "Delivery/read receipts", "Online presence", "History sync across devices", "Push notifications when offline"],
    nonFunctional: ["Real-time delivery < 200 ms", "Messages never lost", "Ordered per conversation", "Billions of messages/day"],
    steps: framework({
      req: ["Scoped group size and media support", "Asked about end-to-end encryption", "Clarified ordering and durability needs"],
      est: ["Messages/day → writes/s (e.g. 50B/day ≈ 600K/s)", "Concurrent connections (tens of millions)", "Storage per year"],
      api: ["WebSocket connection for send/receive", "REST for history with cursor pagination", "Ack messages for delivery receipts"],
      data: ["Messages partitioned by conversation_id, sorted by message_id/time", "Wide-column store (Cassandra) for write volume", "Membership & user tables in SQL"],
      hld: ["Clients ↔ stateful WebSocket gateways", "Session registry: user → gateway node (Redis)", "Message service persists then routes to recipients' gateways", "Offline users → push notification service"],
      deep: ["Per-conversation ordering via sequence ids", "Group fan-out strategy", "Presence with heartbeats + TTL, fan-out only to friends", "Reconnect & sync: client sends last seen id"],
    }),
    reference: [
      "Clients hold WebSocket connections to gateway servers; a Redis-backed registry maps user → gateway for routing.",
      "Message flow: persist to Cassandra (partition = conversation_id, clustering = time-ordered id), ack the sender, then route to online recipients via their gateways; offline recipients get APNs/FCM pushes.",
      "Per-conversation monotonically increasing ids give ordering; clients dedupe by message id so retries are safe (at-least-once).",
      "Presence uses heartbeats with TTL keys; status changes fan out lazily only to friends who are currently viewing.",
    ],
  },
  {
    id: "news-feed",
    title: "News Feed",
    icon: "📰",
    minLevel: 7,
    xp: 300,
    prompt: "Design a social news feed: users follow others and see a ranked feed of posts, including from celebrities with millions of followers.",
    functional: ["Create posts (text/media)", "Follow users", "View home feed (reverse-chron or ranked)", "Infinite scroll"],
    nonFunctional: ["Feed load < 300 ms p99", "Eventual consistency acceptable", "Read-heavy: 100× more reads than posts", "Handle celebrity accounts"],
    steps: framework({
      req: ["Clarified ranked vs chronological feed", "Asked about media and celebrity accounts", "Agreed eventual consistency is OK"],
      est: ["DAU × feed loads/day → read QPS", "Posts/day → write QPS", "Feed cache memory (e.g. 500 post ids × DAU)"],
      api: ["POST /posts", "GET /feed?cursor=… (cursor pagination)", "POST /follow/{userId}"],
      data: ["Posts table (id, author, content, created_at)", "Follow graph (follower, followee)", "Precomputed feed lists in Redis (user → post ids)"],
      hld: ["Post service writes post → publishes event", "Fan-out workers push post ids into followers' feed caches", "Feed service reads cache + hydrates post details", "Media via object storage + CDN"],
      deep: ["Fan-out-on-write vs fan-out-on-read", "Hybrid: push for normal users, pull for celebrities at read time", "Ranking service & feature store", "Cache hydration and hot post caching"],
    }),
    reference: [
      "Hybrid fan-out: on write, workers push the post id into each follower's Redis feed list (capped ~800 ids); for authors with more than ~10K followers, skip the push and merge their recent posts at read time.",
      "Feed read: fetch ids from the cache, merge celebrity posts, rank (recency + engagement model), then hydrate post bodies from a post cache or DB in batch.",
      "Posts live in a sharded store keyed by post id; the follow graph is sharded by user id; media goes to object storage behind a CDN.",
      "Cursor pagination on (score, post_id); inactive users' feeds are rebuilt lazily when they return to save memory.",
    ],
  },
  {
    id: "video",
    title: "Video Streaming Platform",
    icon: "🎬",
    minLevel: 9,
    xp: 330,
    prompt: "Design a video platform where creators upload videos and millions of viewers stream them on any device and network.",
    functional: ["Upload videos", "Transcode to multiple resolutions", "Stream with adaptive bitrate", "Video metadata, search and view counts"],
    nonFunctional: ["Smooth playback worldwide", "Uploads up to several GB", "Very high read bandwidth", "Cost-efficient storage"],
    steps: framework({
      req: ["Clarified max upload size & formats", "Asked about live streaming (scope out)", "Prioritized playback quality & startup time"],
      est: ["Upload volume/day × avg size × renditions", "Concurrent viewers × bitrate → egress bandwidth", "Storage growth per year"],
      api: ["POST /videos → pre-signed upload URL(s)", "GET /videos/{id} metadata + manifest URL", "POST /videos/{id}/view events"],
      data: ["Metadata in SQL/NoSQL (id, owner, title, status, renditions)", "Raw + transcoded segments in object storage", "View counts via async aggregation"],
      hld: ["Client uploads directly to object storage (multipart)", "Upload event → queue → transcoding workers (DAG of tasks)", "Segments + HLS/DASH manifests → CDN", "Player fetches manifest, switches bitrate per segment"],
      deep: ["Resumable multipart uploads", "Parallel chunked transcoding pipeline", "CDN strategy: popular content at edge, long tail from origin", "View count accuracy vs cost (batching)"],
    }),
    reference: [
      "Uploads go straight to object storage via resumable multipart pre-signed URLs; completion triggers an event to a work queue.",
      "A transcoding DAG splits video into chunks processed in parallel into multiple resolutions/codecs, producing HLS/DASH segments + manifests.",
      "Segments are served via a multi-tier CDN; popular videos are pre-warmed at edges while the long tail is fetched from origin on demand.",
      "Metadata lives in a sharded DB with a search index updated via CDC; view counts are buffered in streams and aggregated periodically.",
    ],
  },
  {
    id: "kv-store",
    title: "Distributed Key-Value Store",
    icon: "🗝️",
    minLevel: 12,
    xp: 400,
    prompt: "Design a highly available, horizontally scalable key-value store (Dynamo-style) supporting get(key) and put(key, value).",
    functional: ["get(key), put(key, value), delete(key)", "Tunable consistency", "Automatic partitioning and replication"],
    nonFunctional: ["Always writable (high availability)", "Scales to petabytes by adding nodes", "Low latency single-digit ms", "Survives node and datacenter failures"],
    steps: framework({
      req: ["Clarified value size limits", "Chose availability vs consistency priority", "Agreed on multi-DC requirements"],
      est: ["Total data / per-node capacity → node count", "Read/write QPS per node", "Replication factor storage overhead"],
      api: ["get(key, consistency?)", "put(key, value, context/version)", "Client library or coordinator routing"],
      data: ["Consistent hash ring with virtual nodes", "Replication factor N on next N nodes", "Per-node storage engine: LSM tree"],
      hld: ["Coordinator node handles request", "Quorum reads/writes with tunable N, R, W", "Gossip protocol for membership & failure detection"],
      deep: ["Conflict resolution: vector clocks or LWW", "Hinted handoff for temporary failures", "Anti-entropy with Merkle trees", "Read repair"],
    }),
    reference: [
      "Partition with consistent hashing + virtual nodes; replicate each key to N successor nodes (e.g. N=3) across racks/DCs.",
      "Tunable quorums: W=2, R=2 for strong-ish reads; W=1 for max write availability. Coordinators forward to replicas.",
      "Membership and failure detection via gossip; hinted handoff stores writes for down nodes, and Merkle-tree anti-entropy repairs divergence.",
      "Concurrent writes are detected with vector clocks and returned to the client for merge (or resolved by LWW). Each node stores data in an LSM engine with commit log + Bloom filters.",
    ],
  },
];

export const getBoss = (id: string) => bosses.find((b) => b.id === id);
