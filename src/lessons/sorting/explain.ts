import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Split the job, and let order do the work',
    intro: "Sorting means putting items in order, smallest first. Comparing every item with every other one is slow. The trick is to split the array in halves until each piece holds one item, which is trivially sorted, then **merge** neighbouring pieces back together. Merging two already sorted pieces is cheap, because the smallest unplaced item must be one of the two front items. This lesson also shows two cousins: quickselect, which finds the item that would sit at one chosen position without sorting everything, and counting sort, which never compares items at all.",
  },
  analogy: {
    title: 'Think of two sorted stacks of exam papers',
    body: [
      "Two teachers each hold a stack of papers already sorted by score, lowest on top. You want one sorted pile. You only ever look at the two top papers, take the lower one, and put it on the new pile. The stack it came from now shows a new top paper. Nobody searches through a stack.",
      "Here the two stacks are the left and right halves, the top papers are the front items `left[i]` and `right[j]`, and the new pile is the slots `a[k]` being written. If the scores are equal, take from the left stack first, so papers keep their original order.",
    ],
  },
  how: {
    title: 'How merge sort works',
    steps: [
      'Look at the range `a[lo:hi]` (from `lo` up to, but not including, `hi`). If it holds one item, it is already sorted. Return.',
      'Otherwise find the middle, `mid`, and sort the left half `a[lo:mid]`, then the right half `a[mid:hi]`, by running these same steps on each half.',
      'Copy both sorted halves aside as `left` and `right`, with markers `i` and `j` at their fronts.',
      'For each slot `k` from `lo` to `hi`, compare `left[i]` with `right[j]`. Write the smaller into `a[k]` and move that marker forward. On a tie, take the left one. Taking from the right also counts inversions: every item still waiting in `left` is bigger and out of order with it, so add that many.',
      'When one half runs out, the other half is copied over as it is. The whole range is now sorted.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'A problem asks you to sort, and equal items must keep their original order (a **stable** sort). Or it asks you to count pairs that are out of order, called inversions (related to LeetCode 315, which needs a count per element). Also: you need the k-th largest item (quickselect, LeetCode 215), or the values are small whole numbers (counting sort).',
  },
  limits: {
    title: 'Watch out for',
    body: 'Merge sort needs O(n) extra memory for the copies. Quickselect picks one item, the pivot, to split the rest around. If the pivot is always the last item, sorted input makes it crawl when the target sits at the far end (k = n here), because each round rules out only one item. Counting sort needs whole numbers from 0 up to a small k; for negatives, subtract the minimum first.',
  },
  extra: {
    title: 'What the cost looks like',
    body: [
      'Halving 1,000 items takes about 10 levels (1,000 to 500 to 250 and so on down to 1). Each level writes every item once, so merge sort does around 10,000 writes, with about as many comparisons. Comparing every pair of items would take about 500,000 comparisons.',
      'Merge sort is divide and conquer: split, solve each half, combine by merging. Quickselect splits too but keeps only one side. Any sort that compares items needs on the order of n log n comparisons (n items have n! orders, and each comparison at best halves the options); counting sort escapes this because it never compares.',
      'Space: merge sort O(n) extra, quickselect O(1) extra, counting sort O(n + k). Quickselect averages O(n) because each round roughly halves the range (n + n/2 + n/4 + ... = 2n), but a pivot that removes one item per round gives O(n^2).',
    ],
  },
  example: {
    title: 'Merge two sorted halves of [6, 3, 8, 1]',
    intro: 'The array splits into `[6, 3]` and `[8, 1]`. Each of those is sorted by the same method, giving left = `[3, 6]` and right = `[1, 8]`. This is the final merge, step by step.',
    columns: ['FRONTS COMPARED', 'TAKE', 'OUTPUT SO FAR'],
    rows: [
      ['3 and 1', '`1`, from right', '`[1]`'],
      ['3 and 8', '`3`, from left', '`[1, 3]`'],
      ['6 and 8', '`6`, from left', '`[1, 3, 6]`'],
      ['Left is empty, no comparison', '`8`, the rest of right', '`[1, 3, 6, 8]`'],
    ],
    outro: 'Four items were written with only three comparisons, because the last item needed none. Nobody searched, because each front item was the smallest one left in its half.',
  },
  watch: {
    title: 'Now step through the lessons',
    notice: 'In merge sort, the tree of calls shows which call is active, and the bars show the merging window with the item taken now highlighted. Scroll down to the next technique for quickselect, where the pivot and the in-play range narrow each round, and counting sort, where buckets fill before items land in the output.',
  },
}
