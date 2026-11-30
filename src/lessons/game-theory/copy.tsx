export const why = (
  <p>Every position is either won or lost for the player about to move, and that label depends only on the position, not on how it was reached. So a label computed once is valid everywhere the position appears, which is what the memo exploits. In the score-difference version, subtracting the opponent's best lead turns their optimal reply into a cost, so one <code>max</code> models both players.</p>
)

export const pitfalls = [
  <>The label belongs to the player to move. A position that is L is good news for whoever just moved there, so negate when passing a result up.</>,
  <>Memoize on everything the answer depends on (a bitmask of used numbers, an interval). Leaving part of it out merges positions that are not equal.</>,
  <>For interval DP, fill by increasing length. Filling by row from the top reads <code>dp[l+1][r]</code> before it exists.</>,
  <>Learning the pattern (n % 4 for take 1-3) is a shortcut only for that exact move set. Change the moves to 1, 3, 4 and it breaks.</>,
]
