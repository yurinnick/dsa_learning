import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Add the numbers once, then answer sums by subtracting',
    intro: "Questions like \"what is the sum of the numbers from index 3 to index 7 (counting from 0)?\" are slow if you add them up again every time. The fix is to keep a running total. A **prefix sum** is the total of everything from the start up to some position. Two prefix sums share the same beginning, so subtracting one from the other cancels that shared part and leaves exactly the stretch between them.",
  },
  analogy: {
    title: 'Think of a car odometer',
    body: [
      "On a road trip you write down the odometer reading at every town. Someone asks how far it is from the second town to the fifth. You don't re-drive it. You take the reading at the fifth town and subtract the reading at the second (the reading at the start is 0, the extra leading entry).",
      'The odometer reading at a town is the prefix sum: all the distance from the start up to there. The distance of each leg is an array element. The question \"how far from town 2 to town 5?\" is a range question, and the subtraction is the answer. The trick for counting is the same: to find every stretch that adds up to a target, you look back through your earlier readings for one that differs by exactly that target.',
      'A difference array runs it backwards: note only where a leg starts adding load and where it stops, and one pass of adding up the notes gives the load at every town.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Build the list `prefix` once. Start with `[0]`, the sum of zero numbers. For each number `x`, add the last entry of `prefix` plus `x` to the end. Entry `prefix[i]` is the sum of the first `i` numbers.',
      'To get the sum of `nums[l..r]` (the numbers from position `l` to position `r`), compute `prefix[r + 1] - prefix[l]`. The first part is everything up to `r`, the second is everything before `l`, and what remains is the range.',
      'To count subarrays that add up to `k`, keep a running total `pre` and a lookup table `freq` that records how many times each earlier prefix value appeared. A subarray ending here sums to `k` exactly when an earlier prefix equals `pre - k`, so add `freq.get(pre - k, 0)` (the number of times `pre - k` was seen, or 0 if never) to `count`.',
      'Start `freq` as `{0: 1}`, so a stretch that begins at the very first number can match. Record `pre` in `freq` only after the lookup, otherwise the current prefix would match itself and count an empty subarray at every position (when `k` is 0).',
      'The third technique runs the idea backwards. A difference array `diff` stores changes between neighbours: to add `pax` (the passenger count) to a stretch, do `diff[start] += pax` and `diff[end] -= pax` (the end is exclusive). One running sum of `diff` rebuilds the value at every position.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks for the sum of many ranges, or for how many stretches add up to a target value, especially when the numbers can be negative. Another signal is a list of intervals that each add something to every position they cover, such as trips, bookings or flights, and you need the busiest point.',
  },
  limits: {
    title: 'Watch out for',
    body: 'Prefix sums need the array to stay fixed: after a change the stored totals are stale and need an O(n) rebuild. A difference array is read only after all updates are marked. The counting version needs `{0: 1}` at the start. Fixed-width languages need a 64-bit type for the sums (Python ints are unbounded).',
  },
  extra: {
    title: 'What it costs',
    body: [
      'Adding a range of 1,000 numbers by hand takes 1,000 additions per question. With a prefix array you pay about 1,000 additions once to build it, and then every question costs one subtraction, however long the range. Ask 10,000 questions and you save nearly all of the work. The prefix array takes O(n) extra space.',
      'For counting, trying every start and end pair on 1,000 numbers means about 500,000 pairs. The lookup-table version looks at each number once, so it does about 1,000 lookups.',
      'Updating one value means rebuilding the prefix array in O(n); a Fenwick tree would give O(log n) updates, but this lesson does not cover it. A difference array does a range update in O(1) and needs one O(n) pass to read the values back.',
    ],
  },
  example: {
    title: 'Count subarrays that sum to 3',
    intro: 'Take `nums = [1, 2, 3, -1]` and `k = 3`. Keep `pre`, the running total, and look up `pre - k` among the earlier prefixes. The table starts as `{0: 1}`.',
    columns: ['TAKE', 'PRE (RUNNING TOTAL)', 'LOOK UP PRE - K', 'COUNT AFTER'],
    rows: [
      ['`1`', '`1`', '`-2`: never seen', '`0`'],
      ['`2`', '`3`', '`0`: seen once', '`1`'],
      ['`3`', '`6`', '`3`: seen once', '`2`'],
      ['`-1`', '`5`', '`2`: never seen', '`2`'],
      ['Done', 'End of array', 'No more lookups', '**2 subarrays: [1, 2] and [3]**'],
    ],
    outro: 'The hit at `pre = 3` means the numbers after the earlier prefix 0 add to 3, which is `[1, 2]`. The hit at `pre = 6` means the numbers after the earlier prefix 3 add to 3, which is `[3]`. A range query is the same trick: for `[3, 1, 4, 1, 5]`, the sum of `a[1..3]` is `prefix[4] - prefix[1] = 9 - 3 = 6`.',
  },
  watch: {
    title: 'Now step through a longer one',
    notice: 'The row under the numbers fills in with prefix sums as you step (`prefix[i+1]` or `pre`). In the range technique a line traces the running total and the last step turns the query range to the Answer colour. In the subarray technique, the freq table shows the look up value and a Matching subarray is bracketed. In the difference technique, `load` is rebuilt from `diff`.',
  },
}
