export const why = (
  <p>Each set is a tree and its root is the set's name, so two nodes are connected exactly when their roots match. Linking by rank keeps trees shallow (a tree of rank r holds at least 2^r nodes, so depth is at most log n). Path halving then shortens the path each find walks (about half of it), so over many operations the climbing cost averages out to almost constant (amortized O(alpha(n)) with rank).</p>
)

export const pitfalls = [
  <>Compare <code>find(a)</code> with <code>find(b)</code>, never <code>p[a]</code> with <code>p[b]</code>. A parent pointer is only the next hop, and two nodes in one set can have different parents.</>,
  <>Link root to root (<code>p[rb] = ra</code>), not <code>p[b] = a</code>. Pointing a non-root node somewhere new tears it, and its whole subtree, out of its set.</>,
  <>Rank is an upper bound on height, not the height. Path halving can shrink a tree without lowering the root's rank, and that is fine.</>,
  <>Counting components as the roots left at the end works, but decrementing on each successful union is O(1) and needs no final scan.</>,
]
