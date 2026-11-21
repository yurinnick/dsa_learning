import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'A heap always hands you the smallest value fast',
    intro: "Some problems keep asking one question: which value is the smallest (or largest) right now? Scanning the whole list each time is slow. A **heap** is a pile of values arranged so that the best one always sits on top, and it stays on top even as you add and remove values. It does this by only half-sorting: you draw the values as a tree, and every parent (the value directly above) must be no bigger than its children (the values directly below it). Nothing else is promised. This kind is called a **min-heap**; its mirror image, with the biggest on top, is a max-heap.",
  },
  analogy: {
    title: 'Think of a tournament bracket',
    body: [
      "Picture a knockout tournament drawn as a tree. Each player stands above the two players they beat, and the better player is the one with the smaller value, so the champion sits at the very top. You never need the full ranking of everyone to name the champion, only that every winner beat the players directly below.",
      "A heap works the same way. The tree is the heap, a player is a value, and the champion at the top is the **root**, the smallest value of all. A newcomer starts at the bottom and climbs while they beat their parent. When the champion leaves, someone from the bottom steps into the top seat and sinks until the players below them are no better. Only one path of the tree is ever touched.",
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Store the tree in a plain array. Each position in the array is a slot, numbered from 0. Slot `i` has its children at `2i+1` and `2i+2`, and its parent at `(i-1)//2` (rounded down), so no pointers are needed.',
      'To add a value, put it in the first free slot at the bottom, then run `sift_up`: while it is smaller than its parent, swap them.',
      'To remove the root, move the last value into slot 0 and shrink the array. Then run `sift_down`: pick the smaller child, and if that child is smaller than the value, swap them. Repeat until no child is smaller.',
      'Each sift walks at most one path from top to bottom. A tree of 1,000,000 values is only about 20 levels deep, so a push or a pop needs about 20 swaps at most.',
      'For the k largest values, keep a min-heap of size `k`. After each push, if `len(h) > k`, remove the root, which is the smallest and cannot be among the largest.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement asks for the k-th largest or smallest, the top k most frequent, the k closest, a running median of a stream, or to repeatedly take the next best item (the earliest finish time, the next task). Values arrive over time and you need the best one after each arrival.',
  },
  limits: {
    title: 'Watch out for',
    body: 'A heap only knows its root. It cannot find an arbitrary value quickly, and reading the whole heap does not give sorted order. For top-k largest you need a min-heap, so the root is the value to evict. Python has only min-heaps, so negate the numbers to get the effect of a max-heap.',
  },
  extra: {
    title: 'Two heaps give a running median',
    body: [
      'The third tab keeps the smaller half of a stream in a max-heap and the larger half in a min-heap. Their two roots are the middle values, so the median is read straight from them. Keep the sizes within one of each other, and every new value costs only a few swaps.',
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
    notice: 'Watch the tree and the array under it. The orange node is the value being moved, and the light blue node is the one it is compared with. Each swap moves the orange value one level, and the Comparisons and Swaps tiles count the work. In the Top K tab the final root turns solid blue as the answer.',
  },
}
