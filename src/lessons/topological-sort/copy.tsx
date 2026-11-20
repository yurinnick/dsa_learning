export const why = (
  <p>An edge a to b says a must come first, so a node can only be placed once every edge pointing at it is gone. Kahn's loop removes exactly the nodes that satisfy that. If a cycle exists, each of its nodes keeps an incoming edge from another cycle node, so none ever reaches in-degree 0 and the queue runs dry early. In DFS, a node finishes only after everything it points at has finished, so the reverse finish order puts it before all of them.</p>
)

export const pitfalls = [
  <>Compare the final count with n, not just whether the queue emptied. A cycle also ends the loop; it just leaves nodes unordered.</>,
  <>In DFS, an edge to a black node is fine. Only an edge to a gray node (still on the current path) is a cycle, so a plain visited set cannot tell the two apart.</>,
  <>The DFS finish order is reversed: the first node to finish is the last in the order. Returning postorder as is gives dependencies after their dependents.</>,
  <>Nodes with no edges still need to be in the answer. Seed Kahn from every node with in-degree 0 and start DFS from every white node, not just node 0.</>,
]
