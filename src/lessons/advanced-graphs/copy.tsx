export const why = (
  <p>A DFS tree edge u-v can only be bypassed by a back edge that starts in v's subtree and lands on u or above, and low[v] records exactly the earliest time such an edge reaches. If low[v] is still later than disc[u], the subtree hangs off u by that single edge. Hierholzer works because a stuck node can only be the end of the walk: placing it last, then splicing the detours that were left over in front of it, keeps every ticket used once.</p>
)

export const pitfalls = [
  <>Skip the parent only by vertex when the graph has no parallel edges. With two edges between u and v, neither is a bridge, so skip the parent by edge id instead.</>,
  <>Compare with <code>disc[v]</code> on a back edge but with <code>low[v]</code> after returning from a tree edge. Mixing them up still passes simple tests.</>,
  <>The test is <code>low[v] &gt; disc[u]</code> for bridges. Using <code>&gt;=</code> is the test for articulation points (nodes), not edges, and even then the root needs its own rule (two or more DFS children).</>,
  <>Do not output the route as you go: nodes are appended when stuck, so reverse it at the end. The DFS may walk into a dead end first, such as B in A→B, A→C, C→A. That is fine: the stuck node is appended first and ends up last after the reverse.</>,
]
