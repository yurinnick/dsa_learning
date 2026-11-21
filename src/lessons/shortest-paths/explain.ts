import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Always finish the closest place first',
    intro: "You have a map where every road has a cost, such as minutes of driving, and you want the cheapest way from one starting node to every other node. The cheapest route is not always the one with the fewest roads: a detour of two cheap roads can beat one expensive road. The key insight of **Dijkstra's algorithm** is to **settle** places (lock in their distance as final) in order of distance. Once the closest place not yet settled is picked, no other route can reach it more cheaply, as long as no road has a negative cost. This lesson also shows **Bellman-Ford**, which allows negative costs, and **0-1 BFS**, a shortcut for when every cost is 0 or 1.",
  },
  analogy: {
    title: 'Think of a courier with a notebook',
    body: [
      "You run a courier company and write down, for each town, the cheapest delivery cost you have found so far. At the start only your home town is known, at cost 0. Every other town is \"unknown\", which the lesson calls infinity.",
      "Your to-do pile holds towns to visit, each stamped with its cost. You always pick the cheapest stamp from the pile (the **heap**, which hands back its smallest entry). Roads out of that town may give a neighbour a cheaper cost than the notebook says, so you update the notebook and add a new stamp. Notebook entry = `dist`, the to-do pile = the heap, and the town you pick = the node being settled, meaning its cost is now final.",
    ],
  },
  how: {
    title: 'How Dijkstra works',
    steps: [
      'Start with `dist[A] = 0` for the source and put `(0, A)` in the heap. Every other node has no distance yet.',
      'Pop the entry with the smallest distance, `d`, for node `u`. If `d` is bigger than `dist[u]`, the entry is **stale** (a cheaper one for `u` was already handled), so skip it.',
      'Otherwise `u` is final. Look at each road from `u` to a neighbour `v` with cost `w`.',
      'If `d + w` is smaller than what is known for `v`, write `dist[v] = d + w` and push `(d + w, v)` onto the heap. The older entry for `v` stays in the heap and will turn stale.',
      'Repeat until the heap is empty. Nodes that never got a distance cannot be reached.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks for the cheapest, fastest or shortest way between places and the roads have different costs: network delay time, cheapest flights, the path with the least effort. If every road costs the same, plain BFS is enough.',
  },
  limits: {
    title: 'Where it goes wrong',
    body: 'A negative cost breaks the promise that a settled node is final, because a later road could undercut it. Use Bellman-Ford then. A negative cycle (a loop whose costs add up below zero) has no cheapest route at all, since going around again always helps.',
  },
  extra: {
    title: 'The other two variants',
    body: [
      '**Bellman-Ford** does not settle anything early. It walks through every road in a fixed order, and repeats this for n - 1 rounds, where n is the number of nodes. Round k is enough to find every cheapest route that uses at most k roads. One extra pass that still finds an improvement proves a negative cycle. It is slower than Dijkstra, but it handles negative costs.',
      '**0-1 BFS** replaces the heap with a double-ended queue (a **deque**, which you can add to at both ends). A free road puts the neighbour at the front, a cost-1 road puts it at the back. That keeps the queue sorted without a heap.',
    ],
  },
  example: {
    title: 'Cheapest cost from A, by hand',
    intro: 'Four towns with roads A to B (4), A to C (1), C to B (2) and B to D (1). Each row is one pop from the heap, with entries written as (distance, node).',
    columns: ['POP', 'WHAT HAPPENS', 'HEAP AFTER'],
    rows: [
      ['`(0, A)`', 'A is final. B gets 0 + 4 = 4, C gets 0 + 1 = 1.', '`(1, C) (4, B)`'],
      ['`(1, C)`', 'C is final. B drops from 4 to 1 + 2 = 3, a detour that beats the direct road.', '`(3, B) (4, B)`'],
      ['`(3, B)`', 'B is final at 3. D gets 3 + 1 = 4.', '`(4, B) (4, D)`'],
      ['`(4, B)`', 'Stale: 4 is bigger than dist[B] = 3, so skip it.', '`(4, D)`'],
      ['`(4, D)`', 'D is final at 4. It has no roads out. The heap is empty.', 'empty'],
      ['Result', '**A 0, B 3, C 1, D 4**', 'Done after 5 pops'],
    ],
    outro: 'The direct road to B cost 4, but going through C costs only 3. Dijkstra found this because B was only settled after C had been looked at.',
  },
  watch: {
    title: 'Now watch the heap and the distances',
    notice: 'Each node shows `d=` its best known distance; dark nodes are final. The edge being checked is highlighted, and the blue edges are the best known way into each node. In the heap lane at the bottom, entries marked "stale" are older than that node\'s current distance and get skipped. Switch the tab at the top to see Bellman-Ford go through a list of edges round by round, or 0-1 BFS use both ends of a deque.',
  },
}
