export const why = (
  <p>
    Merging works because both halves are already sorted, so the smallest unplaced item is always one of the two
    front items: one comparison per written item, no searching. Halving the array gives about log n levels of
    merging, each touching n items. Quickselect keeps only the side that contains the target index, and counting
    sort never compares at all: an item&apos;s value is its address, and running totals turn counts into positions.
  </p>
)

export const pitfalls = [
  <>Merge with <code>&lt;=</code>, not <code>&lt;</code>. Taking the left item on ties keeps equal items in their original order; it also stops ties from being counted as inversions. LC 315 needs more than the total this panel returns: when you write <code>left[i]</code>, add <code>j</code> to that item&apos;s own answer, carrying original indices. LC 493 counts its pairs in a separate pass before merging.</>,
  <>Quickselect with a fixed pivot (the last item here) is quadratic on sorted input when the target is at the far end. Try the sorted preset (k = 8 of 8): each round places only the largest item; with k = 1 it would finish in one round. A random pivot makes that unlikely.</>,
  <>This simple one-pass partition (the Lomuto scheme) sends every item equal to the pivot to one side, whether you write <code>&lt;</code> or <code>&lt;=</code>, so an all-equal array also degrades to O(n^2). Use a three-way partition when duplicates are likely.</>,
  <>Counting sort needs small non-negative integers (subtract the minimum to handle negatives; the panel would silently give a wrong answer on them): memory and time grow with k, not just n. Filling the output from the back is what makes it stable.</>,
]
