export type Tier = 'core' | 'advanced'
export interface Topic { n: string; name: string; line: string; tier: Tier; path?: string }

export const topics: Topic[] = [
  { n: '01', name: 'Arrays and Strings', line: 'Indexing, in-place edits, and the real cost of shifting elements.', tier: 'core' },
  { n: '02', name: 'Hash Maps and Sets', line: 'Trade memory for constant-time lookups and counting.', tier: 'core' },
  { n: '03', name: 'Two Pointers', line: 'Squeeze a sorted range from both ends.', tier: 'core' },
  { n: '04', name: 'Sliding Window', line: 'Grow and shrink a window across a sequence.', tier: 'core' },
  { n: '05', name: 'Stacks and Queues', line: 'Last-in-first-out and first-in-first-out, side by side.', tier: 'core' },
  { n: '06', name: 'Linked Lists', line: 'Rewire pointers without losing the chain.', tier: 'core' },
  { n: '07', name: 'Binary Search', line: 'Halve the search space every step, on arrays and on answers.', tier: 'core', path: '/topics/binary-search' },
  { n: '08', name: 'Trees and BSTs', line: 'Recursion, traversals, and ordered lookups.', tier: 'core' },
  { n: '09', name: 'Heaps and Priority Queues', line: 'Keep the top K without sorting everything.', tier: 'advanced' },
  { n: '10', name: 'Graphs: BFS and DFS', line: 'Walk a network layer by layer, or as deep as it goes.', tier: 'advanced', path: '/topics/graphs' },
  { n: '11', name: 'Union-Find', line: 'Merge groups and ask who is connected.', tier: 'advanced' },
  { n: '12', name: 'Tries', line: 'Share prefixes across thousands of words.', tier: 'advanced' },
  { n: '13', name: 'Backtracking', line: 'Make a choice, explore, undo it, try the next.', tier: 'advanced' },
  { n: '14', name: 'Dynamic Programming', line: 'Cache subproblems until the recurrence is obvious.', tier: 'advanced' },
  { n: '15', name: 'Segment Trees and BITs', line: 'Range queries with updates in logarithmic time.', tier: 'advanced' },
]

export const topicHref = (t: Topic) => t.path ?? '/#curriculum'
