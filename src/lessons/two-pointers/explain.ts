import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Start at both ends and only ever move inward',
    intro: "Some problems ask you to find two items in a list that work together, such as two numbers that add up to a target. Trying every pair is slow: 1,000 items make about 500,000 pairs. The **two pointers** trick uses two markers, called pointers, each holding a position (an index) in the list. For the sum problems they start at the two ends of a sorted list. Each look at the pair tells you which pointer can safely step inward, so every position is settled with a single move.",
  },
  analogy: {
    title: 'Think of a shelf of gifts sorted by price',
    body: [
      'You have exactly 10 euros and want two gifts that cost exactly 10 together. The gifts sit on a shelf from cheapest on the left to priciest on the right. You hold the cheapest in your left hand and the priciest in your right hand.',
      'If the two prices add up to too little, the cheap gift is hopeless: even with the priciest partner it falls short, so you put it back and take the next one along. If they add up to too much, the pricey gift is hopeless even with the cheapest partner, so you put it back. Your left hand is `l`, your right hand is `r`, and "put it back" means moving that pointer inward.',
      'This picture fits the sum technique. On Most Water the two hands are the two walls, and you always drop the shorter one.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Make sure the list is sorted from smallest to largest. Put `l` on the first item and `r` on the last.',
      'Add the two items under the pointers and call the result `s`. The goal sum is the `target`, like the 10 euros.',
      'If `s` equals the target, you found the pair. Return it.',
      'If `s` is too small, move `l` one step right. Even with the biggest item still available, the item `l` was on falls short, so it cannot be part of the answer.',
      'If `s` is too big, move `r` one step left. The item `r` was on overshoots even with the smallest item still available. (On the Most Water technique, drop the shorter wall instead: moving the taller one cannot help.)',
      'Stop when `l` and `r` land on the same item. No pair is left, so there is no answer.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem is about pairs (or triples) in a sorted list, or in a list you may sort first. Look for words like "two numbers that sum to", "closest to the target", or "the container that holds the most water" (there the values are wall heights and need no sorting). Also try it when you want to reverse something or check a palindrome from both ends.',
  },
  limits: {
    title: 'When it works',
    body: 'For pair sums the list must be sorted: order tells you which pointer to move, and on an unsorted list a too-small sum says nothing about which side to drop. Sorting costs O(n log n) and scrambles the original positions. Most Water needs no sorting: the width only shrinks, so dropping the shorter wall is safe.',
  },
  extra: {
    title: 'What it costs, and two cousins',
    body: [
      'Each step moves one pointer, so one pass over a sorted list is O(n) time and O(1) extra space: for 1,000 items about 1,000 steps instead of about 500,000 pairs. Sorting first costs O(n log n). This lesson covers pointers that start at opposite ends; pointers that move the same way are not covered here.',
      '3Sum repeats the pair search once per fixed item `i`, so it is O(n^2) after the sort, against O(n^3) for all triples. Container With Most Water moves the shorter wall inward: a container that keeps it is narrower and still capped by it, so it cannot beat the area just measured.',
    ],
  },
  example: {
    title: 'Find two numbers that add up to 10',
    intro: 'The sorted list is `[1, 3, 4, 6, 8, 11]`, at indices 0 to 5. Start with `l = 0` and `r = 5`. Trying every pair would mean up to 15 sums.',
    columns: ['POINTERS', 'SUM', 'COMPARED WITH 10', 'MOVE'],
    rows: [
      ['`l = 0`, `r = 5`: 1 and 11', '`12`', 'Too big', 'Move `r` left to 4'],
      ['`l = 0`, `r = 4`: 1 and 8', '`9`', 'Too small', 'Move `l` right to 1'],
      ['`l = 1`, `r = 4`: 3 and 8', '`11`', 'Too big', 'Move `r` left to 3'],
      ['`l = 1`, `r = 3`: 3 and 6', '`9`', 'Too small', 'Move `l` right to 2'],
      ['`l = 2`, `r = 3`: 4 and 6', '`10`', '**Equal, found**', 'Return indices 2 and 3'],
    ],
    outro: 'Five sums instead of up to fifteen. The gap grows quickly: for a thousand items the pointer walk needs at most about a thousand sums.',
  },
  watch: {
    title: 'Now step through it on a longer list',
    notice: 'Watch the labels `l` and `r` under the cells and the small number under `l`, which is the sum or area just computed. The bracket labelled "in play" marks the cells still possible, and the cells outside it turn grey as "ruled out" and never come back (on 3Sum that holds for one fixed `i`; a new `i` starts a fresh search). On the Most Water technique the cells are drawn as wall heights, and on 3Sum an extra pointer `i` stays put while `l` and `r` move.',
  },
}
