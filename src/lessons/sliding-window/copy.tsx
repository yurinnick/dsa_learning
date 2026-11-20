export const why = (
  <p>
    The window keeps one running summary of <code>s[l..r]</code>, updated as <code>r</code> and <code>l</code> move.
    Because the state is updated incrementally, a number or letter costs one update when it enters and one when it leaves,
    so the total work is at most 2n steps even though there are O(n²) windows. Shrinking is safe only because validity is monotone.
    For the longest window, one that has become invalid stays invalid if it grows. For the shortest window, a valid one stays
    valid if it grows, so shrinking from the left is the only way to find a shorter one.
  </p>
)

export const pitfalls = [
  <>Start <code>best</code> from the first real window, not <code>0</code>. With the all-negative input, a zero start returns a sum no window has.</>,
  <>Shrinking needs a monotone rule. With negative numbers, "sum at least target" is not monotone, so the window cannot shrink greedily; use prefix sums and a map instead.</>,
  <>For the shortest window, record the answer inside the shrink loop, before moving <code>l</code>. Recording after the loop sees an invalid window.</>,
  <>Track <code>have</code> against distinct letters, not <code>len(t)</code>. A letter needed twice must reach its full count before it adds one to <code>have</code>, which the "AAB" input shows.</>,
]
