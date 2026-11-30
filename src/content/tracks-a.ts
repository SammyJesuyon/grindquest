import type { Track } from "@/lib/types";

export const foundations: Track = {
  id: "foundations",
  title: "Foundations",
  icon: "🧱",
  description: "Complexity, hardware, concurrency and networking: the physics every system obeys.",
  hoursToPro: 25,
  topics: [
    {
      id: "big-o",
      title: "Big-O & Complexity",
      summary: "Reason about how time and memory grow as input grows.",
      minutes: 12,
      sections: [
        {
          heading: "Why growth rate matters",
          body: "Big-O describes how cost scales with input size n, ignoring constants. An O(n²) algorithm that is fast at n=100 can take hours at n=1,000,000, while O(n log n) stays practical. Interviews and production incidents both punish the wrong growth rate.",
        },
        {
          heading: "The common classes",
          body: "O(1) hash lookup, O(log n) binary search or balanced-tree lookup, O(n) single pass, O(n log n) good sorting, O(n²) nested loops over the same input, O(2ⁿ) brute-force subsets. Space complexity follows the same notation for extra memory.",
        },
        {
          heading: "Amortized and average cases",
          body: "A dynamic array append is O(1) amortized: most appends are cheap, the occasional resize is O(n), but averaged over many operations the cost is constant. Hash tables are O(1) average but O(n) worst case with many collisions.",
        },
      ],
      keyPoints: [
        "Drop constants and lower-order terms: 3n² + 10n → O(n²).",
        "Nested loops over the same input usually mean O(n²).",
        "Halving the problem each step gives O(log n).",
      ],
      flashcards: [
        { front: "Complexity of binary search?", back: "O(log n) time, O(1) extra space (iterative)." },
        { front: "What does amortized O(1) mean?", back: "Average cost per operation over a sequence is constant, even if some single operations are expensive." },
        { front: "Comparison sort lower bound?", back: "Ω(n log n) comparisons." },
      ],
      quiz: [
        {
          q: "A loop runs n times and inside it a binary search runs over n items. Overall time?",
          options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
          answer: 1,
          explain: "n iterations × O(log n) per search = O(n log n).",
        },
        {
          q: "Which is the best average-case lookup structure for exact key matches?",
          options: ["Sorted array", "Linked list", "Hash map", "Binary heap"],
          answer: 2,
          explain: "Hash maps give O(1) average lookup; sorted arrays are O(log n), lists and heaps O(n).",
        },
        {
          q: "Appending to a dynamic array that doubles when full costs…",
          options: ["O(n) every time", "O(log n)", "O(1) amortized", "O(n²) total"],
          answer: 2,
          explain: "Doubling means total copy work is ~2n for n appends, so each is O(1) amortized.",
        },
        {
          q: "Generating all subsets of n items is…",
          options: ["O(n²)", "O(2ⁿ)", "O(n!)", "O(n log n)"],
          answer: 1,
          explain: "Each item is in or out of a subset: 2ⁿ subsets.",
        },
      ],
      drills: [
        { task: "Write the Big-O for 5 functions in your current codebase and look for one hidden O(n²).", minutes: 15 },
        { task: "Solve 2 easy problems on any judge site and state time/space complexity before coding.", minutes: 30 },
      ],
    },
    {
      id: "latency",
      title: "Latency Numbers & Estimation",
      summary: "Know how fast memory, disk and network are, then estimate capacity on a napkin.",
      minutes: 14,
      sections: [
        {
          heading: "The latency ladder",
          body: "Roughly: L1 cache ~1 ns, main memory ~100 ns, SSD random read ~100 µs, a round trip inside one datacenter ~0.5 ms, disk seek ~10 ms, a cross-continent round trip ~150 ms. Each step is about 100–1000× slower than the one before, which is why caching and data locality dominate design.",
        },
        {
          heading: "Back-of-the-envelope estimation",
          body: "Start from users: 100M daily active users × 10 requests/day = 1B requests/day ≈ 12K requests/second on average (a day has ~86,400 s; round to 100K). Peak is often 2–5× the average. Storage = items/day × bytes/item × retention.",
        },
        {
          heading: "Handy powers",
          body: "2¹⁰ ≈ 1 thousand (KB), 2²⁰ ≈ 1 million (MB), 2³⁰ ≈ 1 billion (GB), 2⁴⁰ ≈ 1 trillion (TB). A single modern server handles thousands to tens of thousands of simple requests per second, and memory boxes commonly hold 64–512 GB.",
        },
      ],
      keyPoints: [
        "Memory is ~1000× faster than SSD and ~100,000× faster than a cross-region call.",
        "1 day ≈ 10⁵ seconds is the key shortcut for QPS math.",
        "Always estimate peak, not just average, load.",
      ],
      flashcards: [
        { front: "Main memory reference latency?", back: "~100 nanoseconds." },
        { front: "1B requests/day ≈ how many QPS?", back: "~12,000 QPS average (1e9 / 86,400)." },
        { front: "Round trip within a datacenter?", back: "~0.5 milliseconds." },
      ],
      quiz: [
        {
          q: "Which is the slowest?",
          options: ["Main memory read", "SSD random read", "Round trip US↔Europe", "Same-datacenter round trip"],
          answer: 2,
          explain: "Cross-continent round trips are ~100–150 ms, far slower than the others.",
        },
        {
          q: "50M users each upload 2 photos/day at 500 KB. Daily new storage is about…",
          options: ["50 GB", "500 GB", "50 TB", "5 PB"],
          answer: 2,
          explain: "50M × 2 = 100M photos × 500 KB = 5×10¹³ bytes ≈ 50 TB per day.",
        },
        {
          q: "An app averages 2,000 QPS. A reasonable peak to design for is…",
          options: ["2,000", "4,000–10,000", "200", "2,000,000"],
          answer: 1,
          explain: "Peaks are typically 2–5× average traffic.",
        },
        {
          q: "Why does caching in memory help so much?",
          options: ["Memory is cheaper than disk", "Memory reads are orders of magnitude faster than disk or network", "Caches never go stale", "It removes the need for a database"],
          answer: 1,
          explain: "The latency gap between RAM and disk/network is 1000×+.",
        },
      ],
      drills: [
        { task: "Estimate QPS, storage per year and bandwidth for a Twitter-like app with 200M DAU.", minutes: 20 },
        { task: "Memorize the latency ladder, then write it from memory.", minutes: 10 },
      ],
    },
    {
      id: "concurrency",
      title: "Processes, Threads & Concurrency",
      summary: "Run work in parallel without corrupting shared state.",
      minutes: 15,
      sections: [
        {
          heading: "Processes vs threads",
          body: "A process has its own memory space; threads within a process share memory. Threads are cheaper to create and communicate through shared memory, but that sharing is exactly what causes race conditions. Processes are isolated and communicate via IPC, pipes, sockets or files.",
        },
        {
          heading: "Races, locks and deadlocks",
          body: "A race condition happens when the result depends on timing, such as two threads doing read-modify-write on a counter. Mutexes make critical sections exclusive. Deadlock needs four conditions: mutual exclusion, hold-and-wait, no preemption and circular wait. Acquiring locks in a consistent global order breaks the cycle.",
        },
        {
          heading: "Async I/O and the event loop",
          body: "For I/O-bound work, an event loop (Node.js, Python asyncio) handles thousands of connections on few threads by never blocking while waiting. CPU-bound work still needs multiple cores via threads or processes. Choose the model by whether you wait on I/O or burn CPU.",
        },
      ],
      keyPoints: [
        "Shared mutable state + concurrency = races. Lock it, make it immutable or confine it.",
        "Consistent lock ordering prevents deadlocks.",
        "Async excels at I/O-bound work; parallelism is for CPU-bound work.",
      ],
      flashcards: [
        { front: "Four conditions for deadlock?", back: "Mutual exclusion, hold and wait, no preemption, circular wait." },
        { front: "Thread vs process memory?", back: "Threads share their process's memory; processes are isolated." },
        { front: "What is a race condition?", back: "A bug where the outcome depends on the relative timing of concurrent operations." },
      ],
      quiz: [
        {
          q: "Two threads run `count = count + 1` 1000 times each without locks. Final count is…",
          options: ["Always 2000", "Possibly less than 2000", "Always 1000", "Always more than 2000"],
          answer: 1,
          explain: "The read-modify-write is not atomic, so updates can be lost.",
        },
        {
          q: "The simplest reliable way to prevent deadlock between two locks A and B?",
          options: ["Use more threads", "Always acquire A before B everywhere", "Use sleep() between acquires", "Increase timeouts"],
          answer: 1,
          explain: "A global lock order removes circular wait.",
        },
        {
          q: "A web server mostly waits on database calls. Best model for high concurrency?",
          options: ["One process per request", "Async event loop / non-blocking I/O", "Spin locks", "Single blocking thread"],
          answer: 1,
          explain: "I/O-bound workloads benefit from non-blocking I/O handling many waits concurrently.",
        },
        {
          q: "Which is NOT shared between threads of the same process?",
          options: ["Heap", "Global variables", "Each thread's stack", "Open file descriptors"],
          answer: 2,
          explain: "Each thread has its own stack; heap, globals and file descriptors are shared.",
        },
      ],
      drills: [
        { task: "Write a program with a deliberate race on a counter, then fix it with a mutex and with an atomic.", minutes: 25 },
        { task: "Implement a bounded producer/consumer queue in your main language.", minutes: 30 },
      ],
    },
    {
      id: "networking",
      title: "Networking: TCP, HTTP, DNS",
      summary: "What actually happens between a click and a response.",
      minutes: 15,
      sections: [
        {
          heading: "TCP vs UDP",
          body: "TCP gives reliable, ordered byte streams with a 3-way handshake, retransmission and congestion control. UDP sends independent datagrams with no delivery guarantee, which makes it lower latency for games, voice and video, or as the base for protocols like QUIC (HTTP/3).",
        },
        {
          heading: "HTTP and TLS",
          body: "HTTP is request/response: methods (GET, POST, PUT, PATCH, DELETE), status codes (2xx success, 3xx redirect, 4xx client error, 5xx server error) and headers. HTTP/1.1 reuses connections with keep-alive, HTTP/2 multiplexes many streams over one TCP connection, and HTTP/3 runs over QUIC to avoid TCP head-of-line blocking. TLS adds encryption and server identity via certificates.",
        },
        {
          heading: "DNS and the request path",
          body: "Typing a URL triggers a DNS lookup (browser cache → OS → resolver → root → TLD → authoritative server), then TCP + TLS handshakes, then the HTTP request, often via a CDN or load balancer. DNS records: A/AAAA map a name to an IP, CNAME aliases a name, MX handles mail. TTLs control caching.",
        },
      ],
      keyPoints: [
        "TCP = reliable and ordered; UDP = fast and best-effort.",
        "4xx means the client was wrong; 5xx means the server failed.",
        "DNS is a cached, hierarchical lookup controlled by TTLs.",
      ],
      flashcards: [
        { front: "What does HTTP/2 multiplexing solve?", back: "Many concurrent requests over one connection without HTTP-level head-of-line blocking." },
        { front: "Status code for rate limited?", back: "429 Too Many Requests." },
        { front: "A vs CNAME record?", back: "A maps a name to an IPv4 address; CNAME aliases one name to another name." },
      ],
      quiz: [
        {
          q: "A live multiplayer game sends player positions 30×/second. Best transport?",
          options: ["TCP", "UDP", "SMTP", "FTP"],
          answer: 1,
          explain: "Stale positions are useless; UDP avoids retransmission delay.",
        },
        {
          q: "A request returns 503. Most likely meaning?",
          options: ["Bad request body", "Not authenticated", "Server overloaded or unavailable", "Resource moved"],
          answer: 2,
          explain: "503 Service Unavailable is a server-side capacity or availability issue.",
        },
        {
          q: "Which HTTP method is idempotent by definition?",
          options: ["POST", "PUT", "PATCH (always)", "CONNECT"],
          answer: 1,
          explain: "PUT replaces a resource, so repeating it yields the same state.",
        },
        {
          q: "HTTP/3 runs on top of…",
          options: ["TCP", "QUIC over UDP", "WebSockets", "SCTP"],
          answer: 1,
          explain: "HTTP/3 uses QUIC, which runs over UDP.",
        },
      ],
      drills: [
        { task: "Run `curl -v https://example.com` and label each phase: DNS, TCP, TLS, request, response.", minutes: 10 },
        { task: "Use `dig` to trace DNS resolution for 3 domains and note the TTLs.", minutes: 15 },
      ],
    },
  ],
};

export const dsa: Track = {
  id: "dsa",
  title: "DSA Patterns",
  icon: "🧩",
  description: "The pattern library behind most coding interviews.",
  hoursToPro: 90,
  topics: [
    {
      id: "hashing-two-pointers",
      title: "Hashing & Two Pointers",
      summary: "Trade memory for speed, and walk arrays from both ends.",
      minutes: 14,
      sections: [
        {
          heading: "Hash maps as a superpower",
          body: "Many O(n²) brute-force problems become O(n) with a hash map: store what you've seen, then ask 'have I seen the complement?' Two Sum, anagram grouping, counting frequencies and detecting duplicates all follow this pattern.",
        },
        {
          heading: "Two pointers",
          body: "On sorted arrays, put a pointer at each end and move inward based on a comparison. That solves pair sums, container-with-most-water and three-sum (sort, then fix one element and two-pointer the rest) in O(n) or O(n²) instead of O(n³). A fast/slow pointer pair detects cycles in linked lists.",
        },
        {
          heading: "Spotting the pattern",
          body: "Signals for a hash map: 'find pairs', 'count occurrences', 'first unique'. Signals for two pointers: a sorted input, 'in place', palindromes, or merging two sorted lists.",
        },
      ],
      keyPoints: [
        "Seen-set / complement lookup turns O(n²) into O(n).",
        "Sorted input is a strong hint for two pointers.",
        "Fast/slow pointers detect cycles in O(1) space.",
      ],
      flashcards: [
        { front: "Two Sum optimal approach?", back: "One pass with a hash map from value → index, checking target − x. O(n)." },
        { front: "How to detect a linked-list cycle in O(1) space?", back: "Floyd's tortoise and hare (fast/slow pointers)." },
        { front: "3Sum complexity with sorting + two pointers?", back: "O(n²)." },
      ],
      quiz: [
        {
          q: "Check if a string is a palindrome in O(1) extra space:",
          options: ["Reverse into a new string", "Two pointers from both ends", "Hash map of characters", "Sort the string"],
          answer: 1,
          explain: "Compare s[i] and s[j] moving inward: O(n) time, O(1) space.",
        },
        {
          q: "Group anagrams efficiently. Best key for the hash map?",
          options: ["String length", "Sorted characters or a letter-count tuple", "First letter", "Hash of the original string"],
          answer: 1,
          explain: "All anagrams share the same sorted form or count signature.",
        },
        {
          q: "Find whether any pair in an unsorted array sums to k in O(n):",
          options: ["Nested loops", "Hash set of seen numbers", "Binary search each element", "Sort then scan (O(n))"],
          answer: 1,
          explain: "For each x check if k − x is in the set; sorting would cost O(n log n).",
        },
        {
          q: "Fast/slow pointers meet inside a linked list. This proves…",
          options: ["The list is sorted", "The list has a cycle", "The list has even length", "Nothing"],
          answer: 1,
          explain: "They can only meet if the fast pointer loops back around.",
        },
      ],
      drills: [
        { task: "Solve: Two Sum, Valid Anagram, Group Anagrams, Top K Frequent Elements.", minutes: 60 },
        { task: "Solve: Valid Palindrome, 3Sum, Container With Most Water, Linked List Cycle.", minutes: 60 },
      ],
    },
    {
      id: "window-binary-search",
      title: "Sliding Window & Binary Search",
      summary: "Process contiguous ranges and cut search spaces in half.",
      minutes: 14,
      sections: [
        {
          heading: "Sliding window",
          body: "For 'longest/shortest subarray or substring with property X', grow a window with a right pointer and shrink from the left when the property breaks. Each element enters and leaves once: O(n). Keep window state in a counter or set.",
        },
        {
          heading: "Binary search beyond arrays",
          body: "Binary search works on any monotonic predicate: 'is answer ≥ x feasible?' Use it to find the minimum capacity to ship packages in D days, the smallest speed to eat bananas, or rotated-array pivots. Template: lo, hi, mid = lo + (hi − lo) / 2, then keep the half that can contain the answer.",
        },
        {
          heading: "Avoiding off-by-one bugs",
          body: "Decide whether your interval is [lo, hi] or [lo, hi), keep that invariant on every update, and test on arrays of length 0, 1 and 2. That habit removes most binary-search bugs.",
        },
      ],
      keyPoints: [
        "Contiguous + optimize length → sliding window.",
        "Monotonic yes/no predicate → binary search on the answer.",
        "Pick one interval convention and never mix them.",
      ],
      flashcards: [
        { front: "Longest substring without repeating chars, approach?", back: "Sliding window with a set/last-seen map; shrink left on repeat. O(n)." },
        { front: "What is 'binary search on the answer'?", back: "Binary search over possible answer values using a monotonic feasibility check." },
        { front: "Safe midpoint formula?", back: "mid = lo + (hi - lo) / 2 (avoids overflow)." },
      ],
      quiz: [
        {
          q: "Max sum of any subarray of exactly length k. Best approach?",
          options: ["All subarrays O(n·k)", "Fixed-size sliding window O(n)", "Sort first", "Binary search"],
          answer: 1,
          explain: "Add the new element and subtract the one leaving the window.",
        },
        {
          q: "Minimum ship capacity to deliver within D days uses…",
          options: ["DP over days", "Binary search on capacity with a greedy check", "BFS", "Heap of weights"],
          answer: 1,
          explain: "Feasibility is monotonic in capacity, so binary search the answer.",
        },
        {
          q: "Binary search requires…",
          options: ["A hash map", "A monotonic / sorted search space", "Unique values only", "A linked list"],
          answer: 1,
          explain: "You must be able to discard half based on one comparison.",
        },
        {
          q: "Sliding window runs in O(n) because…",
          options: ["It sorts once", "Each element is added and removed at most once", "It uses recursion", "It skips elements"],
          answer: 1,
          explain: "Both pointers only move forward: at most 2n moves.",
        },
      ],
      drills: [
        { task: "Solve: Best Time to Buy/Sell Stock, Longest Substring Without Repeating, Minimum Window Substring.", minutes: 60 },
        { task: "Solve: Binary Search, Search in Rotated Array, Koko Eating Bananas.", minutes: 50 },
      ],
    },
    {
      id: "trees-graphs",
      title: "Trees & Graphs (BFS/DFS)",
      summary: "Traverse hierarchies and networks systematically.",
      minutes: 16,
      sections: [
        {
          heading: "Tree traversals",
          body: "DFS (pre/in/post-order) goes deep with recursion or a stack. BFS goes level by level with a queue. In-order traversal of a BST yields sorted order. Most tree problems are 'combine the answers from the left and right subtrees': height, diameter, balanced check, lowest common ancestor.",
        },
        {
          heading: "Graph representations and search",
          body: "Store graphs as adjacency lists (sparse) or matrices (dense). BFS finds shortest paths in unweighted graphs. DFS finds connected components, cycles and topological order. Always keep a visited set, because graphs have cycles and trees don't.",
        },
        {
          heading: "Topological sort and Dijkstra",
          body: "Topological sort (Kahn's algorithm with in-degrees, or DFS post-order) orders tasks with dependencies, such as course schedules and build systems. Dijkstra finds shortest paths with non-negative weights using a min-heap in O((V+E) log V). Grids are graphs too: each cell has up to 4 neighbors.",
        },
      ],
      keyPoints: [
        "Shortest path, unweighted → BFS. Weighted (non-negative) → Dijkstra.",
        "Dependencies / ordering → topological sort.",
        "Never traverse a graph without a visited set.",
      ],
      flashcards: [
        { front: "Which traversal gives a BST's sorted order?", back: "In-order (left, node, right)." },
        { front: "Kahn's algorithm?", back: "Topological sort: repeatedly remove nodes with in-degree 0 using a queue." },
        { front: "Dijkstra complexity with a binary heap?", back: "O((V + E) log V)." },
      ],
      quiz: [
        {
          q: "Fewest moves for a knight between two squares (unweighted):",
          options: ["DFS", "BFS", "Dijkstra required", "Binary search"],
          answer: 1,
          explain: "BFS explores by distance layers, so the first hit is the shortest path.",
        },
        {
          q: "Can all courses be finished given prerequisites? This is…",
          options: ["Cycle detection / topological sort", "Minimum spanning tree", "Union of intervals", "Two pointers"],
          answer: 0,
          explain: "A valid order exists only if the prerequisite graph is acyclic.",
        },
        {
          q: "Count islands in a grid of 1s and 0s:",
          options: ["Sort cells", "DFS/BFS flood fill from each unvisited land cell", "Dijkstra", "Heap"],
          answer: 1,
          explain: "Each flood fill marks one connected component.",
        },
        {
          q: "Dijkstra fails with…",
          options: ["Cycles", "Negative edge weights", "Undirected graphs", "Disconnected graphs"],
          answer: 1,
          explain: "Negative weights break the greedy finalization; use Bellman-Ford.",
        },
      ],
      drills: [
        { task: "Solve: Max Depth, Invert Tree, Lowest Common Ancestor, Level Order Traversal.", minutes: 60 },
        { task: "Solve: Number of Islands, Course Schedule, Network Delay Time.", minutes: 70 },
      ],
    },
    {
      id: "dynamic-programming",
      title: "Dynamic Programming & Heaps",
      summary: "Reuse sub-answers, and always grab the best next item.",
      minutes: 18,
      sections: [
        {
          heading: "DP in 4 steps",
          body: "1) Define the state: what does dp[i] mean? 2) Write the recurrence from smaller states. 3) Set base cases. 4) Choose top-down memoization or bottom-up tabulation. Classic shapes: 1D (climbing stairs, house robber), 2D grid or two strings (edit distance, LCS), and knapsack (coin change).",
        },
        {
          heading: "Recognizing DP",
          body: "Signals: 'count the ways', 'min/max cost', 'is it possible', with choices at each step and overlapping subproblems. If greedy fails on a small counterexample, try DP.",
        },
        {
          heading: "Heaps and top-K",
          body: "A heap gives O(log n) insert and pop of the min or max. For the top K of n items, keep a min-heap of size K: O(n log K). Merging K sorted lists and finding a streaming median (two heaps) are classic heap problems. Heaps also power schedulers and Dijkstra.",
        },
      ],
      keyPoints: [
        "State → recurrence → base case → order of evaluation.",
        "Overlapping subproblems + optimal substructure = DP.",
        "Top-K → size-K heap; median stream → two heaps.",
      ],
      flashcards: [
        { front: "Coin change (min coins) recurrence?", back: "dp[a] = min(dp[a − c] + 1) over coins c; dp[0] = 0." },
        { front: "Top K largest of n items efficiently?", back: "Min-heap of size K: O(n log K)." },
        { front: "Memoization vs tabulation?", back: "Top-down recursion with cache vs bottom-up filling of a table." },
      ],
      quiz: [
        {
          q: "Ways to climb n stairs taking 1 or 2 steps: dp[n] =",
          options: ["dp[n-1] × 2", "dp[n-1] + dp[n-2]", "n²", "dp[n-2]"],
          answer: 1,
          explain: "The last step was a 1 or a 2: Fibonacci recurrence.",
        },
        {
          q: "Edit distance between two strings is typically…",
          options: ["Greedy", "2D DP over prefixes", "BFS", "Heap"],
          answer: 1,
          explain: "dp[i][j] = cost to convert prefix i into prefix j.",
        },
        {
          q: "Maintain the running median of a stream:",
          options: ["Sort each time", "Two heaps (max-heap low half, min-heap high half)", "Hash map", "Stack"],
          answer: 1,
          explain: "Balanced heaps give O(log n) insert and O(1) median.",
        },
        {
          q: "Greedy coin change fails for coins {1,3,4} and amount 6 because…",
          options: ["It picks 4+1+1 (3 coins) but 3+3 (2 coins) is optimal", "It loops forever", "It can't use 1", "It overflows"],
          answer: 0,
          explain: "Locally best choices aren't globally optimal here, so you need DP.",
        },
      ],
      drills: [
        { task: "Solve: Climbing Stairs, House Robber, Coin Change, Longest Increasing Subsequence.", minutes: 80 },
        { task: "Solve: Kth Largest Element, Merge K Sorted Lists, Find Median from Data Stream.", minutes: 70 },
      ],
    },
  ],
};

export const craft: Track = {
  id: "craft",
  title: "Software Craft",
  icon: "🛠️",
  description: "Code that teams can read, change, test and ship safely.",
  hoursToPro: 30,
  topics: [
    {
      id: "clean-code-solid",
      title: "Clean Code & SOLID",
      summary: "Write code that's easy to change.",
      minutes: 12,
      sections: [
        {
          heading: "Readability first",
          body: "Code is read far more often than it is written. Use intention-revealing names, small functions that do one thing, and early returns instead of deep nesting. Comments should explain why; the code should explain what.",
        },
        {
          heading: "SOLID",
          body: "Single Responsibility: one reason to change. Open/Closed: extend without modifying. Liskov Substitution: subtypes must honor the parent's contract. Interface Segregation: many small interfaces beat one fat one. Dependency Inversion: depend on abstractions, and inject dependencies so code is testable.",
        },
        {
          heading: "Coupling and cohesion",
          body: "Aim for high cohesion (related things together) and low coupling (modules know little about each other). DRY removes duplicated knowledge, not just duplicated text. Copying code is fine until the third time (rule of three); premature abstraction costs more than duplication.",
        },
      ],
      keyPoints: [
        "Names and small functions beat clever code.",
        "Dependency injection makes code testable and swappable.",
        "Low coupling + high cohesion is the goal behind most principles.",
      ],
      flashcards: [
        { front: "Single Responsibility Principle?", back: "A module should have one reason to change." },
        { front: "Dependency Inversion?", back: "High-level code depends on abstractions, not concrete low-level details." },
        { front: "Liskov Substitution?", back: "Subtypes must be usable anywhere the base type is expected without breaking behavior." },
      ],
      quiz: [
        {
          q: "A `ReportService` formats HTML, queries SQL and sends email. Which principle does it violate most?",
          options: ["Liskov", "Single Responsibility", "Interface Segregation", "Open/Closed"],
          answer: 1,
          explain: "It has three independent reasons to change.",
        },
        {
          q: "A `Square extends Rectangle` breaks when setWidth also changes height. This violates…",
          options: ["DRY", "Liskov Substitution", "YAGNI", "KISS"],
          answer: 1,
          explain: "Code expecting a Rectangle gets surprising behavior.",
        },
        {
          q: "Passing a `Clock` interface into a class instead of calling `Date.now()` inside it mainly improves…",
          options: ["Performance", "Testability via dependency inversion", "Security", "Memory"],
          answer: 1,
          explain: "Tests can inject a fake clock.",
        },
        {
          q: "When is duplication acceptable?",
          options: ["Never", "When abstracting would couple unrelated concepts prematurely", "Only in tests", "Always"],
          answer: 1,
          explain: "The wrong abstraction is costlier than a little duplication.",
        },
      ],
      drills: [
        { task: "Refactor one long function (>50 lines) in your code into small, well-named functions.", minutes: 30 },
        { task: "Find one hard-coded dependency and inject it instead; write a test with a fake.", minutes: 30 },
      ],
    },
    {
      id: "design-patterns",
      title: "Design Patterns",
      summary: "A shared vocabulary for recurring design problems.",
      minutes: 14,
      sections: [
        {
          heading: "Creational",
          body: "Factory hides which concrete class gets created. Builder constructs complex objects step by step. Singleton guarantees one instance, but it's often an anti-pattern because it's hidden global state that is hard to test; prefer injecting a single instance.",
        },
        {
          heading: "Structural",
          body: "Adapter wraps an incompatible interface. Decorator adds behavior by wrapping, like logging or caching around a service. Facade gives a simple front to a complex subsystem. Proxy controls access, for example lazy loading or remote calls.",
        },
        {
          heading: "Behavioral",
          body: "Strategy swaps algorithms behind one interface (pricing rules, compression). Observer notifies subscribers of changes (events, UI state). Command turns actions into objects (undo/redo, job queues). State changes an object's behavior based on its internal state machine.",
        },
      ],
      keyPoints: [
        "Strategy replaces sprawling if/else on 'type'.",
        "Decorator adds cross-cutting behavior without editing the original.",
        "Patterns are tools, not goals. Use them when the problem appears.",
      ],
      flashcards: [
        { front: "Pattern for undo/redo?", back: "Command (often with a history stack)." },
        { front: "Decorator vs inheritance?", back: "Decorator composes behavior at runtime by wrapping; inheritance fixes it at compile time." },
        { front: "Observer pattern use case?", back: "Event systems: subscribers are notified when a subject changes." },
      ],
      quiz: [
        {
          q: "A payment system supports Stripe, PayPal and crypto with the same `pay()` call. Pattern?",
          options: ["Singleton", "Strategy", "Builder", "Facade"],
          answer: 1,
          explain: "Interchangeable algorithms behind one interface.",
        },
        {
          q: "You must use a legacy XML client where your code expects a JSON interface. Pattern?",
          options: ["Adapter", "Observer", "Command", "State"],
          answer: 0,
          explain: "Adapter converts one interface into another.",
        },
        {
          q: "Add caching around a repository without modifying it:",
          options: ["Decorator / Proxy", "Factory", "Singleton", "Template method"],
          answer: 0,
          explain: "Wrap the repository with the same interface and add caching.",
        },
        {
          q: "A vending machine behaves differently when idle, has money, or is dispensing. Pattern?",
          options: ["State", "Builder", "Adapter", "Flyweight"],
          answer: 0,
          explain: "The State pattern models behavior per state.",
        },
      ],
      drills: [
        { task: "Low-level design: model a parking lot with classes, using at least Strategy and Factory.", minutes: 45 },
        { task: "Implement an event bus (Observer) with subscribe/unsubscribe/publish.", minutes: 25 },
      ],
    },
    {
      id: "testing",
      title: "Testing Strategy",
      summary: "Ship fast without breaking things.",
      minutes: 12,
      sections: [
        {
          heading: "The test pyramid",
          body: "Many fast unit tests at the base, fewer integration tests in the middle, and a handful of end-to-end tests at the top. Unit tests check logic in isolation, integration tests check real boundaries such as DB and HTTP, and E2E tests check user journeys. Inverting the pyramid gives slow, flaky suites.",
        },
        {
          heading: "Good tests",
          body: "Arrange–Act–Assert. Test behavior, not implementation details. Each test should be deterministic and independent. Mock at boundaries you don't own (payment APIs, the clock) and prefer real implementations or fakes inside your system.",
        },
        {
          heading: "TDD and coverage",
          body: "TDD (red → green → refactor) drives simple designs. Coverage tells you what isn't tested, not that tested code is correct. Aim for confidence in critical paths over a coverage number.",
        },
      ],
      keyPoints: [
        "Pyramid: many unit, some integration, few E2E.",
        "Test behavior through public interfaces.",
        "Flaky tests destroy trust. Fix or delete them fast.",
      ],
      flashcards: [
        { front: "TDD cycle?", back: "Red (failing test) → Green (make it pass) → Refactor." },
        { front: "Mock vs fake?", back: "A mock verifies interactions; a fake is a working lightweight implementation (e.g. in-memory DB)." },
        { front: "What does 100% coverage guarantee?", back: "Only that every line ran, not that behavior is correct." },
      ],
      quiz: [
        {
          q: "Your E2E suite takes 2 hours and fails randomly. Best fix?",
          options: ["Add more E2E tests", "Push logic checks down into unit/integration tests and fix flaky ones", "Delete all tests", "Run tests weekly"],
          answer: 1,
          explain: "Rebalance the pyramid and remove nondeterminism.",
        },
        {
          q: "A test breaks whenever you rename a private method. The test is…",
          options: ["Great", "Coupled to implementation details", "An integration test", "Too fast"],
          answer: 1,
          explain: "Test through public behavior instead.",
        },
        {
          q: "What should you usually mock?",
          options: ["Your own pure functions", "External services you don't control", "Everything", "Nothing ever"],
          answer: 1,
          explain: "Mock at system boundaries.",
        },
        {
          q: "A test that passes or fails depending on the current time needs…",
          options: ["Retries", "An injected/fake clock", "A longer timeout", "To be deleted"],
          answer: 1,
          explain: "Make time a dependency to get deterministic tests.",
        },
      ],
      drills: [
        { task: "Write unit tests for a function you own, covering edge cases (empty, null, huge, negative).", minutes: 30 },
        { task: "Do one feature with strict TDD: test first, minimal code, refactor.", minutes: 40 },
      ],
    },
    {
      id: "git-ci",
      title: "Git, Code Review & CI/CD",
      summary: "Collaborate and deploy safely and often.",
      minutes: 12,
      sections: [
        {
          heading: "Git workflows",
          body: "Trunk-based development (short-lived branches merged daily) reduces painful merges and pairs with feature flags. Rebase keeps history linear; merge preserves it. Never rewrite shared history. Small, focused commits with clear messages make bisecting easy.",
        },
        {
          heading: "Code review",
          body: "Keep PRs small (under ~400 lines) so reviews are fast and thorough. Reviewers check correctness, design, tests and readability, and automation handles style. Comment on the code, not the person; label nitpicks as optional.",
        },
        {
          heading: "CI/CD and safe deploys",
          body: "CI runs build, lint and tests on every push. CD deploys automatically. Reduce blast radius with canary releases (small % of traffic), blue-green deploys (instant switch back) and feature flags (decouple deploy from release). Always have a rollback plan.",
        },
      ],
      keyPoints: [
        "Small PRs → better reviews → fewer bugs.",
        "Feature flags separate deploying code from releasing features.",
        "Canary + monitoring + fast rollback = safe velocity.",
      ],
      flashcards: [
        { front: "Blue-green deployment?", back: "Two identical environments; switch traffic to the new one and switch back instantly if needed." },
        { front: "Canary release?", back: "Roll out to a small percentage of users first, watch metrics, then expand." },
        { front: "git bisect?", back: "Binary search through commits to find the one that introduced a bug." },
      ],
      quiz: [
        {
          q: "You want to ship code to prod but enable a feature only for beta users. Use…",
          options: ["A long-lived branch", "A feature flag", "A git tag", "A hotfix"],
          answer: 1,
          explain: "Flags decouple deploy from release.",
        },
        {
          q: "A bug appeared somewhere in the last 200 commits. Fastest way to find it?",
          options: ["Read every diff", "git bisect", "Revert everything", "git blame one file"],
          answer: 1,
          explain: "Bisect needs about log₂(200) ≈ 8 steps.",
        },
        {
          q: "Most important property of a deployment process?",
          options: ["It's manual", "It's repeatable with fast rollback", "It runs monthly", "Only seniors can run it"],
          answer: 1,
          explain: "Automation and rollback make deploys boring.",
        },
        {
          q: "Rewriting history on a shared main branch is…",
          options: ["Encouraged", "Dangerous: it breaks everyone else's clones", "Required for rebase", "Harmless"],
          answer: 1,
          explain: "Only rewrite your own unshared branches.",
        },
      ],
      drills: [
        { task: "Set up a CI workflow (e.g. GitHub Actions) that runs lint + tests on push for a side project.", minutes: 40 },
        { task: "Practice `git rebase`, `git bisect` and resolving a merge conflict in a scratch repo.", minutes: 30 },
      ],
    },
  ],
};
