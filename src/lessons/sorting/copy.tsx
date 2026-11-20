export const why = (
  <p>
    Merging works because both halves are already sorted, so the smallest unplaced item is always one of the two
    front items: one comparison per written item, no searching. Halving the array gives about log n levels of
    merging, each touching n items. Quickselect keeps only the side that contains the target index, and counting
    sort never compares at all: an item&apos;s value is its address, and running totals turn counts into positions.
  </p>
)

export const pitfalls = [
  <>Merge with <code>&lt;=</code>, not <code>&lt;</code>. Taking the left item on ties keeps equal items in their original order; it also stops ties from being counted as inversions in LC 315 (LC 493 counts its pairs in a separate pass before merging).</>,
  <>Quickselect with a fixed pivot (the last item here) is quadratic on sorted input. Try the sorted preset: each round places only the largest item. A random pivot makes that unlikely.</>,
  <>Lomuto partition with <code>&lt;</code> sends every item equal to the pivot to the same side, so an all-equal array also degrades to O(n^2). Use a three-way partition when duplicates are likely.</>,
  <>Counting sort needs a small, known value range: memory and time grow with k, not just n. Filling the output from the back is what makes it stable.</>,
]
