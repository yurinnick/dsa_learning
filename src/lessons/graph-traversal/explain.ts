import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'A graph is things and the links between them',
    intro: 'Cities and roads, people and friendships, web pages and links: all graphs. Each thing is a node. Each link is an edge. Two nodes joined by an edge are neighbours. Many interview problems boil down to one question: starting here, what can I reach, and how far away is it? Here every link works both ways (an undirected graph); for one-way links, follow each edge only in its direction.',
  },
  analogy: {
    title: "The problem: don't walk in circles",
    body: [
      'Picture exploring a maze of rooms with doors. If you just keep walking through doors, you will loop back to rooms you already saw and may never stop. So you carry two things: a list of rooms already visited, and a to-do list of rooms you have spotted but not yet entered.',
      'Every traversal is the same loop: take a room from the to-do list, and for each of its doors, if the room behind it is new, mark it seen right away and add it to the to-do list. Stop when the list is empty.',
    ],
  },
  how: {
    title: 'The only choice: which room next?',
    body: [
      '**Queue, first in first out.** Take the room that has waited longest. You finish everything one door away, then everything two doors away, spreading out like a ripple. This is BFS, breadth-first search.',
      '**Stack, last in first out.** The stack holds your current path. Look at the top room, step into one unvisited neighbour, and back up only at a dead end. This is DFS, depth-first search. A version that pushes all neighbours at once visits them in the reverse order.',
    ],
  },
  when: {
    title: 'Reach for BFS when',
    body: 'You need the fewest steps between two nodes, or anything level by level: shortest path with equal-cost edges, nearest exit, minimum moves. The first arrival is the shortest way, but only when every edge costs the same; with weights, use Dijkstra.',
  },
  limits: {
    title: 'Reach for DFS when',
    body: 'You need to explore everything in a region or try every path: detect a cycle, find any path, backtrack. It needs less memory than BFS on wide, shallow graphs (BFS queues a whole level) but more on long chains, and it maps naturally onto recursion.',
  },
  extra: {
    title: 'Cost',
    body: [
      'Both visit each node once and look at each edge a fixed number of times, so the work is O(V + E), where V is the node count and E the edge count. The visited set is what guarantees this: without it the same node could be added again and again. Space is O(V): the visited set, plus the queue (up to a whole level) or the stack (up to the longest path).',
    ],
  },
  example: {
    title: 'Run BFS on four rooms by hand',
    intro: 'Rooms A, B, C and D. Doors join A to B, A to C, B to D and C to D. Start at A, with a queue holding just `A`. Each row takes the room at the front of the queue.',
    columns: ['TAKE', 'ITS NEIGHBOURS', 'NEW (ADDED)', 'QUEUE AFTER'],
    rows: [
      ['`A`', 'B, C', 'B, C', '`[B, C]`'],
      ['`B`', 'A, D', 'D (A is already seen)', '`[C, D]`'],
      ['`C`', 'A, D', 'nothing, both already seen', '`[D]`'],
      ['`D`', 'B, C', 'nothing, both already seen', '**`[]`, finished**'],
    ],
    outro: 'Every room was added once. B and C were found one door from A and D two doors away, which is exactly the shortest distance, because the queue handled all one-door rooms before any two-door room.',
  },
  watch: {
    title: 'Same graph, two different orders',
    notice: 'Run BFS, then switch to DFS from the same start. Watch the lane under the graph: it is the to-do list. BFS takes from the front, DFS looks at the top and steps into its first unvisited neighbour. Orange is the current node (front of the queue, top of the stack), blue are waiting, dark are finished.',
  },
}
