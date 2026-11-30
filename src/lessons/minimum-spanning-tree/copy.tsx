export const why = (
  <p>Both rely on the cut property: split the nodes into two groups so that no edge you already chose crosses the split, and a cheapest edge crossing it belongs to some minimum spanning tree. Kruskal's cut is "this set versus everything else"; Prim's is "the tree versus everything else". Skipping an edge that closes a loop is safe by the cycle property: the heaviest edge of a loop is never needed.</p>
)

export const pitfalls = [
  <>Compare roots, not nodes: <code>find(a) == find(b)</code>. Two nodes in the same set can have different parents, and the union must link the roots.</>,
  <>Prim pushes edges lazily, so the heap holds stale entries. Re-check <code>v in seen</code> after every pop, or the tree can gain a cycle.</>,
  <>A disconnected graph has no spanning tree. Count the edges used (Kruskal) or the nodes seen (Prim), and compare with <code>n - 1</code> or <code>n</code>.</>,
  <>Equal weights give several valid trees with the same total. Do not rely on which one you get, and do not confuse an MST with shortest paths: it minimises the sum of all edges, not any one route.</>,
]
