import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Always finish the closest place first',
    intro: "You have a map where every road has a cost, such as minutes of driving, and you want the cheapest way from one starting node to every other node. The cheapest route is not always the one with the fewest roads: a detour of two cheap roads can beat one expensive road. The key insight of **Dijkstra's algorithm** is to **settle** places (lock in their distance as final) in order of distance. Once the closest place not yet settled is picked, no other route can reach it more cheaply, as long as no road has a negative cost. Floyd–Warshall is not covered. This lesson also shows **Bellman-Ford**, which allows negative costs, and **0-1 BFS**, a shortcut for when every cost is 0 or 1.",
  },
  analogy: {
    title: 'Think of a courier with a notebook',
    body: [
      "You run a courier company and write down, for each town, the cheapest delivery cost you have found so far. At the start only your home town is known, at cost 0. Every other town is \"unknown\", which the lesson calls infinity.",
      "Your to-do pile holds towns to visit, each stamped with its cost. You always pick the cheapest stamp from the pile (the **heap**, which hands back its smallest entry). Roads out of that town may give a neighbour a cheaper cost than the notebook says, so you update the notebook and add a new stamp. Notebook entry = `dist`, the to-do pile = the heap, and the town you pick = the node being settled, meaning its cost is now final.",
      "A cheaper stamp for a town does not remove the old one. When the old stamp comes up, you see the notebook already shows less and throw it away. Bellman-Ford is re-reading every road in a fixed order, round after round. 0-1 BFS keeps the pile in two ends: free roads go to the front, cost-1 roads to the back.",
    ],
  },
  how: {
    title: 'How Dijkstra works (first tab)',
    steps: [
      'Start with `dist[A] = 0` for the source and put `(0, A)` in the heap. Every other node has no distance yet.',
      'Pop the entry with the smallest distance, `d`, for node `u`. If `d` is bigger than `dist[u]`, the entry is **stale** (a cheaper one for `u` was already handled), so skip it.',
      'Otherwise `u` is final. Look at each road from `u` to a neighbour `v` with cost `w`.',
      'If `d + w` is smaller than what is known for `v`, write `dist[v] = d + w` and push `(d + w, v)` onto the heap. The older entry for `v` stays and turns stale. A textbook heap would lower the key in place (decrease-key); Python\'s `heapq` cannot, so we push a second entry and skip the old one later. That is lazy deletion.',
      'Repeat until the heap is empty. Nodes that never got a distance cannot be reached.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks for the cheapest, fastest or shortest way between places and the roads have different costs: network delay time, cheapest flights, the path with the least effort. If every road costs the same, plain BFS is enough.',
  },
  limits: {
    title: 'Where it goes wrong',
    body: 'Dijkstra needs non-negative costs. Take A to B 2, A to C 3, C to B -2: B costs 1, but a settle-once version pops B at 2 and keeps it. The panel here re-pushes B and recovers, but loses the O((V+E) log V) bound and loops forever on a negative cycle (a loop with total cost below zero). Use Bellman-Ford.',
  },
  extra: {
    title: 'The other two variants',
    body: [
      '**Bellman-Ford** settles nothing early. It goes through every road in a fixed order and repeats for V - 1 rounds (V = nodes, E = roads). The panel updates `dist` as it goes, so one round can use several roads in a row. After round k every distance is at most the best k-road path, never worse. One extra pass that still improves something proves a negative cycle.',
      'When a problem caps the roads (LC 787, K stops), relax from a copy of the previous round: `nd = dist[:]`, read `dist[u]`, write `nd[v]`, run K + 1 rounds. The in-place panel would let a round go further than K roads. Costs: O(VE). In its code, A, B, C... are nodes 0, 1, 2...',
      '**0-1 BFS** replaces the heap with a double-ended queue (a **deque**). A cost-0 road puts the neighbour at the front, a cost-1 road at the back, so the deque holds only distances d and d + 1, in order, with no heap. Cost O(V + E). Skip stale entries as in Dijkstra.',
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
    notice: 'Each node shows `d=` its best known distance; dark nodes are final and the ringed node is the start. The edge being checked is highlighted, and blue edges are the best known way into each node. In the heap lane, "stale" entries are older than that node\'s current distance and get skipped. Other tabs: Bellman-Ford rounds, 0-1 BFS deque.',
  },
}
