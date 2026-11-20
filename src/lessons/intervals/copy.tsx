export const why = (
  <p>Sorting by start gives the merge loop a one-sided guarantee: every later interval starts at or after the current one, so once an interval starts past the open run's end, no later interval can reach back into it and the run can be closed for good. The sweep line reaches the same answer from the other side: the number of live intervals only changes at endpoints, so checking the counter at the events is enough to find its maximum.</p>
)

export const pitfalls = [
  <>Extend with <code>max(out[-1][1], e)</code>, not <code>e</code>. A nested interval such as [2, 3] inside [1, 6] would otherwise shrink the run.</>,
  <>Whether touching intervals merge is a problem decision. Merge Intervals uses closed ranges, so <code>s &lt;= end</code> joins [1, 4] and [4, 5]. Meeting rooms treat [1, 3] and [3, 5] as half-open, so they share no room.</>,
  <>In the sweep, sort ends before starts at equal times. With starts first, back-to-back meetings briefly count as two and the answer is too high.</>,
  <>Insert Interval relies on the input already being sorted and disjoint. It needs no sort, but with overlapping input the three phases are no longer correct.</>,
]
