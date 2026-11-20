export const why = (
  <p>A cell is final as soon as its own computation finishes, because it only reads cells to its left and those never change again. That is optimal substructure: the best answer for a prefix is built from the best answers of smaller prefixes, so the many overlapping choices collapse into one pass instead of an exponential search.</p>
)

export const pitfalls = [
  <>Define dp[i] before writing the recurrence. In House Robber it means the first i houses, so <code>dp[0] = 0</code> covers the empty case; for LIS it means the chain that <em>ends at</em> i, which is why the answer is <code>max(dp)</code>, not the last cell.</>,
  <>Unreachable states must stay unreachable. In Coin Change use infinity, not 0 or -1, or <code>dp[a - c] + 1</code> turns an impossible amount into a bogus cheap one. Try the 2 and 5 coins with amount 3.</>,
  <>Greedy fails here: with coins 1, 3, 4 and amount 6 the largest coin gives 4 + 1 + 1, but 3 + 3 uses fewer. DP tries every last coin.</>,
  <>Strict versus non-strict: LIS needs <code>nums[j] &lt; nums[i]</code>. With equal values (the 4, 4, 4, 4 preset) every dp stays 1.</>,
]
