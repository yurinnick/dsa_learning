export const why = (
  <p>Each move is justified by a one-sided argument: the value you drop is compared against the best partner it could ever get, and even that best partner fails. Because the array is sorted (or the width only shrinks), no pair involving the dropped index can succeed (or, for water, beat the best area so far), so ruling it out loses nothing. That is how n indices are settled with at most n pointer moves instead of n(n-1)/2 pair checks.</p>
)

export const pitfalls = [
  <>The sum rule needs sorted input. On an unsorted array "too small, move l" is not a proof, so sort first (cost O(n log n)) or use a hash map.</>,
  <>In 3Sum, deduplicate by value at all three positions: skip repeated <code>i</code>, and after recording a triple skip repeated <code>l</code> and <code>r</code>. Checking only <code>i</code> still records <code>[-2, 0, 2]</code> twice on the duplicates input.</>,
  <>After recording a triple, compare <code>a[l]</code> with <code>a[l - 1]</code> (the value just used), not with <code>a[l + 1]</code>. Looking forward would skip a value that has not been recorded yet.</>,
  <>In Container With Most Water, move the shorter wall, not the taller. On a tie either is safe, but moving the taller wall can discard the answer.</>,
]
