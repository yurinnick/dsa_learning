import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'A graph is things and the links between them',
    intro: 'Cities and roads, people and friendships, web pages and links: all graphs. Each thing is a node. Each link is an edge. Two nodes joined by an edge are neighbours. Many interview problems boil down to one question: starting here, what can I reach, and how far away is it?',
  },
  analogy: {
    title: "The problem: don't walk in circles",
    body: [
      'Picture exploring a maze of rooms with doors. If you just keep walking through doors, you will loop back to rooms you already saw and may never stop. So you carry two things: a list of rooms already visited, and a to-do list of rooms you have spotted but not yet entered.',
      'Every traversal is the same loop: take a room from the to-do list, skip it if visited, mark it, then add its unvisited neighbours to the to-do list. Stop when the list is empty.',
    ],
  },
  how: {
    title: 'The only choice: which room next?',
    body: [
      '**Queue, first in first out.** Take the room that has waited longest. You finish everything one door away, then everything two doors away, spreading out like a ripple. This is BFS, breadth-first search.',
      '**Stack, last in first out.** Take the room you just spotted. You follow one corridor as deep as it goes, and only back up when you hit a dead end. This is DFS, depth-first search.',
    ],
  },
  when: {
    title: 'Reach for BFS when',
    body: 'You need the fewest steps between two nodes, or anything level by level: shortest path with equal-cost edges, nearest exit, minimum moves. The ripple reaches closer nodes first, so the first time you arrive is the shortest way.',
  },
  limits: {
    title: 'Reach for DFS when',
    body: 'You need to explore everything in a region or try every path: count islands, detect a cycle, find any path, backtrack. It uses less memory on wide graphs and maps naturally onto recursion.',
  },
  extra: {
    title: 'Cost',
    body: [
      'Both visit each node once and look at each edge a fixed number of times, so the work is O(V + E), where V is the node count and E the edge count. The visited set is what guarantees this: without it the same node could be added again and again.',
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
    notice: 'Run BFS, then switch to DFS from the same start. Watch the lane under the graph: it is the to-do list. BFS takes from the front, DFS takes from the top. Orange is the node being looked at, blue are waiting, dark are finished.',
  },
}
