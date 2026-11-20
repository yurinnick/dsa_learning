export const why = (
  <p>All three recurrences rely on subproblems that cannot interfere. Picking the last balloon to burst fixes its neighbours, which splits the interval into two independent halves. A bitmask records exactly which cities are used, so the best way to finish does not depend on the order they were visited in. A tree node only talks to its parent through one small tuple, so each subtree is solved once.</p>
)

export const pitfalls = [
  <>Choose the <em>last</em> balloon, not the first. If k is burst first, its neighbours change as soon as it vanishes and the two sides stop being independent.</>,
  <>Interval DP needs the right loop order: by increasing length, so dp[l][k] and dp[k][r] already exist. Looping l then r directly reads empty cells.</>,
  <>Bitmask state must include the last city, not only the mask: the cost of the next hop depends on where you stand. Start from <code>dp[1][0] = 0</code>, not all zeros.</>,
  <>In House Robber III, a node that is skipped may still have robbed children. Return both numbers instead of one, and take <code>max(rob, skip)</code> only at the very end.</>,
]
