export const why = (
  <p>A range sum is hard to keep up to date only if you store it per range. The segment tree stores it for a fixed family of ranges (halves, quarters, ...), and any query range splits into whole members of that family: at each level only the nodes holding the two boundaries are split, so at most two nodes per level are split and about four are visited, O(log n) in total. The Fenwick tree keeps a different, smaller family: the ranges that end at i and have length lowbit(i): clearing the lowest set bit of i peels off one such block, and adding it climbs through exactly the blocks that contain i.</p>
)

export const pitfalls = [
  <>A Fenwick tree is 1-indexed. With i = 0 the expression <code>i &amp; -i</code> is 0, so an update loop never advances and runs forever.</>,
  <>The Fenwick <code>add</code> takes a delta, not the new value. To assign, add <code>new - a[i]</code>; the segment tree update above takes the new value because it recomputes each parent from its children.</>,
  <>A Fenwick range sum is <code>prefix(r) - prefix(l - 1)</code>. Forgetting the <code>- 1</code> drops a[l] from the answer, and <code>l = 1</code> must give <code>prefix(0) = 0</code>.</>,
  <>A recursive segment tree over n items needs up to 4n slots, not 2n, because the heap numbering leaves gaps when n is not a power of two.</>,
]
