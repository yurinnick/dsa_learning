export const why = (
  <p>Each cell dp[t] is a small yes/no, minimum or count question about the items handled so far, and every update reads a cell that already answers a smaller question. Direction decides which version of that cell you read. Going down, dp[t - x] has not seen this item yet, so each item is used at most once. Going up, dp[t - x] may already include it, which is exactly what reuse means.</p>
)

export const pitfalls = [
  <>Sweeping t upward in the 0/1 subset-sum loop silently reuses a number: with nums = [3, 9] (T = 6), dp[3] turns True and then dp[6] is set from that same 3, returning True although 3 and 9 cannot split.</>,
  <>Check the parity of the total before halving. An odd total can never split, and <code>total // 2</code> would hide that.</>,
  <>For fewest coins, initialise with infinity, not 0, and guard <code>dp[t - c] + 1</code> against infinity in languages without it; otherwise an unreachable cell looks like a cheap one.</>,
  <>Swapping the loops (amount outer, coins inner) counts ordered sequences, so 1+2 and 2+1 are different (LC 377). Coins outer counts combinations (LC 518).</>,
]
