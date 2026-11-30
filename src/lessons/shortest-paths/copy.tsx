export const why = (
  <p>All three methods keep a distance estimate that only ever goes down and always comes from a real path, so it is never too small. They differ in how they know an estimate is final. Dijkstra and 0-1 BFS settle the smallest entry in the queue. Why it is final: any other route to it must first leave the settled set through an entry at least as large, and adding non-negative costs cannot lower that, so nothing beats it. A negative road is where this argument breaks. Bellman-Ford settles nothing early and instead relies on a counting argument: a cheapest path has at most V - 1 edges, so V - 1 rounds are enough.</p>
)

export const pitfalls = [
  <>Dijkstra needs non-negative weights. With A→B 2, A→C 3, C→B -2, B really costs 1, but a settle-once version reports 2. The panel shown re-pushes B and gets 1, yet &quot;final&quot; is no longer true, the time bound is gone, and a negative cycle loops forever. Use Bellman-Ford.</>,
  <>Do not drop the <code>d &gt; dist[u]</code> check. Without it the answer stays right, but stale entries (left by re-pushing instead of decreasing a key) are expanded again, which wastes time. Watch the stale tile in the first preset.</>,
  <>A negative cycle is only a problem if it is reachable from the source. In the last Bellman-Ford preset the cycle is ignored because its nodes stay at infinity and infinity + w is still infinity.</>,
  <>0-1 BFS needs both ends of the deque: weight 0 goes to the front, weight 1 to the back. A plain queue would pop a farther node first.</>,
]
