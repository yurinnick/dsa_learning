import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Connect everything with the least total weight',
    intro: "Picture points (called **nodes**) joined by links (called **edges**) that each have a cost (the **weight**). Together they form a **weighted graph**. A **spanning tree** is a set of edges that connects every node with no loops, so it always uses exactly one edge fewer than there are nodes. The **minimum spanning tree** is the one whose weights add up to the least. The key insight is greedy: Kruskal repeatedly takes the cheapest edge that does not make a loop, and Prim grows one tree by repeatedly taking the cheapest edge leaving it. Either way you never undo a choice.",
  },
  analogy: {
    title: 'Think of laying cable between villages',
    body: [
      "A company must connect several villages to the same network. Each possible cable route between two villages has a price, and a route is wasted if its two villages are already linked through other cables. The villages are the nodes, the routes are the edges, and the price is the weight. The goal is a network where every village can reach every other, for the least total price.",
      "Kruskal's way: list every route from cheapest to dearest and lay each one unless its two villages are already linked, since that cable would be wasted. Prim's way: start from one village and always lay the cheapest cable that reaches a village not yet on the network. Both give the same cheapest total.",
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      "Kruskal: sort all edges by weight, cheapest first. Give every node its own **set** (a group of nodes already linked), tracked in the `parent` array. With `n` nodes you start with `n` sets.",
      "Take the next edge and call `find` on both ends. `find` follows `parent` links up to the **root**, the node that names the set, halving the path as it goes so later finds are shorter.",
      "Call the two roots `ra` and `rb`. If they are equal, the ends are already connected, so the edge would close a loop: skip it. Otherwise put the root of the smaller set under the other (`parent[ra] = rb`) to merge the two sets, add the weight to `total` and count the edge in `used`.",
      "Stop once `used` reaches `n - 1`, the number of edges a tree needs. If edges run out first, the graph is not connected and there is no spanning tree.",
      "Prim: start the tree at one node, kept in the set `seen`. Push that node's edges into a **min-heap**, a box that always hands out the cheapest item first.",
      "Pop the cheapest edge. If its far node `v` is already in `seen`, skip it. Otherwise keep it, add `v`, and push `v`'s edges to nodes outside the tree.",
    ],
  },
  when: {
    title: 'Reach for it when',
    body: "The problem asks to connect all points, nodes or cities as cheaply as possible, to find the minimum total cost of links, or to pick the cheapest wiring, roads or pipes with no redundant loops. Words like \"connect everything\" with costs on the links are the signal.",
  },
  limits: {
    title: 'Watch out for',
    body: "The edges must be undirected. If the graph is not connected, no spanning tree exists, only a spanning forest, one tree per component. Kruskal builds all of it (Two components ends at total 8); Prim builds only the start's component (total 3). Equal weights allow several trees with the same total; distinct weights give exactly one. An MST is not a set of shortest routes.",
  },
  extra: {
    title: 'Two paths to the same total',
    body: [
      "Kruskal works through all edges in sorted order and suits a plain list of edges. With path halving and union by size, as in the code, its cost is the sort: O(E log E), roughly E times 10 for a thousand edges. Prim grows one tree from a start node, suits neighbour lists, and with a heap costs O(E log V).",
      "On a dense graph (about V squared edges) Prim without a heap is better: keep the cheapest known edge to each outside node and scan for the smallest, O(V^2), cheaper than sorting every edge. On a sparse graph both heap-based versions are about E log E. The lesson has a technique for each so you can compare.",
    ],
  },
  example: {
    title: "Kruskal on four villages",
    intro: "Nodes A, B, C, D with edges A-B 4, A-C 1, B-C 2, B-D 5 and C-D 8. Sorted by weight that is A-C, B-C, A-B, B-D, C-D. Each row takes the next edge.",
    columns: ['TAKE', 'ROOTS OF ITS ENDS', 'DECISION', 'TOTAL'],
    rows: [
      ['A-C, weight 1', 'A and C, different', 'Keep, merge the sets', '1'],
      ['B-C, weight 2', 'B and C, different', 'Keep, merge the sets', '3'],
      ['A-B, weight 4', 'C and C, the same', 'Skip, it would close a loop', '3'],
      ['B-D, weight 5', 'C and D, different', '**Keep, 3 edges, stop**', '8'],
    ],
    outro: "The last edge, C-D weight 8, is never even looked at. The tree is A-C, B-C and B-D with total weight 8, and trying every set of three edges by hand finds nothing cheaper.",
  },
  watch: {
    title: 'Now step through a bigger graph',
    notice: "In the Kruskal technique, watch the sorted edge chips, the highlighted edge being tested, and the parent array: a kept edge turns dark blue, a rejected one fades because its ends already share a root, and merged nodes are labelled with their set. In the Prim technique, tree nodes are marked done, nodes reachable by a heap edge show their cheapest cost, and the heap below shows which edge pops next.",
  },
}
