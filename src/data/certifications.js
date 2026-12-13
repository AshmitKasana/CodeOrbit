// Structured Certification Courses, enrollment tracking, graded exams, and localStorage persistence.
// Each course links directly to Code Orbit's interactive topic lessons and awards
// a verifiable Certificate of Completion with a unique credential ID on >= 80% exam score.

import { scopedKey, slugify } from '../utils/helpers'

const CERT_PROGRESS_KEY = 'code-orbit:cert-modules'
const CERT_ENROLLED_KEY = 'code-orbit:cert-enrolled'
const CERT_EARNED_KEY = 'code-orbit:cert-earned'

export const CERTIFICATION_COURSES = [
  {
    id: 'dsa-foundations',
    code: 'CO-DSA',
    title: 'DSA Foundations Certification',
    category: 'Core DSA',
    tier: 'Beginner',
    level: 'Beginner · 6 hrs',
    estimatedHours: 6,
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'DSA Certified',
    prerequisites: 'Basic syntax in any language (Python, Java, C++, or JavaScript)',
    summary:
      'Build rock-solid fluency in linear data structures, memory layout, Big-O analysis, and O(n) single-pass patterns used in 60%+ of entry-level coding rounds.',
    outcomes: [
      'Analyze best, average, worst-case, and amortized time/space complexity',
      'Replace O(n²) nested loops with Two Pointers and Sliding Window in O(n)',
      'Implement pointer manipulation, monotonic stacks, and binary search on answer',
    ],
    skills: ['Big-O Analysis', 'Two Pointers', 'Sliding Window', 'Linked Lists', 'Monotonic Stack', 'Binary Search'],
    modules: [
      { id: 'arrays', title: 'Arrays & Contiguous Memory', topic: 'Arrays', minutes: 45, focus: 'Cache locality, amortized O(1) resize, in-place partitioning' },
      { id: 'two-pointers', title: 'Two Pointers Pattern', topic: 'Two Pointers', minutes: 60, focus: 'Opposite-end convergence, 3Sum deduplication, read/write pointers' },
      { id: 'sliding-window', title: 'Sliding Window Technique', topic: 'Sliding Window', minutes: 60, focus: 'Fixed vs. variable windows, frequency maps, shrinking invariants' },
      { id: 'linked-list', title: 'Linked Lists & Fast/Slow Pointers', topic: 'Linked List', minutes: 60, focus: 'Dummy heads, in-place reversal, Floyd cycle detection' },
      { id: 'stack-queue', title: 'Stacks, Queues & Monotonic Stack', topic: 'Stack', minutes: 60, focus: 'LIFO/FIFO adapters, Next Greater Element, histogram area' },
      { id: 'binary-search', title: 'Binary Search & Search on Answer', topic: 'Binary Search', minutes: 75, focus: 'Lower/upper bounds, rotated arrays, monotonic predicates' },
    ],
    exam: [
      {
        q: 'What is the amortized time complexity of appending to a dynamic array that doubles its capacity when full?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 0,
      },
      {
        q: 'When is the Two Pointers opposite-ends pattern guaranteed to work for finding a target pair sum?',
        options: [
          'Only when all numbers are positive',
          'When the input array is sorted',
          'Only on linked lists',
          'When there are no duplicate values',
        ],
        answer: 1,
      },
      {
        q: 'Which data structure naturally solves "Next Greater Element" in O(n) time?',
        options: ['FIFO Queue', 'Binary Search Tree', 'Monotonic Stack', 'Disjoint Set'],
        answer: 2,
      },
      {
        q: 'How many comparisons at most does Binary Search need on a sorted array of 1,000,000 elements?',
        options: ['~10', '~20', '~100', '~1,000'],
        answer: 1,
      },
      {
        q: 'What is the time complexity of deleting a node from a doubly linked list when you already hold a pointer to that node?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
        answer: 2,
      },
    ],
  },
  {
    id: 'trees-graphs-dp',
    code: 'CO-ALGO',
    title: 'Trees, Graphs & Dynamic Programming',
    category: 'Algorithms',
    tier: 'Intermediate',
    level: 'Intermediate · 8 hrs',
    estimatedHours: 8,
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Algorithms Certified',
    prerequisites: 'Comfort with recursion, queues, stacks, and Big-O complexity',
    summary:
      'Master hierarchical tree traversals, heap priority queues, graph connectivity (BFS/DFS, Topological Sort, Union-Find), and 1D/2D Dynamic Programming.',
    outcomes: [
      'Solve recursive & iterative tree problems and O(n) bottom-up heap construction',
      'Model dependency, grid, and network problems as graphs with BFS, DFS, and DSU',
      'Derive DP state definitions, recurrence relations, and O(n) space optimizations',
    ],
    skills: ['Binary Trees', 'Heaps', 'BFS & DFS', 'Topological Sort', 'Union-Find', 'Dynamic Programming'],
    modules: [
      { id: 'binary-tree', title: 'Binary Trees & DFS/BFS Traversals', topic: 'Binary Tree', minutes: 75, focus: 'Inorder/preorder/postorder, height, diameter, LCA' },
      { id: 'heap', title: 'Binary Heaps & Priority Queues', topic: 'Heap', minutes: 75, focus: 'Min/max heaps, O(n) heapify, Top-K & two-heap median' },
      { id: 'bfs-dfs', title: 'Graph BFS & DFS Traversal', topic: 'BFS', minutes: 80, focus: 'Adjacency lists, multi-source BFS, cycle detection' },
      { id: 'topo-sort', title: 'Topological Sort & DAG Ordering', topic: 'Topological Sort', minutes: 75, focus: "Kahn's in-degree algorithm, course scheduling, build pipelines" },
      { id: 'union-find', title: 'Union-Find (Disjoint Set Union)', topic: 'Union-Find', minutes: 75, focus: 'Path compression, union by rank, dynamic connectivity' },
      { id: 'dp', title: 'Dynamic Programming & Memoization', topic: 'Dynamic Programming', minutes: 100, focus: 'Top-down vs. tabulation, 0/1 Knapsack, LCS, LIS' },
    ],
    exam: [
      {
        q: 'Which traversal of a Binary Search Tree (BST) visits all keys in ascending sorted order?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level-order BFS'],
        answer: 1,
      },
      {
        q: 'What is the time complexity of building a binary heap bottom-up from an unsorted array of n elements?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
        answer: 0,
      },
      {
        q: 'Which algorithm finds the shortest path in an unweighted graph?',
        options: ['DFS', 'BFS', 'Kruskal MST', 'Topological Sort'],
        answer: 1,
      },
      {
        q: 'With path compression and union by rank, what is the amortized time complexity per Union-Find operation?',
        options: ['O(log n)', 'O(α(n)) ≈ O(1)', 'O(n)', 'O(√n)'],
        answer: 1,
      },
      {
        q: 'In 0/1 Knapsack using a 1D DP array, why must you iterate capacity w from W down to weight?',
        options: [
          'To improve CPU cache locality',
          'To ensure each item is used at most once instead of unbounded times',
          'To avoid negative array indices',
          'To reduce time complexity from O(n·W) to O(n)',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'system-design-backend',
    code: 'CO-SYS',
    title: 'System Design & Backend Algorithms',
    category: 'System Design',
    tier: 'Advanced',
    level: 'Advanced · 8 hrs',
    estimatedHours: 8,
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Systems Certified',
    prerequisites: 'Solid grasp of Hash Tables, Graphs, and HTTP/Database fundamentals',
    summary:
      'Learn the production algorithms behind distributed caches, API gateways, and database storage engines: Consistent Hashing, Rate Limiters, Skip Lists, and O(1) Caches.',
    outcomes: [
      'Design shard routing with Consistent Hashing & virtual nodes to avoid cache stampedes',
      'Implement Token Bucket and Sliding Window rate limiters without race conditions',
      'Contrast B+ Trees, LSM-Trees, Skip Lists, and Bloom Filters for storage engines',
    ],
    skills: ['Consistent Hashing', 'Rate Limiting', 'Skip Lists', 'Hash Tables', 'Shortest Paths', 'Scale Analysis'],
    modules: [
      { id: 'consistent-hashing', title: 'Consistent Hashing & Virtual Nodes', topic: 'Consistent Hashing', minutes: 80, focus: 'Hash rings, vnodes, clockwise binary search, replication factor' },
      { id: 'rate-limiting', title: 'Token Bucket & Sliding Window Limiters', topic: 'Rate Limiting', minutes: 80, focus: 'Burst tolerance, Redis Lua atomicity, O(1) window counters' },
      { id: 'skip-list', title: 'Skip Lists & Probabilistic Indexing', topic: 'Skip List', minutes: 75, focus: 'Express lanes, Redis ZSET internals, lock-friendly updates' },
      { id: 'hash-table', title: 'Hash Tables & Collision Resolution', topic: 'Hash Table', minutes: 75, focus: 'Chaining vs. open addressing, load factor, rehashing' },
      { id: 'dijkstra', title: 'Weighted Shortest Paths (Dijkstra)', topic: "Dijkstra's Algorithm", minutes: 90, focus: 'Network routing, lazy min-heap relaxation, edge weights' },
      { id: 'big-o', title: 'Asymptotic Analysis & Scale Constraints', topic: 'Big O Notation', minutes: 80, focus: '10⁸ ops/sec budgeting, latency percentiles, space trade-offs' },
    ],
    exam: [
      {
        q: 'Why do production Consistent Hashing rings assign multiple virtual nodes (vnodes) per physical server?',
        options: [
          'To eliminate the need for binary search',
          'To prevent uneven key distribution and hot spots across servers',
          'To double the storage capacity of each server',
          'To allow negative hash values',
        ],
        answer: 1,
      },
      {
        q: 'How should a distributed Token Bucket rate limiter update tokens in Redis to avoid race conditions?',
        options: [
          'Read in Node.js, compute, then SET in Redis',
          'Use an atomic Redis Lua script',
          'Use a client-side setTimeout timer',
          'Store tokens in browser localStorage',
        ],
        answer: 1,
      },
      {
        q: 'Which two data structures combine to implement an O(1) get and O(1) put LRU Cache?',
        options: [
          'Min-Heap and Array',
          'Hash Map and Doubly Linked List',
          'Trie and Stack',
          'Balanced BST and Queue',
        ],
        answer: 1,
      },
      {
        q: 'Which real-world database structure uses Skip Lists internally for ordered sets or in-memory memtables?',
        options: ['Redis Sorted Sets (ZSET) & RocksDB', 'DNS Root Servers', 'HTTP/2 Header Compression', 'AES-256 Encryption'],
        answer: 0,
      },
      {
        q: 'How do payment APIs prevent double-charging when a client retries a timed-out POST request?',
        options: [
          'Disable HTTP retries in the browser',
          'Enforce a unique Idempotency Key inside the same ACID database transaction',
          'Increase the TCP socket timeout to 10 minutes',
          'Use a GET request instead of POST',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'sorting-searching',
    code: 'CO-SORT',
    title: 'Sorting, Searching & Divide-and-Conquer',
    category: 'Core DSA',
    tier: 'Beginner',
    level: 'Beginner · 5 hrs',
    estimatedHours: 5,
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Sorting Certified',
    prerequisites: 'Basic arrays, loops, and functions',
    summary:
      'Understand comparison-based sorting lower bounds, stability, in-place partitioning, O(n) linear sorts, and recursive divide-and-conquer recurrences.',
    outcomes: [
      'Choose between Merge Sort, Quick Sort, Heap Sort, and Counting Sort by stability & memory',
      'Apply Quickselect to find the K-th largest element in O(n) expected time',
      'Solve Master Theorem recurrences and cyclic sort problems on 1..n arrays',
    ],
    skills: ['Sorting', 'Divide & Conquer', 'Binary Search', 'Cyclic Sort', 'Recursion', 'Big-O'],
    modules: [
      { id: 'sorting', title: 'Comparison Sorting Fundamentals', topic: 'Sorting', minutes: 50, focus: 'Merge Sort vs. Quick Sort, stability, cache locality' },
      { id: 'divide-conquer', title: 'Divide & Conquer Paradigm', topic: 'Divide and Conquer', minutes: 55, focus: 'Recurrence trees, Master Theorem, inversion counting' },
      { id: 'searching', title: 'Linear & Binary Searching', topic: 'Searching', minutes: 45, focus: 'Sorted invariants, mid-overflow safety, peak finding' },
      { id: 'cyclic-sort', title: 'Cyclic Sort for 1..N Arrays', topic: 'Cyclic Sort', minutes: 45, focus: 'In-place O(n) missing/duplicate number detection' },
      { id: 'recursion', title: 'Recursion & Call Stack Mechanics', topic: 'Recursion', minutes: 55, focus: 'Base cases, stack frames, tail recursion' },
      { id: 'merge-intervals', title: 'Interval Sorting & Sweeps', topic: 'Merge Intervals', minutes: 50, focus: 'Sort by start/end time, overlapping schedule merging' },
    ],
    exam: [
      {
        q: 'What is the proven lower bound for any comparison-based sorting algorithm in the worst case?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
        answer: 1,
      },
      {
        q: 'Which O(n log n) sorting algorithm is stable and preferred for sorting linked lists?',
        options: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'],
        answer: 2,
      },
      {
        q: 'How does randomized Quick Sort avoid O(n²) worst-case behavior on already-sorted arrays?',
        options: [
          'By allocating an O(n) auxiliary array',
          'By picking a random or median-of-three pivot',
          'By switching to Bubble Sort',
          'By reversing the input first',
        ],
        answer: 1,
      },
      {
        q: 'What is the time and extra space complexity of Cyclic Sort on an array containing numbers 1 to n?',
        options: ['O(n log n) time, O(n) space', 'O(n) time, O(1) space', 'O(n²) time, O(1) space', 'O(log n) time, O(1) space'],
        answer: 1,
      },
      {
        q: 'To merge overlapping intervals, which key should you sort the intervals by first?',
        options: ['Interval length', 'Start time', 'End time descending', 'Midpoint'],
        answer: 1,
      },
    ],
  },
  {
    id: 'strings-tries-range',
    code: 'CO-STR',
    title: 'Strings, Tries & Range Query Structures',
    category: 'Data Structures',
    tier: 'Intermediate',
    level: 'Intermediate · 7 hrs',
    estimatedHours: 7,
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Structures Certified',
    prerequisites: 'Familiarity with Arrays, Hash Maps, and Binary Trees',
    summary:
      'Go beyond basic structures with Prefix Sums, Tries, Segment Trees, Fenwick Trees (BIT), and linear-time string matching (KMP & Rabin-Karp).',
    outcomes: [
      'Build autocomplete & prefix dictionaries with O(L) Trie lookups',
      'Answer dynamic range sum/min/max queries in O(log n) with Segment & Fenwick Trees',
      'Match substrings in O(n + m) using KMP prefix functions and Rabin-Karp rolling hashes',
    ],
    skills: ['Strings', 'Trie', 'Prefix Sum', 'Segment Tree', 'Fenwick Tree', 'KMP Algorithm'],
    modules: [
      { id: 'strings', title: 'Strings & Immutability Mechanics', topic: 'Strings', minutes: 60, focus: 'UTF-8/ASCII encoding, StringBuilder vs. O(n²) concat' },
      { id: 'prefix-sum', title: 'Prefix Sums & Subarray Counting', topic: 'Prefix Sum', minutes: 65, focus: 'O(1) range sum, prefix-hash map, 2D integral images' },
      { id: 'trie', title: 'Trie (Prefix Tree) Architecture', topic: 'Trie', minutes: 70, focus: 'Autocomplete, wildcard search, bitwise XOR tries' },
      { id: 'segment-tree', title: 'Segment Trees & Lazy Propagation', topic: 'Segment Tree', minutes: 85, focus: 'Range min/max/sum in O(log n), point & range updates' },
      { id: 'fenwick-tree', title: 'Fenwick Tree (Binary Indexed Tree)', topic: 'Fenwick Tree', minutes: 70, focus: 'Lowbit `i & -i` trick, compact O(n) prefix sums' },
      { id: 'kmp', title: 'KMP & Rabin-Karp String Matching', topic: 'KMP Algorithm', minutes: 70, focus: 'LPS array, avoiding backtracking, rolling hash' },
    ],
    exam: [
      {
        q: 'What is the time complexity to search for a word of length L in a Trie containing N words?',
        options: ['O(N)', 'O(log N)', 'O(L)', 'O(N · L)'],
        answer: 2,
      },
      {
        q: 'What bitwise expression isolates the lowest set bit when navigating a Fenwick (Binary Indexed) Tree?',
        options: ['i & (i - 1)', 'i & -i', 'i | (i + 1)', 'i ^ -i'],
        answer: 1,
      },
      {
        q: 'What does the LPS array store in the KMP string-matching algorithm?',
        options: [
          'The frequency of every ASCII character',
          'The length of the longest proper prefix that is also a suffix',
          'The hash of each window',
          'The sorted indices of the pattern',
        ],
        answer: 1,
      },
      {
        q: 'How fast does a Segment Tree answer a range minimum query and a single-element point update?',
        options: ['O(1) query, O(n) update', 'O(log n) query, O(log n) update', 'O(n) query, O(1) update', 'O(n log n) both'],
        answer: 1,
      },
      {
        q: 'Which technique lets you count the number of subarrays summing to K (with negative numbers allowed) in O(n) time?',
        options: ['Sliding Window', 'Prefix Sum + Hash Map', 'Binary Search', 'Greedy'],
        answer: 1,
      },
    ],
  },
  {
    id: 'greedy-backtracking-bits',
    code: 'CO-OPT',
    title: 'Greedy, Backtracking & Bit Manipulation',
    category: 'Optimization',
    tier: 'Advanced',
    level: 'Advanced · 7 hrs',
    estimatedHours: 7,
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Optimization Certified',
    prerequisites: 'Experience with Recursion, Sorting, and Intermediate DSA',
    summary:
      'Tackle hard interview problems with greedy exchange proofs, state-space pruning in backtracking, Kadane’s algorithm, and O(1) bitwise optimizations.',
    outcomes: [
      'Prove when Greedy works via exchange arguments and spot counterexamples early',
      'Write clean choose-explore-unchoose backtracking with early branch pruning',
      'Use XOR cancellation, bitmasks, and Brian Kernighan’s trick for O(1) bit ops',
    ],
    skills: ['Greedy', 'Backtracking', 'Bit Manipulation', "Kadane's Algorithm", 'Graphs', 'Bellman-Ford'],
    modules: [
      { id: 'greedy', title: 'Greedy Choice & Exchange Arguments', topic: 'Greedy', minutes: 70, focus: 'Activity selection, Jump Game, Huffman coding' },
      { id: 'backtracking', title: 'Backtracking & Branch Pruning', topic: 'Backtracking', minutes: 80, focus: 'Subsets, permutations, N-Queens, Sudoku constraints' },
      { id: 'kadane', title: "Kadane's Algorithm & Subarray Max", topic: "Kadane's Algorithm", minutes: 55, focus: 'O(n) max subarray, circular array variant' },
      { id: 'bits', title: 'Bit Manipulation & Bitmasks', topic: 'Bit Manipulation', minutes: 70, focus: 'XOR properties, n & (n - 1), subset bitmasking' },
      { id: 'bellman-ford', title: 'Bellman-Ford & Negative Cycles', topic: 'Bellman-Ford', minutes: 70, focus: 'V-1 relaxations, arbitrage/negative-cycle detection' },
      { id: 'tarjan', title: "Tarjan's Algorithm & Bridges/SCCs", topic: "Tarjan's Algorithm", minutes: 75, focus: 'Discovery/low-link times, critical network connections' },
    ],
    exam: [
      {
        q: 'Which expression clears the lowest set bit of a positive integer x in O(1) time?',
        options: ['x | (x - 1)', 'x & (x - 1)', 'x ^ (x + 1)', 'x >> 1'],
        answer: 1,
      },
      {
        q: 'Why does a greedy coin-change strategy fail for denominations {1, 3, 4} and target amount 6?',
        options: [
          'Because 6 is an even number',
          'Greedy picks 4+1+1 (3 coins), whereas 3+3 (2 coins) is optimal',
          'Because greedy runs in O(2ⁿ) time',
          'Greedy cannot use the same coin twice',
        ],
        answer: 1,
      },
      {
        q: 'What are the three core steps inside a standard Backtracking recursive template?',
        options: [
          'Sort → Partition → Merge',
          'Choose → Explore → Unchoose',
          'Push → Pop → Peek',
          'Hash → Probe → Rehash',
        ],
        answer: 1,
      },
      {
        q: 'How does XOR solve "Single Number" (every element appears twice except one) in O(n) time and O(1) space?',
        options: [
          'a ^ a = 0 and a ^ 0 = a, so all pairs cancel out',
          'XOR sorts the array in place',
          'XOR sums all values and divides by 2',
          'XOR removes odd numbers automatically',
        ],
        answer: 0,
      },
      {
        q: 'How many edge-relaxation passes does Bellman-Ford perform on a graph with V vertices before checking for negative cycles?',
        options: ['1 pass', 'log V passes', 'V − 1 passes', 'V² passes'],
        answer: 2,
      },
    ],
  },
]

export function getEnrolledCourses(userId) {
  try {
    const raw = localStorage.getItem(scopedKey(CERT_ENROLLED_KEY, userId))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function toggleEnrollCourse(userId, courseId) {
  const current = getEnrolledCourses(userId)
  const exists = current.includes(courseId)
  const next = exists ? current.filter((id) => id !== courseId) : [...current, courseId]
  try {
    localStorage.setItem(scopedKey(CERT_ENROLLED_KEY, userId), JSON.stringify(next))
  } catch {
    /* ignore storage errors */
  }
  return next
}

export function ensureEnrolled(userId, courseId) {
  const current = getEnrolledCourses(userId)
  if (current.includes(courseId)) return current
  const next = [...current, courseId]
  try {
    localStorage.setItem(scopedKey(CERT_ENROLLED_KEY, userId), JSON.stringify(next))
  } catch {
    /* ignore storage errors */
  }
  return next
}

export function getCertProgress(userId) {
  try {
    const raw = localStorage.getItem(scopedKey(CERT_PROGRESS_KEY, userId))
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function toggleCertModule(userId, courseId, moduleId) {
  const all = getCertProgress(userId)
  const list = Array.isArray(all[courseId]) ? all[courseId] : []
  const exists = list.includes(moduleId)
  const nextList = exists ? list.filter((id) => id !== moduleId) : [...list, moduleId]
  const next = { ...all, [courseId]: nextList }
  try {
    localStorage.setItem(scopedKey(CERT_PROGRESS_KEY, userId), JSON.stringify(next))
  } catch {
    /* ignore storage errors */
  }
  return next
}

export function getEarnedCertificates(userId) {
  try {
    const raw = localStorage.getItem(scopedKey(CERT_EARNED_KEY, userId))
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function awardCertificate(userId, course, { score, recipientName, rank }) {
  const existing = getEarnedCertificates(userId)
  const year = new Date().getFullYear()
  const hash = Math.abs(
    `${userId || 'guest'}-${course.id}-${recipientName}`.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  )
    .toString(36)
    .toUpperCase()
    .slice(0, 6)
    .padEnd(6, '0')

  const record = existing[course.id] || {
    courseId: course.id,
    courseTitle: course.title,
    code: course.code,
    skills: course.skills || [],
    estimatedHours: course.estimatedHours || 6,
    credentialId: `${course.code}-${year}-${hash}`,
    recipientName,
    rank: rank || 'Orbit Learner',
    score,
    issuedAt: new Date().toISOString(),
  }

  const updated = {
    ...existing,
    [course.id]: {
      ...record,
      skills: course.skills || record.skills || [],
      estimatedHours: course.estimatedHours || record.estimatedHours || 6,
      score: Math.max(record.score || 0, score),
      recipientName,
      rank: rank || record.rank,
    },
  }
  try {
    localStorage.setItem(scopedKey(CERT_EARNED_KEY, userId), JSON.stringify(updated))
  } catch {
    /* ignore storage errors */
  }
  return updated
}

export function updateCertificateRecipientName(userId, courseId, newName) {
  const existing = getEarnedCertificates(userId)
  if (!existing[courseId]) return existing
  const trimmed = (newName || '').trim()
  if (!trimmed) return existing
  const updated = {
    ...existing,
    [courseId]: { ...existing[courseId], recipientName: trimmed },
  }
  try {
    localStorage.setItem(scopedKey(CERT_EARNED_KEY, userId), JSON.stringify(updated))
  } catch {
    /* ignore storage errors */
  }
  return updated
}

export function moduleSlug(module) {
  return slugify(module.topic)
}
