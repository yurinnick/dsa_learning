export const why = (
  <p>A prefix sum stores "everything before here". Two prefixes share the same everything-before part, so subtracting them cancels it and leaves exactly the stretch between. That is also why the hash map works: asking for a subarray that ends here and sums to k is the same as asking whether some earlier prefix equals pre - k, and a map answers that in one lookup. The map only asks whether that exact prefix value was seen, which holds for negative numbers too; a sliding window needs the sum to grow as it widens, and negatives break that. A difference array runs the idea backwards: a running sum of point marks rebuilds the per-position values.</p>
)

export const pitfalls = [
  <>The prefix array has n + 1 entries. The sum of <code>a[l..r]</code> is <code>prefix[r + 1] - prefix[l]</code>, not <code>prefix[r] - prefix[l]</code>.</>,
  <>Seed <code>freq</code> with <code>{'{0: 1}'}</code> and record <code>pre</code> only after the lookup. Without the seed you miss subarrays that start at index 0; recording first lets the current prefix match itself, which counts an empty subarray at every position when k is 0.</>,
  <>Count with a number per prefix, not a set. In the zeros and repeats preset the prefix 0 appears three times and each earlier copy is a different subarray.</>,
  <>For a difference array, subtract at the exclusive end (<code>to</code>) and allocate a slot for it. The back-to-back preset shows the pickup and drop-off at one stop cancelling.</>,
]
