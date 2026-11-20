export const why = (
  <p>Both rely on the cut property: split the nodes into any two groups, and the cheapest edge crossing the split belongs to some minimum spanning tree. Kruskal applies it with the cut "this set versus everything else" each time it accepts an edge. Prim applies it with the cut "the tree versus everything else" each time it pops a valid edge.</p>
)

export const pitfalls = [
  <>Compare roots, not nodes: <code>find(a) == find(b)</code>. Two nodes in the same set can have different parents, and the union must link the roots.</>,
  <>Prim pushes edges lazily, so the heap holds stale entries. Re-check <code>v in seen</code> after every pop, or the tree can gain a cycle.</>,
  <>A disconnected graph has no spanning tree. Count the edges used (Kruskal) or the nodes seen (Prim), and compare with <code>n - 1</code> or <code>n</code>.</>,
  <>Equal weights give several valid trees with the same total. Do not rely on which one you get, and do not confuse an MST with shortest paths: it minimises the sum of all edges, not any one route.</>,
]
