export const why = (
  <p>A hash function turns a key into a bucket number, so a lookup jumps straight to one small bucket instead of scanning every element. Keys that collide share a bucket, but the table still compares the full key, which is why a bucket holding other values never gives a false hit. The whole technique is choosing what to use as the key: the value itself, a sorted word, or the number just below.</p>
)

export const pitfalls = [
  <>Look up <code>need</code> before inserting <code>x</code>. Inserting first lets an element pair with itself when <code>2 * x == target</code>.</>,
  <>A dictionary keeps one index per value, so a repeated value overwrites the earlier index. That is safe: if 2*x equals the target, the pair is found at the second occurrence before any overwrite, and otherwise the earlier index would pair with the same partner anyway.</>,
  <>Group anagrams by the sorted letters, not by something coarser such as the first letter or the length, which put non-anagrams in one group. Equal keys must mean equal letters, and the empty string is a valid key.</>,
  <>In Longest Consecutive Sequence, start walking only when <code>x - 1</code> is absent. Without that check, a sorted run of n numbers is re-walked from each member and the cost becomes O(n²).</>,
]
