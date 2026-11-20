export const why = (
  <p>All three methods keep a distance estimate that only ever goes down and always comes from a real path, so it is never too small. They differ in how they know an estimate is final. Dijkstra and 0-1 BFS settle the smallest entry in the queue, because with no negative weight a longer route cannot sneak back under it. Bellman-Ford settles nothing early and instead relies on a counting argument: a cheapest path has at most n - 1 edges, so n - 1 rounds are enough.</p>
)

export const pitfalls = [
  <>Dijkstra breaks on a negative weight: a node finalized early can later be undercut. Use Bellman-Ford there, and check the negative-cycle preset.</>,
  <>Do not drop the <code>d &gt; dist[u]</code> check. Re-pushing instead of decreasing a key leaves stale entries, and processing them wastes work (watch the stale tile in the first preset).</>,
  <>A negative cycle is only a problem if it is reachable from the source. In the last Bellman-Ford preset the cycle is ignored because its nodes stay at infinity.</>,
  <>0-1 BFS needs both ends of the deque: weight 0 goes to the front, weight 1 to the back. A plain queue would pop a farther node first.</>,
]
