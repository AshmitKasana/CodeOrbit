// Structured Certification Courses, graded exams, and localStorage persistence.
// Each course links directly to Code Orbit's interactive topic lessons and awards
// a verifiable Certificate of Completion with a unique credential ID on >= 80% exam score.

import { scopedKey, slugify } from '../utils/helpers'

const CERT_PROGRESS_KEY = 'code-orbit:cert-modules'
const CERT_EARNED_KEY = 'code-orbit:cert-earned'

export const CERTIFICATION_COURSES = [
  {
    id: 'dsa-foundations',
    code: 'CO-DSA',
    title: 'DSA Foundations Certification',
    level: 'Beginner – Intermediate',
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'DSA Certified',
    summary:
      'Master core linear data structures, complexity analysis, and single-pass patterns (Two Pointers, Sliding Window, Binary Search) required for technical interviews.',
    skills: ['Big-O Analysis', 'Two Pointers', 'Sliding Window', 'Linked Lists', 'Stacks & Queues', 'Binary Search'],
    modules: [
      { id: 'arrays', title: 'Arrays & Contiguous Memory', topic: 'Arrays', minutes: 15 },
      { id: 'two-pointers', title: 'Two Pointers Pattern', topic: 'Two Pointers', minutes: 20 },
      { id: 'sliding-window', title: 'Sliding Window Technique', topic: 'Sliding Window', minutes: 20 },
      { id: 'linked-list', title: 'Linked Lists & Pointer Manipulation', topic: 'Linked List', minutes: 20 },
      { id: 'stack-queue', title: 'Stacks, Queues & Monotonic Stack', topic: 'Stack', minutes: 15 },
      { id: 'binary-search', title: 'Binary Search & Search on Answer', topic: 'Binary Search', minutes: 20 },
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
    title: 'Trees, Graphs & Dynamic Programming Certification',
    level: 'Intermediate – Advanced',
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Algorithms Certified',
    summary:
      'Build mastery over hierarchical structures, shortest-path graph algorithms, Disjoint Set Union, and state-transition Dynamic Programming.',
    skills: ['Binary Trees', 'Heaps', 'BFS & DFS', 'Topological Sort', 'Union-Find', 'Dynamic Programming'],
    modules: [
      { id: 'binary-tree', title: 'Binary Trees & Traversals', topic: 'Binary Tree', minutes: 20 },
      { id: 'heap', title: 'Binary Heaps & Priority Queues', topic: 'Heap', minutes: 20 },
      { id: 'bfs-dfs', title: 'Graph BFS & DFS Traversal', topic: 'BFS', minutes: 25 },
      { id: 'topo-sort', title: 'Topological Sort & DAG Ordering', topic: 'Topological Sort', minutes: 20 },
      { id: 'union-find', title: 'Union-Find (Disjoint Set)', topic: 'Union-Find', minutes: 20 },
      { id: 'dp', title: 'Dynamic Programming & Memoization', topic: 'Dynamic Programming', minutes: 30 },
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
    title: 'System Design & Backend Algorithms Certification',
    level: 'Advanced · Interview Ready',
    duration: '6 Modules · 5-Question Exam',
    passingScore: 80,
    badgeLabel: 'Systems Certified',
    summary:
      'Learn the real-world data structures and distributed algorithms powering modern production systems: Consistent Hashing, Rate Limiters, Skip Lists, and O(1) Caches.',
    skills: ['Consistent Hashing', 'Rate Limiting', 'Skip Lists', 'LRU Cache', 'Hash Tables', 'Big-O & Scale'],
    modules: [
      { id: 'consistent-hashing', title: 'Consistent Hashing & Virtual Nodes', topic: 'Consistent Hashing', minutes: 25 },
      { id: 'rate-limiting', title: 'Token Bucket & Sliding Window Rate Limiting', topic: 'Rate Limiting', minutes: 25 },
      { id: 'skip-list', title: 'Skip Lists & Probabilistic Indexing', topic: 'Skip List', minutes: 20 },
      { id: 'hash-table', title: 'Hash Tables & Collision Resolution', topic: 'Hash Table', minutes: 20 },
      { id: 'dijkstra', title: 'Weighted Shortest Paths (Dijkstra)', topic: "Dijkstra's Algorithm", minutes: 25 },
      { id: 'big-o', title: 'Asymptotic Analysis & Scale Constraints', topic: 'Big O Notation', minutes: 15 },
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
]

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
    credentialId: `${course.code}-${year}-${hash}`,
    recipientName,
    rank: rank || 'Orbit Learner',
    score,
    issuedAt: new Date().toISOString(),
  }

  const updated = {
    ...existing,
    [course.id]: { ...record, score: Math.max(record.score || 0, score), recipientName, rank: rank || record.rank },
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
