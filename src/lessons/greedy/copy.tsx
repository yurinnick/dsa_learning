export const why = (
  <p>Greedy is correct when two things hold: the greedy-choice property (a safe first choice exists) and optimal substructure (what remains is the same problem, smaller). The exchange argument proves the first, shown here for intervals:  take any optimal answer that disagrees with the greedy first choice, swap that choice in, and the answer stays valid and no worse. For intervals, the earliest-ending one finishes no later than whatever an optimal schedule started with, so everything that fit after it still fits. For jump reach and gas, a single running number (furthest reach, tank) summarises the past. Gas also needs: if total &gt;= 0, the surplus after <code>start</code> covers the stretch before it, because every failed run ended below zero.</p>
)

export const pitfalls = [
  <>Sort intervals by end, not by start. With [1,10], [2,3], [4,5], sorting by start keeps the long one and ends with 1 interval, while sorting by end keeps [2,3] and [4,5], which is 2.</>,
  <>Use <code>s &gt;= end</code>, not <code>&gt;</code>, when intervals that merely touch are allowed (LC 435). The "Touching ends" input shows the difference. In LC 452 touching balloons share an arrow, so there a new arrow needs <code>s &gt; end</code>.</>,
  <>In Jump Game, test <code>i &gt; reach</code> before folding in <code>i + nums[i]</code>; otherwise a stranded cell extends reach with a jump nobody can make.</>,
  <>Greedy is not a default: coin change with coins [1, 3, 4] and amount 6 picks 4+1+1, yet 3+3 is better. Without an exchange argument, reach for DP.</>,
]
