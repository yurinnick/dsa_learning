export const why = (
  <p>Both walk every node you can reach. The only difference is what holds the nodes waiting their turn. A queue releases them in arrival order, so the first visit to a node is its shortest path in edges (BFS). A stack releases the newest first, so the walk follows one path to a dead end and backs up (DFS).</p>
)

export const pitfalls = [
  <>Mark a node seen when you add it to the queue, not when you take it out. Otherwise it can be added twice (in the four-room example, D would sit in the queue twice).</>,
  <>Keep a visited set on a graph with cycles, or the walk never ends.</>,
  <>BFS finds shortest paths by edge count; DFS order is not shortest. Try starting from H and compare the two trees.</>,
]
