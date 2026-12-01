import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'A heap always hands you the smallest value fast',
    intro: "Some problems keep asking one question: which value is the smallest (or largest) right now? Scanning the whole list each time is slow. A **priority queue** answers it: you push an item, peek at the best one, or pop it. A **heap** is the usual way to build one. It keeps the best value on top by only half-sorting: the values are drawn as a tree filled level by level, left to right (a complete tree), and every parent must be no bigger than its children. Nothing else about the order is promised. This is a **min-heap**; with the biggest on top it is a max-heap.",
  },
  analogy: {
    title: 'Think of a company chart',
    body: [
      "Picture an org chart where every manager ranks at least as high as their direct reports, and a smaller rank number is better. The top seat outranks everyone, yet two people in different teams need no order between them. You never need the full ranking of everyone to name who is on top, only that every manager outranks the people directly below.",
      "A heap works the same way. The chart is the tree, a person is a value, and the top seat is the **root**, the smallest value of all. A new hire starts at the bottom and is promoted past their manager while they outrank them. When the top person leaves, someone from the bottom steps into the top seat and is demoted past the better of their reports until nobody below outranks them. Only one path of the chart is ever touched.",
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Store the tree in a plain array. Each position in the array is a slot, numbered from 0. Slot `i` has its children at `2i+1` and `2i+2`, and its parent at `(i-1)//2` (rounded down), so no pointers are needed.',
      'To add a value, put it in the first free slot at the bottom, then run `sift_up`: while it is smaller than its parent, swap them.',
      'To remove the root, move the last value into slot 0 and shrink the array. Then run `sift_down`: pick the smaller child, and if that child is smaller than the value, swap them. Repeat until no child is smaller.',
      'Peek (read slot 0) is O(1). Each sift walks one path, so push and pop are O(log n): a tree of 1,000,000 values is about 20 levels deep, so about 20 swaps at most. Heapify builds a heap from n values in O(n); popping all gives heap sort, O(n log n).',
      'For the k largest values, keep a min-heap of size `k`. After each push, if `len(h) > k`, remove the root, which is the smallest and cannot be among the largest.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement asks for the k-th largest or smallest, the top k most frequent, the k closest, a running median of a stream, or to repeatedly take the next best item (the earliest finish time, the next task). Values arrive over time and you need the best one after each arrival.',
  },
  limits: {
    title: 'Watch out for',
    body: 'A heap only knows its root. It cannot find an arbitrary value quickly, and reading the whole heap does not give sorted order. For top-k largest you need a min-heap, so the root is the value to evict. For the K smallest, flip it: a max-heap of size K. The Python `heapq` module is a min-heap (3.14 added `heappush_max` and friends; on older versions negate the values).',
  },
  extra: {
    title: 'Two heaps give a running median',
    body: [
      'The third technique keeps the smaller half of a stream in a max-heap (the tree shows the real values; the code stores them negated) and the larger half in a min-heap. Keep the lower half the same size as the upper half or one bigger, so the median is the lower root (odd count) or the average of both roots (even count). Each new value costs O(log n); reading the median is O(1).',
    ],
  },
  example: {
    title: 'Keep the 3 largest of a short stream',
    intro: 'The stream is `[5, 2, 8, 1, 9]` and `k = 3`. We keep a min-heap and show its array after each value is fully settled. Once it holds more than 3 values, the root is evicted.',
    columns: ['NEXT VALUE', 'HEAP ARRAY AFTER', 'EVICTED'],
    rows: [
      ['`5`', '`[5]`', 'nothing'],
      ['`2`', '`[2, 5]`', 'nothing'],
      ['`8`', '`[2, 5, 8]`', 'nothing'],
      ['`1`', '`[2, 5, 8]`', '`1` (it climbed to the root, then left)'],
      ['`9`', '`[5, 9, 8]`', '`2`'],
      ['End of stream', '`[5, 9, 8]`', '**root 5 is the 3rd largest**'],
    ],
    outro: 'After every value the heap settles back to at most 3 values, so each step is cheap. The three largest are 9, 8 and 5, and the smallest of them, 5, sits at the root.',
  },
  watch: {
    title: 'Now step through it yourself',
    notice: 'Watch the tree, and in the Top K and heapify techniques the array under it (the median technique shows two trees only). The orange node is the value being moved, the light blue node is the one it is compared with (in the last Top K step, a kept value), and a solid blue node is the answer. PARENT CHECKS counts parent-versus-child tests, not the choice between two children; SWAPS counts swaps.',
  },
}
