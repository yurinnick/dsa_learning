import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Put tasks in an order where every prerequisite comes first',
    intro: 'Some jobs depend on others: you cannot take Algorithms before Data Structures. Draw each job as a dot (a **node**) and each "this first" rule as an arrow, and you get a **directed graph**. A **topological order** is a line-up of all the dots where every arrow points forward. The key insight: a job with no unfinished prerequisites is safe to do right now, so do it, cross it off, and see what that frees up.',
  },
  analogy: {
    title: 'Think of a course catalogue',
    body: [
      'Every course is a node (a dot), and "A is a prerequisite of B" is an arrow from A to B. The number of arrows pointing into a course is its **in-degree**: how many prerequisites it still waits on. Courses with in-degree 0 can be taken today.',
      'You take one, and that removes its arrows: every course it pointed at now waits on one fewer prerequisite. Any course that reaches 0 is now free, so it joins the **queue**: a line of courses ready to take, where the one that joined first is taken first. The order you take courses in is the topological order. If every remaining course still waits on another one, you are stuck, and that is exactly what a circular rule looks like.',
    ],
  },
  how: {
    title: 'How it works (Kahn\'s method)',
    steps: [
      'Count the in-degree of every node (how many arrows point at it) and store the counts in `indeg`.',
      'Put every node whose in-degree is 0 into the queue `q`. These have nothing to wait for. `order` starts empty.',
      'Take the node `u` at the front of `q` and append it to `order`.',
      'For each node `v` that `u` points at, subtract 1 from `indeg[v]`, because `u` is placed. If `indeg[v]` hits 0, add `v` to the back of `q`.',
      'Repeat until `q` is empty. If `order` holds all n nodes, you are done. If it holds fewer, a cycle blocked the rest.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement talks about prerequisites, dependencies, build order or "A must happen before B", or asks whether all tasks can be finished. Phrases like "return any valid order" or "is there a circular dependency" are strong signals.',
  },
  limits: {
    title: 'It only works if',
    body: 'The graph has **directed** edges (an undirected edge cannot say who goes first) and no cycle. With a cycle (A needs B and B needs A) no valid order exists, and the method says so by ordering fewer than n nodes. Always compare the final count with n.',
  },
  extra: {
    title: 'A second way: depth-first search',
    body: [
      'The second technique (DFS) solves the same problem differently. **Depth-first search** dives along arrows as far as it can. Every node starts **white** (not visited), turns **gray** while it is on the current path, and turns **black** once everything it points at has finished. Write nodes down as they turn black, then reverse that list. An arrow to a gray node is a cycle.',
      'Both techniques cost O(V + E) time (V courses, E prerequisites) and O(V) extra space. The recursive DFS panel hits Python\'s recursion limit on a chain of about 2000 courses. Several valid orders exist, so on "Build order" Kahn (queue, smallest first) gives 0, 1, 2, 3, 4, 5 and DFS (reversed finish order) gives 1, 0, 2, 4, 3, 5: both are correct.',
    ],
  },
  example: {
    title: 'Order four courses by hand',
    intro: 'Four courses, with arrows 0 to 2, 1 to 2 and 2 to 3. The in-degrees are 0, 0, 2 and 1 for courses 0, 1, 2 and 3, so the queue starts as `[0, 1]`. Each row is one trip round the loop.',
    columns: ['TAKE', 'ITS NEIGHBOURS', 'NEW IN QUEUE', 'QUEUE AFTER'],
    rows: [
      ['`0`', '2: in-degree 2 drops to 1', 'none, 2 still waits', '`[1]`'],
      ['`1`', '2: in-degree 1 drops to 0', '`2`', '`[2]`'],
      ['`2`', '3: in-degree 1 drops to 0', '`3`', '`[3]`'],
      ['`3`', 'none', 'none', '**`[]`, order 0, 1, 2, 3**'],
    ],
    outro: 'All 4 courses were taken, so there is no cycle and the order is valid. Each node is taken once and each arrow is removed once, so the work here is about 4 nodes plus 3 arrows, and it grows in step with nodes plus arrows.',
  },
  watch: {
    title: 'Now step through a graph',
    notice: 'Watch the small badge on each node: "in 2" means two prerequisites remain, and it counts down as edges are removed. A node turns into a queued node when its badge hits "in 0", and the "ORDER SO FAR" row fills left to right. Try "Pure cycle": the queue starts empty and the picture ends stuck with "Cycle detected".',
  },
}
