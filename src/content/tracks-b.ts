import type { Track } from "@/lib/types";

export const apis: Track = {
  id: "apis",
  title: "APIs & Web",
  icon: "🔌",
  description: "Design the contracts between services and clients.",
  hoursToPro: 30,
  topics: [
    {
      id: "api-styles",
      title: "REST vs gRPC vs GraphQL",
      summary: "Pick the right API style for the job.",
      minutes: 13,
      sections: [
        {
          heading: "REST",
          body: "Resources as nouns (/users/42/orders), HTTP verbs as actions, stateless requests and cacheable GETs. It's universal and easy to debug, and the default for public APIs. Weaknesses: over-fetching or under-fetching, and chatty clients making many calls.",
        },
        {
          heading: "gRPC",
          body: "Binary Protocol Buffers over HTTP/2 with generated typed clients, streaming and low latency. It's great for internal service-to-service calls. It's harder to use from browsers (needs gRPC-Web) and less human-readable.",
        },
        {
          heading: "GraphQL and real-time",
          body: "GraphQL lets clients ask for exactly the fields they need from one endpoint, which is good for varied front-ends. Costs: complex caching, N+1 resolver problems (use DataLoader) and query cost limits. For server push, use WebSockets (bidirectional), Server-Sent Events (one-way stream) or long polling as a fallback.",
        },
      ],
      keyPoints: [
        "Public API → REST. Internal high-throughput → gRPC. Many client shapes → GraphQL.",
        "WebSockets for chat/games; SSE for live feeds and notifications.",
        "GraphQL N+1 is solved with batching (DataLoader).",
      ],
      flashcards: [
        { front: "gRPC serialization format?", back: "Protocol Buffers (binary), over HTTP/2." },
        { front: "SSE vs WebSocket?", back: "SSE is one-way server→client over HTTP; WebSocket is full-duplex." },
        { front: "GraphQL N+1 problem?", back: "Resolving a list triggers one query per item; fix with batching/DataLoader." },
      ],
      quiz: [
        {
          q: "50 internal microservices make millions of calls per second to each other. Best fit?",
          options: ["SOAP", "gRPC", "GraphQL", "Long polling"],
          answer: 1,
          explain: "Binary, typed and HTTP/2 multiplexed: efficient for internal calls.",
        },
        {
          q: "A stock ticker pushes prices to browsers; clients never send data back. Simplest choice?",
          options: ["Server-Sent Events", "gRPC", "FTP", "Polling every 10 minutes"],
          answer: 0,
          explain: "SSE is a simple one-way stream over HTTP.",
        },
        {
          q: "Mobile and web need very different fields from the same data. Consider…",
          options: ["GraphQL", "UDP", "SMTP", "Cron jobs"],
          answer: 0,
          explain: "Clients pick their own fields.",
        },
        {
          q: "Which is RESTful for fetching order 7 of user 42?",
          options: ["POST /getOrder?id=7", "GET /users/42/orders/7", "GET /fetchUserOrderSeven", "PUT /orders/get/7"],
          answer: 1,
          explain: "Nouns in paths, HTTP verb carries the action.",
        },
      ],
      drills: [
        { task: "Design REST endpoints for a library app (books, members, loans) including status codes.", minutes: 25 },
        { task: "Write a .proto file for the same service and compare the two designs.", minutes: 25 },
      ],
    },
    {
      id: "auth",
      title: "Authentication & Authorization",
      summary: "Prove who someone is, then decide what they may do.",
      minutes: 15,
      sections: [
        {
          heading: "Sessions vs tokens",
          body: "Session auth stores state on the server (a session id in an HttpOnly cookie), which is easy to revoke. JWTs are signed, self-contained tokens the server can verify without a lookup, so they scale statelessly, but they're hard to revoke before expiry. A common pattern is short-lived access tokens plus refresh tokens.",
        },
        {
          heading: "OAuth 2.0 and OIDC",
          body: "OAuth 2.0 delegates authorization: 'let this app read my calendar' without sharing a password. OpenID Connect adds identity on top ('Sign in with Google' returns an ID token). Browser and mobile apps should use Authorization Code + PKCE.",
        },
        {
          heading: "Security basics",
          body: "Hash passwords with bcrypt, scrypt or Argon2, never plain SHA. Use HTTPS everywhere. Cookies get HttpOnly, Secure and SameSite flags. Authorization models: RBAC (roles) and ABAC (attributes). Check permissions on the server for every request, because the client can't be trusted.",
        },
      ],
      keyPoints: [
        "Authentication = who you are; authorization = what you can do.",
        "JWTs scale statelessly but need short expiry for revocation.",
        "OAuth for delegation, OIDC for login; use PKCE in public clients.",
      ],
      flashcards: [
        { front: "Why not store JWTs in localStorage?", back: "XSS can read it; HttpOnly cookies are safer against token theft." },
        { front: "What does PKCE protect?", back: "The authorization code from interception in public clients (mobile/SPA)." },
        { front: "Password hashing algorithms?", back: "Argon2, bcrypt or scrypt: slow, salted hashes." },
      ],
      quiz: [
        {
          q: "You must instantly log out a stolen account everywhere. Easiest with…",
          options: ["Long-lived JWTs", "Server-side sessions or a token revocation list", "Base64 cookies", "Basic auth"],
          answer: 1,
          explain: "Server state lets you invalidate immediately.",
        },
        {
          q: "'Sign in with Google' to get the user's identity uses…",
          options: ["OpenID Connect", "Raw OAuth scopes only", "SAML only", "FTP"],
          answer: 0,
          explain: "OIDC adds the ID token for authentication.",
        },
        {
          q: "Correct way to store passwords:",
          options: ["AES encrypted", "SHA-256 hash", "Salted slow hash like bcrypt/Argon2", "Plain text in a secure DB"],
          answer: 2,
          explain: "Slow salted hashes resist brute force.",
        },
        {
          q: "The UI hides the Delete button for non-admins. Is the API protected?",
          options: ["Yes", "No, the server must check permissions on each request", "Only on HTTPS", "If using JWT"],
          answer: 1,
          explain: "Never trust the client for authorization.",
        },
      ],
      drills: [
        { task: "Draw the OAuth Authorization Code + PKCE flow from memory, labeling each redirect.", minutes: 20 },
        { task: "Add login with sessions to a toy app, then try converting it to JWT + refresh tokens.", minutes: 60 },
      ],
    },
    {
      id: "api-design",
      title: "Idempotency, Pagination & Versioning",
      summary: "APIs that survive retries, big data and change.",
      minutes: 13,
      sections: [
        {
          heading: "Idempotency",
          body: "Networks fail and clients retry. A payment POST retried twice must not charge twice. The client sends an Idempotency-Key header; the server stores key → result and returns the stored result on repeats. GET, PUT and DELETE should be naturally idempotent.",
        },
        {
          heading: "Pagination",
          body: "Offset pagination (?offset=1000&limit=50) is simple but slow on deep pages, and it skips or duplicates items when data changes. Cursor (keyset) pagination (?after=<last_id>) uses an index seek, so it stays fast and stable. Feeds and infinite scroll should use cursors.",
        },
        {
          heading: "Versioning and errors",
          body: "Version via the path (/v2/) or a header. Additive changes (new optional fields) are backward compatible; removing or renaming fields is breaking. Return consistent error bodies with a machine-readable code, a message and a request id for tracing.",
        },
      ],
      keyPoints: [
        "Idempotency keys make retries safe for non-idempotent operations.",
        "Cursor pagination beats offset for large or changing datasets.",
        "Additive changes are safe; removals need a new version.",
      ],
      flashcards: [
        { front: "How do idempotency keys work?", back: "Server stores key → response; a repeated key returns the stored response without re-executing." },
        { front: "Why is deep offset pagination slow?", back: "The DB must scan and discard all skipped rows." },
        { front: "Is adding an optional response field breaking?", back: "No, it's additive and backward compatible." },
      ],
      quiz: [
        {
          q: "A mobile client times out on 'Place order' and retries. Prevent double orders by…",
          options: ["Telling users not to tap twice", "Idempotency key per order attempt", "Longer timeouts", "Using GET"],
          answer: 1,
          explain: "The server dedupes requests by key.",
        },
        {
          q: "Infinite-scroll feed with new posts arriving constantly. Best pagination?",
          options: ["Offset", "Cursor / keyset", "Page numbers", "Random sampling"],
          answer: 1,
          explain: "Cursors avoid duplicates and skips as data shifts.",
        },
        {
          q: "Which change is breaking?",
          options: ["Adding an optional field", "Renaming `user_name` to `username`", "Adding a new endpoint", "Adding a new enum value clients ignore"],
          answer: 1,
          explain: "Existing clients reading `user_name` break.",
        },
        {
          q: "Which methods should be idempotent by HTTP semantics?",
          options: ["POST only", "GET, PUT, DELETE", "PATCH and POST", "None"],
          answer: 1,
          explain: "Repeating GET/PUT/DELETE yields the same state.",
        },
      ],
      drills: [
        { task: "Implement idempotency-key handling in a toy payment endpoint with a key store.", minutes: 40 },
        { task: "Convert an offset-paginated query to keyset pagination and compare query plans.", minutes: 30 },
      ],
    },
    {
      id: "rate-limiting",
      title: "Rate Limiting",
      summary: "Protect services from abuse and overload.",
      minutes: 13,
      sections: [
        {
          heading: "Algorithms",
          body: "Token bucket: tokens refill at rate r up to capacity b, and each request spends one. It allows bursts and is the most common choice. Leaky bucket smooths output to a constant rate. Fixed window counts per minute but allows 2× bursts at window edges. Sliding window log or sliding window counter fixes that edge effect.",
        },
        {
          heading: "Where and how",
          body: "Limit at the API gateway or edge, keyed by user id, API key or IP. In a distributed setup, keep counters in Redis with atomic INCR + EXPIRE or a Lua script so all servers share the limits. Return 429 with Retry-After and X-RateLimit headers.",
        },
        {
          heading: "Beyond rate limits",
          body: "Load shedding drops low-priority work under stress. Quotas cap usage per day or month. Backpressure makes producers slow down. Clients should retry with exponential backoff plus jitter so they don't create a thundering herd.",
        },
      ],
      keyPoints: [
        "Token bucket = steady rate + allowed bursts.",
        "Shared counters (Redis) for distributed rate limiting.",
        "429 + Retry-After; clients back off with jitter.",
      ],
      flashcards: [
        { front: "Fixed window weakness?", back: "Bursts at window boundaries can allow ~2× the limit." },
        { front: "Token bucket parameters?", back: "Refill rate and bucket capacity (burst size)." },
        { front: "Why add jitter to backoff?", back: "To spread out retries so clients don't retry in sync." },
      ],
      quiz: [
        {
          q: "Allow 10 req/s on average but tolerate short bursts of 50. Use…",
          options: ["Fixed window", "Token bucket (rate 10, capacity 50)", "Leaky bucket only", "No limit"],
          answer: 1,
          explain: "Capacity allows the burst; refill enforces the average.",
        },
        {
          q: "20 API servers each keep in-memory counters. Problem?",
          options: ["None", "Users get up to 20× the limit by hitting different servers", "Too slow", "Requires gRPC"],
          answer: 1,
          explain: "Limits must be shared, e.g. in Redis.",
        },
        {
          q: "Correct response when limited:",
          options: ["500", "404", "429 with Retry-After", "200 with empty body"],
          answer: 2,
          explain: "429 Too Many Requests is the standard.",
        },
        {
          q: "1M clients all retry exactly 1s after an outage. This causes…",
          options: ["Faster recovery", "A thundering herd; add exponential backoff + jitter", "Nothing", "Data loss"],
          answer: 1,
          explain: "Synchronized retries overload the recovering service.",
        },
      ],
      drills: [
        { task: "Implement a token bucket limiter with unit tests.", minutes: 40 },
        { task: "Implement a Redis sliding-window counter limiter (Lua or MULTI).", minutes: 45 },
      ],
    },
  ],
};

export const data: Track = {
  id: "data",
  title: "Databases",
  icon: "🗄️",
  description: "Storage engines, indexes, transactions and scaling data.",
  hoursToPro: 40,
  topics: [
    {
      id: "sql-nosql",
      title: "SQL vs NoSQL",
      summary: "Match the data model to the access patterns.",
      minutes: 14,
      sections: [
        {
          heading: "Relational databases",
          body: "Tables, schemas, joins, ACID transactions and a powerful query language. They're the right default for most apps: users, orders, payments and anything with relationships and integrity rules. Examples: PostgreSQL and MySQL. Modern Postgres also handles JSON, full-text search and huge scale with care.",
        },
        {
          heading: "NoSQL families",
          body: "Key-value (Redis, DynamoDB) for simple fast lookups. Document (MongoDB) for flexible, nested records. Wide-column (Cassandra) for massive write throughput and time-series data. Graph (Neo4j) for relationship-heavy queries. Many trade joins and strict consistency for horizontal scale.",
        },
        {
          heading: "Choosing",
          body: "Start from the access patterns: what queries, how many reads vs writes, how much data, what consistency. Choose SQL when you need joins and transactions. Choose NoSQL when you have a known key-based access pattern at huge scale or a very flexible schema. Polyglot persistence, meaning different stores for different jobs, is normal.",
        },
      ],
      keyPoints: [
        "Default to a relational DB unless you have a clear reason.",
        "Design NoSQL tables around queries, not entities.",
        "Write-heavy, massive, time-series → wide-column like Cassandra.",
      ],
      flashcards: [
        { front: "When pick Cassandra?", back: "Very high write throughput, known partition-key queries, multi-region availability." },
        { front: "What does ACID stand for?", back: "Atomicity, Consistency, Isolation, Durability." },
        { front: "Key-value store examples?", back: "Redis, DynamoDB, Memcached (cache)." },
      ],
      quiz: [
        {
          q: "A banking ledger with transfers between accounts needs…",
          options: ["Eventually consistent document store", "Relational DB with ACID transactions", "Graph DB", "Plain files"],
          answer: 1,
          explain: "Money movement requires atomic, isolated transactions.",
        },
        {
          q: "IoT sensors write 1M readings/second, queried by device and time. Fit?",
          options: ["Wide-column store (Cassandra)", "Single MySQL instance", "Neo4j", "Spreadsheet"],
          answer: 0,
          explain: "Partition by device, cluster by time: high write throughput.",
        },
        {
          q: "'Friends of friends who like jazz' queries are most natural in…",
          options: ["Graph database", "Key-value store", "Column store", "Blob store"],
          answer: 0,
          explain: "Graph DBs excel at multi-hop relationship traversal.",
        },
        {
          q: "In DynamoDB/Cassandra you should model tables around…",
          options: ["Entities like in SQL", "Query/access patterns", "Alphabetical order", "UI screens"],
          answer: 1,
          explain: "No joins means tables are shaped for each query.",
        },
      ],
      drills: [
        { task: "Model an e-commerce schema in SQL (users, products, orders, order_items) with keys and constraints.", minutes: 30 },
        { task: "Model the same access patterns as a single DynamoDB table with partition/sort keys.", minutes: 40 },
      ],
    },
    {
      id: "indexing",
      title: "Indexes & Query Performance",
      summary: "Make reads fast without killing writes.",
      minutes: 14,
      sections: [
        {
          heading: "B-trees and LSM trees",
          body: "Most SQL indexes are B-trees: balanced and sorted, with O(log n) lookups and range scans. LSM trees (Cassandra, RocksDB) buffer writes in memory and flush sorted files, compacting them later. That makes writes very fast and reads a bit slower, with Bloom filters to skip files.",
        },
        {
          heading: "Composite and covering indexes",
          body: "A composite index on (user_id, created_at) serves 'WHERE user_id = ? ORDER BY created_at' because of the leftmost-prefix rule. It does not help a query only on created_at. A covering index includes every column the query needs, so the table is never touched.",
        },
        {
          heading: "Trade-offs and tools",
          body: "Every index speeds reads but slows writes and uses space. Use EXPLAIN / EXPLAIN ANALYZE to see whether a query seeks an index or scans the whole table. Low-cardinality columns (like a boolean) rarely benefit from a plain index alone.",
        },
      ],
      keyPoints: [
        "B-tree: balanced reads/writes and range scans. LSM: write-optimized.",
        "Composite indexes follow the leftmost-prefix rule.",
        "EXPLAIN before you optimize.",
      ],
      flashcards: [
        { front: "Leftmost-prefix rule?", back: "An index on (a, b, c) helps queries on a, (a, b), (a, b, c), not b alone." },
        { front: "What is a covering index?", back: "An index containing all columns a query needs, so no table lookup is required." },
        { front: "Role of Bloom filters in LSM trees?", back: "Quickly tell if a key is definitely not in an SSTable, avoiding disk reads." },
      ],
      quiz: [
        {
          q: "Index on (country, city). Which query can use it efficiently?",
          options: ["WHERE city = 'Lagos'", "WHERE country = 'NG' AND city = 'Lagos'", "WHERE zip = '100001'", "ORDER BY city only"],
          answer: 1,
          explain: "The query uses the leftmost prefix.",
        },
        {
          q: "Adding 15 indexes to a write-heavy table will…",
          options: ["Speed up writes", "Slow down writes and use more storage", "Do nothing", "Remove the need for a primary key"],
          answer: 1,
          explain: "Each insert must update every index.",
        },
        {
          q: "Which storage engine favors extremely high write throughput?",
          options: ["B-tree", "LSM tree", "Hash index on disk only", "Heap file"],
          answer: 1,
          explain: "LSM trees turn writes into sequential appends.",
        },
        {
          q: "First step when a query is slow:",
          options: ["Add RAM", "Run EXPLAIN to view the query plan", "Switch databases", "Add a cache immediately"],
          answer: 1,
          explain: "Measure before changing anything.",
        },
      ],
      drills: [
        { task: "Load 1M rows into Postgres locally, time a query, add the right index, compare EXPLAIN ANALYZE.", minutes: 45 },
        { task: "Explain how an LSM tree handles a write, a read and compaction, in your own words.", minutes: 15 },
      ],
    },
    {
      id: "transactions",
      title: "Transactions & Isolation",
      summary: "Keep data correct under concurrent access.",
      minutes: 15,
      sections: [
        {
          heading: "ACID",
          body: "Atomicity: all or nothing. Consistency: invariants hold. Isolation: concurrent transactions don't interfere (to a chosen degree). Durability: committed data survives crashes, via a write-ahead log.",
        },
        {
          heading: "Isolation levels and anomalies",
          body: "Read Uncommitted allows dirty reads. Read Committed (Postgres default) prevents dirty reads but allows non-repeatable reads. Repeatable Read or Snapshot Isolation gives a consistent snapshot but can allow write skew. Serializable behaves as if transactions ran one at a time. Stronger isolation means more correctness and less concurrency.",
        },
        {
          heading: "Locking strategies",
          body: "Pessimistic locking (SELECT … FOR UPDATE) blocks others and suits high contention. Optimistic concurrency uses a version column ('UPDATE … WHERE version = 3') and retries on conflict, which suits low contention. Across services, use the saga pattern (local transactions plus compensations) instead of slow two-phase commit.",
        },
      ],
      keyPoints: [
        "The WAL (write-ahead log) gives durability and crash recovery.",
        "Know the anomalies: dirty read, non-repeatable read, phantom, write skew.",
        "Optimistic locking for low contention; sagas across microservices.",
      ],
      flashcards: [
        { front: "Write skew example?", back: "Two doctors each check 'another doctor is on call' and both go off call. Prevented by Serializable." },
        { front: "Optimistic concurrency control?", back: "Read a version, update only if unchanged; retry on conflict." },
        { front: "Saga pattern?", back: "A sequence of local transactions with compensating actions to undo on failure." },
      ],
      quiz: [
        {
          q: "Two users buy the last concert ticket at the same moment. Safest fix?",
          options: ["Check stock in app code then insert", "Atomic conditional update or row lock (SELECT FOR UPDATE)", "Cache the stock", "Retry later"],
          answer: 1,
          explain: "The check-and-decrement must be atomic in the DB.",
        },
        {
          q: "Order service and Payment service each own a DB. Coordinate a checkout with…",
          options: ["One giant shared DB", "Saga with compensating actions", "Distributed mutex in memory", "Read Uncommitted"],
          answer: 1,
          explain: "Sagas keep services decoupled and recoverable.",
        },
        {
          q: "Which isolation level prevents all anomalies?",
          options: ["Read Committed", "Repeatable Read", "Serializable", "Read Uncommitted"],
          answer: 2,
          explain: "Serializable equals some serial order of transactions.",
        },
        {
          q: "Durability is usually implemented with…",
          options: ["Indexes", "A write-ahead log flushed to disk", "Caching", "Sharding"],
          answer: 1,
          explain: "The WAL is replayed after a crash.",
        },
      ],
      drills: [
        { task: "In two psql sessions, reproduce a non-repeatable read under Read Committed and prevent it with Repeatable Read.", minutes: 30 },
        { task: "Implement optimistic locking with a version column and a retry loop.", minutes: 30 },
      ],
    },
    {
      id: "replication-sharding",
      title: "Replication & Sharding",
      summary: "Scale reads with copies, scale writes with partitions.",
      minutes: 16,
      sections: [
        {
          heading: "Replication",
          body: "Leader-follower: writes go to the leader and replicate to read replicas. Reads scale, but async replication means replica lag (stale reads). Multi-leader suits multiple regions but needs conflict resolution. Leaderless (Dynamo-style) uses quorums: with N replicas, if W + R > N then reads see the latest write.",
        },
        {
          heading: "Sharding (partitioning)",
          body: "Split data across nodes by a shard key. Range sharding keeps ranges together (good for scans, risky for hotspots like 'today'). Hash sharding spreads load evenly but makes range queries expensive. Choose a high-cardinality key that matches the main query, such as user_id.",
        },
        {
          heading: "Pain points",
          body: "Cross-shard joins and transactions are hard. Hot keys (a celebrity) overload one shard, so split or cache them. Resharding requires moving data; consistent hashing or many virtual shards make it cheaper. Read-your-writes consistency often means routing a user's reads to the leader right after they write.",
        },
      ],
      keyPoints: [
        "Replicas scale reads; shards scale writes and storage.",
        "Quorum: W + R > N for strong-ish reads.",
        "Pick a shard key that is high-cardinality and matches access patterns.",
      ],
      flashcards: [
        { front: "Replication lag symptom?", back: "A user updates their profile then sees the old one (stale read from a replica)." },
        { front: "Quorum condition?", back: "W + R > N ensures read and write sets overlap." },
        { front: "Hash vs range sharding?", back: "Hash spreads load evenly; range enables efficient range scans but risks hotspots." },
      ],
      quiz: [
        {
          q: "Reads are 95% of traffic and the DB CPU is maxed. First scaling step?",
          options: ["Shard immediately", "Add read replicas (and a cache)", "Switch to NoSQL", "Buy a bigger leader only"],
          answer: 1,
          explain: "Replicas and caching offload reads cheaply.",
        },
        {
          q: "Sharding a chat app's messages, best shard key?",
          options: ["Message timestamp", "conversation_id", "Message length", "Country"],
          answer: 1,
          explain: "Keeps a conversation together and spreads load evenly.",
        },
        {
          q: "N=3 replicas. Which config guarantees reads see the latest write?",
          options: ["W=1, R=1", "W=2, R=2", "W=1, R=2", "W=0, R=3"],
          answer: 1,
          explain: "2 + 2 > 3, so the sets overlap.",
        },
        {
          q: "A celebrity's posts overload one shard. Mitigation?",
          options: ["Delete the account", "Cache hot keys and/or split the key with suffixes", "Use range sharding", "Lower replication"],
          answer: 1,
          explain: "Spread or absorb the hot key's load.",
        },
      ],
      drills: [
        { task: "Draw a leader-follower setup with a read-your-writes strategy for profile updates.", minutes: 20 },
        { task: "Choose shard keys for: Uber trips, Instagram photos, Slack messages. Justify each.", minutes: 25 },
      ],
    },
  ],
};

export const scale: Track = {
  id: "scale",
  title: "Scaling Building Blocks",
  icon: "🚀",
  description: "Load balancers, caches, queues and CDNs: the Lego of system design.",
  hoursToPro: 40,
  topics: [
    {
      id: "load-balancing",
      title: "Load Balancing & Horizontal Scaling",
      summary: "Spread traffic across many stateless servers.",
      minutes: 13,
      sections: [
        {
          heading: "Vertical vs horizontal",
          body: "Vertical scaling means a bigger machine: simple, but there's a ceiling and a single point of failure. Horizontal scaling means more machines behind a load balancer. It needs stateless app servers, so keep sessions in Redis or tokens, not in server memory.",
        },
        {
          heading: "L4 vs L7 and algorithms",
          body: "L4 load balancers route by IP and port (fast, protocol-agnostic). L7 routes by HTTP content: paths, headers, cookies. Algorithms include round robin, least connections, weighted, and IP or consistent hashing for stickiness. Health checks remove dead nodes automatically.",
        },
        {
          heading: "Availability",
          body: "Load balancers themselves are redundant (active-passive pairs or managed cloud LBs). Autoscaling adds servers on CPU or queue-depth signals. DNS or global load balancing routes users to the nearest healthy region. Availability math: 99.9% allows ~8.8 hours of downtime a year, 99.99% ~52 minutes.",
        },
      ],
      keyPoints: [
        "Stateless servers make horizontal scaling trivial.",
        "L7 can route by URL/header; L4 is faster and dumber.",
        "Each extra nine of availability costs about 10× more effort.",
      ],
      flashcards: [
        { front: "99.99% availability allows how much downtime per year?", back: "About 52 minutes." },
        { front: "Least-connections algorithm?", back: "Send the request to the server with the fewest active connections." },
        { front: "Why must app servers be stateless to scale out?", back: "So any server can handle any request and servers can be added or removed freely." },
      ],
      quiz: [
        {
          q: "Users get logged out randomly after you add servers. Likely cause?",
          options: ["DNS", "Sessions stored in individual server memory", "Too much RAM", "HTTPS"],
          answer: 1,
          explain: "Move sessions to a shared store or use tokens.",
        },
        {
          q: "Route /api/* to API servers and /images/* to image servers. Need an…",
          options: ["L4 load balancer", "L7 load balancer", "Database", "Message queue"],
          answer: 1,
          explain: "Path-based routing needs HTTP awareness.",
        },
        {
          q: "Some requests take 10 s and others 10 ms. Best balancing algorithm?",
          options: ["Round robin", "Least connections", "Random", "Alphabetical"],
          answer: 1,
          explain: "Avoids piling long requests on one server.",
        },
        {
          q: "Two services in series, each 99.9% available. Combined availability ≈",
          options: ["99.9%", "99.8%", "99.99%", "100%"],
          answer: 1,
          explain: "0.999 × 0.999 ≈ 0.998.",
        },
      ],
      drills: [
        { task: "Run 3 copies of a tiny server behind nginx (Docker Compose) and kill one; watch health checks.", minutes: 45 },
        { task: "Calculate downtime budgets for 99%, 99.9%, 99.95%, 99.99%.", minutes: 10 },
      ],
    },
    {
      id: "caching",
      title: "Caching",
      summary: "The single biggest performance lever, and a source of subtle bugs.",
      minutes: 16,
      sections: [
        {
          heading: "Where to cache",
          body: "Browser cache, CDN at the edge, reverse proxy, application cache (Redis or Memcached), and the database's own buffer pool. Cache data that is read-heavy, expensive to compute and tolerant of slight staleness.",
        },
        {
          heading: "Patterns",
          body: "Cache-aside (lazy loading): read the cache, and on a miss read the DB and fill the cache. This is the most common. Write-through: write to the cache and DB together (fresh, slower writes). Write-back: write to the cache and flush later (fast, risk of loss). Eviction: LRU, LFU or TTL.",
        },
        {
          heading: "Failure modes",
          body: "Invalidation is hard: delete or update cache keys on writes, and use TTLs as a safety net. Cache stampede: many requests miss at once and hammer the DB. Fix it with request coalescing, locks or early refresh. Avoid caching personalized data under shared keys, which leaks data. Hot keys may need local in-process caching.",
        },
      ],
      keyPoints: [
        "Cache-aside + TTL is the default pattern.",
        "On writes: update DB, then delete the cache key.",
        "Protect against stampedes with locking or jittered TTLs.",
      ],
      flashcards: [
        { front: "Cache-aside read flow?", back: "Check cache → miss → read DB → write to cache → return." },
        { front: "Cache stampede fix?", back: "Single-flight/locking, staggered TTL with jitter, or refresh-ahead." },
        { front: "LRU?", back: "Least Recently Used eviction: drop the item untouched the longest." },
      ],
      quiz: [
        {
          q: "A popular key expires and 10,000 requests hit the DB at once. This is…",
          options: ["Cache penetration", "Cache stampede / thundering herd", "Write-back", "Replication lag"],
          answer: 1,
          explain: "Coalesce requests or refresh before expiry.",
        },
        {
          q: "Highest write speed but risk of data loss on crash:",
          options: ["Write-through", "Write-back", "Cache-aside", "No cache"],
          answer: 1,
          explain: "Data lives only in cache until flushed.",
        },
        {
          q: "A product price changes in the DB but users see the old price for hours. Fix?",
          options: ["Bigger cache", "Invalidate the key on update and use a reasonable TTL", "Disable the DB", "Use LFU"],
          answer: 1,
          explain: "Writes must invalidate cached values.",
        },
        {
          q: "Which data is the WORST candidate for a shared cache key?",
          options: ["Public homepage", "Product catalog", "A user's private bank balance under a non-user key", "Static CSS"],
          answer: 2,
          explain: "Shared keys for private data leak it between users.",
        },
      ],
      drills: [
        { task: "Add Redis cache-aside to a slow endpoint and measure p50/p99 before and after.", minutes: 45 },
        { task: "Implement an LRU cache (hash map + doubly linked list) with O(1) get/put.", minutes: 40 },
      ],
    },
    {
      id: "queues",
      title: "Message Queues & Event Streams",
      summary: "Decouple services and absorb spikes asynchronously.",
      minutes: 15,
      sections: [
        {
          heading: "Why async",
          body: "Queues let a producer hand off work without waiting: sending emails, resizing images, processing payments later. They absorb traffic spikes (the queue grows, workers drain it), decouple services and allow retries. Workers scale independently based on queue depth.",
        },
        {
          heading: "Queues vs logs",
          body: "Message queues (RabbitMQ, SQS) delete messages once acknowledged, with each message going to one consumer. Event logs (Kafka, Kinesis) keep an ordered, replayable log split into partitions, and many consumer groups read independently. Kafka keeps order only within a partition, so key by entity id for per-entity ordering.",
        },
        {
          heading: "Delivery guarantees",
          body: "At-most-once can lose messages. At-least-once (the common default) can deliver duplicates, so consumers must be idempotent. 'Exactly-once' is really at-least-once plus deduplication or transactions. Poison messages go to a dead-letter queue after N retries. The outbox pattern publishes events reliably together with DB writes.",
        },
      ],
      keyPoints: [
        "At-least-once delivery ⇒ idempotent consumers.",
        "Kafka orders per partition; choose the key carefully.",
        "Dead-letter queues stop poison messages from blocking work.",
      ],
      flashcards: [
        { front: "Transactional outbox pattern?", back: "Write the event to an outbox table in the same DB transaction, then relay it to the broker." },
        { front: "Kafka ordering guarantee?", back: "Ordered within a partition only." },
        { front: "Dead-letter queue?", back: "Where messages go after repeatedly failing processing, for inspection." },
      ],
      quiz: [
        {
          q: "Signup should feel instant, but sending the welcome email takes 2 s. Do…",
          options: ["Send inline", "Enqueue an email job and return immediately", "Skip emails", "Poll the user"],
          answer: 1,
          explain: "Async work moves off the request path.",
        },
        {
          q: "Consumers may receive duplicates under at-least-once delivery. Therefore…",
          options: ["Use UDP", "Make consumers idempotent (dedupe by message id)", "Disable retries", "Use one consumer"],
          answer: 1,
          explain: "Processing twice must have the same effect as once.",
        },
        {
          q: "Multiple teams need to independently replay last week's events. Choose…",
          options: ["SQS", "Kafka (retained log, consumer groups)", "Redis list", "Cron"],
          answer: 1,
          explain: "Kafka retains the log and supports independent consumers.",
        },
        {
          q: "All events for an order must be processed in order. Kafka partition key?",
          options: ["Random", "order_id", "Timestamp", "Event type"],
          answer: 1,
          explain: "Same key → same partition → ordered.",
        },
      ],
      drills: [
        { task: "Build a producer and worker with a local queue (Redis/RabbitMQ in Docker) with retries + DLQ.", minutes: 60 },
        { task: "Write down how you'd implement the transactional outbox for an order service.", minutes: 20 },
      ],
    },
    {
      id: "cdn-storage",
      title: "CDNs, Object Storage & Search",
      summary: "Serve big files fast and find things quickly.",
      minutes: 13,
      sections: [
        {
          heading: "Object storage",
          body: "Store images, videos and backups in object storage (S3, GCS, R2): virtually infinite and cheap, with 11 nines of durability. Keep only metadata and the object key in your DB. Clients upload directly using pre-signed URLs, so big files never pass through your servers.",
        },
        {
          heading: "CDNs",
          body: "CDNs cache content at edge locations near users, cutting latency and origin load. Push CDNs pre-upload content; pull CDNs fetch on the first miss. Control freshness with Cache-Control headers, and use versioned file names (app.3f9a.js) for instant cache busting.",
        },
        {
          heading: "Search and blobs at scale",
          body: "Full-text search uses inverted indexes (word → list of documents) in Elasticsearch, OpenSearch or Postgres FTS. Keep the search index updated asynchronously via change-data-capture or events. Video platforms transcode uploads into multiple resolutions and stream them in small chunks (HLS/DASH) for adaptive bitrate.",
        },
      ],
      keyPoints: [
        "Blobs in object storage, metadata in the DB.",
        "Pre-signed URLs: clients upload and download directly.",
        "Inverted index = the core of full-text search.",
      ],
      flashcards: [
        { front: "Pre-signed URL?", back: "A time-limited signed URL granting direct upload/download access to an object." },
        { front: "Inverted index?", back: "Mapping from each term to the documents containing it." },
        { front: "How to bust CDN caches instantly?", back: "Content-hashed file names (new URL per version)." },
      ],
      quiz: [
        {
          q: "Users upload 2 GB videos. Best upload path?",
          options: ["Through your API servers into the DB", "Directly to object storage via pre-signed URL", "Email them", "Base64 in JSON"],
          answer: 1,
          explain: "Avoids overloading app servers; storage handles it.",
        },
        {
          q: "Users in Asia see slow image loads from a US origin. Fix?",
          options: ["Bigger US server", "CDN with edge caching", "More indexes", "Shard the DB"],
          answer: 1,
          explain: "Edges near users cut round-trip time.",
        },
        {
          q: "'Search products by words in description' at scale uses…",
          options: ["LIKE '%word%' on a big table", "An inverted index (Elasticsearch/FTS)", "Hash index", "Blob storage"],
          answer: 1,
          explain: "LIKE with a leading wildcard can't use normal indexes.",
        },
        {
          q: "Adaptive video streaming works by…",
          options: ["Sending one giant file", "Splitting into chunks at several bitrates the player switches between", "Using UDP only", "Compressing to GIF"],
          answer: 1,
          explain: "HLS/DASH adapt to network conditions per chunk.",
        },
      ],
      drills: [
        { task: "Implement a pre-signed upload flow against MinIO (S3-compatible) in Docker.", minutes: 45 },
        { task: "Build a tiny inverted index over 100 text files and query it.", minutes: 40 },
      ],
    },
  ],
};

export const distributed: Track = {
  id: "distributed",
  title: "Distributed Systems",
  icon: "🌐",
  description: "Consistency, consensus and surviving failure at scale.",
  hoursToPro: 45,
  topics: [
    {
      id: "cap",
      title: "CAP & PACELC",
      summary: "The fundamental trade-offs when the network breaks.",
      minutes: 13,
      sections: [
        {
          heading: "CAP theorem",
          body: "During a network partition (P), a distributed system must choose between Consistency (every read sees the latest write, or gets an error) and Availability (every request gets a response, possibly stale). Partitions are unavoidable, so the real choice is CP or AP during a partition.",
        },
        {
          heading: "PACELC",
          body: "PACELC extends CAP: if there's a Partition, choose A or C; Else (normal operation), choose Latency or Consistency. Strongly consistent systems pay latency for coordination even when healthy. DynamoDB and Cassandra default to PA/EL; Spanner and traditional SQL clusters lean PC/EC.",
        },
        {
          heading: "Choosing per feature",
          body: "Choose per feature, not per company. Bank balances and inventory reservations want consistency. Likes counts, feeds and view counters prefer availability and low latency. Many systems mix both: strong consistency for the checkout path, eventual consistency for recommendations.",
        },
      ],
      keyPoints: [
        "P is not optional; during partitions choose C or A.",
        "PACELC adds the everyday latency-vs-consistency trade-off.",
        "Different features of one product can choose differently.",
      ],
      flashcards: [
        { front: "CAP: what's actually chosen?", back: "Consistency vs availability during a network partition." },
        { front: "PACELC 'ELC' part?", back: "Else (no partition): trade Latency vs Consistency." },
        { front: "Example AP system?", back: "Cassandra / DynamoDB (default settings)." },
      ],
      quiz: [
        {
          q: "A social 'like' counter during a partition should usually…",
          options: ["Reject all likes", "Stay available and reconcile later (AP)", "Shut down the app", "Use 2PC"],
          answer: 1,
          explain: "Slightly stale counts are fine; availability matters more.",
        },
        {
          q: "Seat booking for a flight during a partition should prefer…",
          options: ["Availability (risk double booking)", "Consistency (may reject some requests)", "Neither", "Caching"],
          answer: 1,
          explain: "Double-booking is worse than a temporary error.",
        },
        {
          q: "PACELC says even with no partition you trade…",
          options: ["Cost vs security", "Latency vs consistency", "CPU vs RAM", "Reads vs writes"],
          answer: 1,
          explain: "Coordination for consistency costs latency.",
        },
        {
          q: "Why can't you 'choose CA' in a real distributed system?",
          options: ["It's too expensive", "Network partitions will happen, so P is mandatory", "Licensing", "You can, always"],
          answer: 1,
          explain: "Only single-node systems avoid partitions.",
        },
      ],
      drills: [
        { task: "Classify 10 features of an app you use daily as CP or AP and explain why.", minutes: 20 },
        { task: "Read about how one real DB (e.g. DynamoDB) lets you tune consistency per request.", minutes: 20 },
      ],
    },
    {
      id: "consensus",
      title: "Consistency Models & Consensus",
      summary: "How machines agree when some of them fail.",
      minutes: 17,
      sections: [
        {
          heading: "Consistency spectrum",
          body: "Linearizable (strongest): the system behaves like a single copy with real-time order. Sequential and causal consistency preserve weaker orderings. Read-your-writes and monotonic reads are session guarantees. Eventual consistency (weakest) means replicas converge if writes stop. Stronger guarantees cost more latency.",
        },
        {
          heading: "Consensus: Raft and Paxos",
          body: "Consensus algorithms let a cluster agree on a value or log despite failures. Raft elects a leader using terms and majority votes, and the leader replicates log entries that commit once a majority has them. With 2f+1 nodes you tolerate f failures, so 5 nodes survive 2. etcd, ZooKeeper and Consul use consensus for config, leader election and locks.",
        },
        {
          heading: "Conflicts and clocks",
          body: "Wall clocks drift, so don't order events by timestamps alone. Lamport clocks give causal ordering; vector clocks detect concurrent conflicting writes. CRDTs (conflict-free replicated data types) merge automatically, which powers collaborative editors and offline-first apps. Last-write-wins is simple but silently drops data.",
        },
      ],
      keyPoints: [
        "2f + 1 nodes tolerate f failures in majority-quorum consensus.",
        "Use etcd/ZooKeeper for leader election and distributed locks.",
        "Vector clocks detect conflicts; CRDTs resolve them automatically.",
      ],
      flashcards: [
        { front: "How many failures does a 5-node Raft cluster tolerate?", back: "2 (needs a majority of 3)." },
        { front: "What is a CRDT?", back: "A data type whose replicas can be updated independently and always merge consistently." },
        { front: "Linearizability?", back: "Operations appear instantaneous and in real-time order, as on a single copy." },
      ],
      quiz: [
        {
          q: "Why do consensus clusters use odd sizes like 3 or 5?",
          options: ["Tradition", "Majority quorums: an even node adds cost without extra fault tolerance", "Faster CPUs", "License limits"],
          answer: 1,
          explain: "4 nodes tolerate 1 failure, the same as 3.",
        },
        {
          q: "Google Docs-style simultaneous editing relies on…",
          options: ["Last write wins", "OT or CRDTs", "2PC", "Bigger servers"],
          answer: 1,
          explain: "They merge concurrent edits without losing data.",
        },
        {
          q: "You need exactly one active scheduler among 3 instances. Use…",
          options: ["Random choice", "Leader election via etcd/ZooKeeper", "DNS", "Cron on each"],
          answer: 1,
          explain: "Consensus-backed leases give safe single leaders.",
        },
        {
          q: "Ordering events from different servers by wall-clock timestamps is risky because…",
          options: ["Clocks drift and skew", "Timestamps are too big", "It's too slow", "It's illegal"],
          answer: 0,
          explain: "Use logical clocks for causality.",
        },
      ],
      drills: [
        { task: "Play with the Raft visualization (search 'raft visualization'): kill leaders and watch elections.", minutes: 20 },
        { task: "Implement a G-Counter CRDT and merge two replicas.", minutes: 30 },
      ],
    },
    {
      id: "consistent-hashing",
      title: "Consistent Hashing",
      summary: "Distribute keys so adding a node moves little data.",
      minutes: 12,
      sections: [
        {
          heading: "The problem with mod N",
          body: "hash(key) % N assigns keys to N servers, but changing N remaps almost every key. That causes massive cache misses or data movement whenever you scale or a node dies.",
        },
        {
          heading: "The ring",
          body: "Place servers and keys on a hash ring. Each key belongs to the first server clockwise. Adding or removing a server moves only about 1/N of the keys. Virtual nodes (many points per server) smooth out uneven load and let stronger machines take more.",
        },
        {
          heading: "Where it's used",
          body: "Distributed caches (Memcached clients), Dynamo-style databases (DynamoDB, Cassandra), CDNs and load balancers for sticky routing. Replication on the ring: store each key on the next R distinct servers clockwise.",
        },
      ],
      keyPoints: [
        "mod N reshuffles nearly everything when N changes.",
        "Consistent hashing moves ~K/N keys per change.",
        "Virtual nodes fix load imbalance.",
      ],
      flashcards: [
        { front: "Keys moved when adding a node with consistent hashing?", back: "About K/N (only the neighbors' share)." },
        { front: "Purpose of virtual nodes?", back: "Even out key distribution and support heterogeneous capacity." },
        { front: "Replication on a hash ring?", back: "Store on the next R distinct nodes clockwise." },
      ],
      quiz: [
        {
          q: "With hash % N caching, adding 1 server to 10 causes…",
          options: ["~10% misses", "~90% of keys to remap (cache mostly cold)", "No change", "Data corruption"],
          answer: 1,
          explain: "Most keys' mod results change.",
        },
        {
          q: "Consistent hashing with 3 physical nodes has very uneven load. Fix?",
          options: ["Remove a node", "Add virtual nodes per server", "Use mod N", "Bigger keys"],
          answer: 1,
          explain: "Many points per server averages out arcs.",
        },
        {
          q: "Which system famously uses consistent hashing?",
          options: ["SQLite", "Amazon Dynamo / Cassandra", "Excel", "Git"],
          answer: 1,
          explain: "Dynamo-style stores partition data on a ring.",
        },
        {
          q: "A key's owner on the ring is…",
          options: ["The node with the smallest id", "The first node clockwise from the key's hash", "Random", "The busiest node"],
          answer: 1,
          explain: "Walk clockwise to the next node.",
        },
      ],
      drills: [
        { task: "Implement a consistent hash ring with virtual nodes; measure key movement when adding a node.", minutes: 45 },
        { task: "Explain consistent hashing out loud in under 2 minutes (record yourself).", minutes: 10 },
      ],
    },
    {
      id: "reliability",
      title: "Reliability & Observability",
      summary: "Design for failure, and see it when it happens.",
      minutes: 15,
      sections: [
        {
          heading: "Failure handling",
          body: "Timeouts on every network call. Retries with exponential backoff and jitter, only for idempotent operations. Circuit breakers stop calling a failing dependency and fail fast, then probe to recover. Bulkheads isolate resources so one bad dependency can't exhaust all threads. Graceful degradation: show cached or partial results.",
        },
        {
          heading: "Observability",
          body: "Three pillars: metrics (aggregates like QPS, error rate, latency percentiles), logs (structured events with request ids) and traces (a request's path across services, as in OpenTelemetry). Watch p99 latency, not averages. The RED method (Rate, Errors, Duration) suits services; USE (Utilization, Saturation, Errors) suits resources.",
        },
        {
          heading: "SLOs and incidents",
          body: "SLI: a measurement (successful requests %). SLO: the target (99.9% over 30 days). The error budget is the allowed failure, and once it's spent you prioritize reliability over features. Alert on symptoms users feel, not every CPU spike. Run blameless postmortems after incidents.",
        },
      ],
      keyPoints: [
        "Timeouts + backoff retries + circuit breakers by default.",
        "Track p50/p95/p99 latency; averages hide pain.",
        "Error budgets turn reliability into an engineering decision.",
      ],
      flashcards: [
        { front: "Circuit breaker states?", back: "Closed (normal), Open (fail fast), Half-open (test recovery)." },
        { front: "SLI vs SLO vs SLA?", back: "Indicator (measurement), objective (internal target), agreement (contract with penalties)." },
        { front: "RED method?", back: "Rate, Errors, Duration: key service metrics." },
      ],
      quiz: [
        {
          q: "A downstream service hangs, and your threads pile up waiting forever. Missing?",
          options: ["Indexes", "Timeouts and a circuit breaker", "Bigger logs", "More features"],
          answer: 1,
          explain: "Without timeouts, one slow dependency takes you down too.",
        },
        {
          q: "Average latency is 50 ms but users complain of slowness. Look at…",
          options: ["The mean again", "p99 / tail latency", "CPU temperature", "Number of commits"],
          answer: 1,
          explain: "Tail latency hides behind averages.",
        },
        {
          q: "To follow one request through 12 microservices, use…",
          options: ["Distributed tracing", "Bigger dashboards", "Email", "Cron"],
          answer: 0,
          explain: "Traces with propagated context show the full path.",
        },
        {
          q: "Your monthly error budget is exhausted. Typical policy?",
          options: ["Ship faster", "Freeze risky launches and focus on reliability", "Ignore it", "Lower the SLO silently"],
          answer: 1,
          explain: "Error budgets balance velocity and reliability.",
        },
      ],
      drills: [
        { task: "Wrap an HTTP client with timeout, retries with jitter and a circuit breaker.", minutes: 45 },
        { task: "Define SLIs/SLOs and 3 alerts for a service you know.", minutes: 20 },
      ],
    },
  ],
};
