import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Look in the middle, then throw away half',
    intro: "Searching a long list one item at a time is slow. With a million items you might have to look at every one. If the list is sorted you don't have to. A single look at the middle item either finds the target or tells you which half it cannot be in, so you can ignore that half completely, then repeat on the half that is left.",
  },
  analogy: {
    title: 'Think of a guessing game',
    body: [
      "I'm thinking of a number from 1 to 100, and I will only answer \"higher\" or \"lower\". Guessing 1, then 2, then 3 could take a hundred turns. Guessing 50 is smarter: whatever I say, you have ruled out 50 numbers at once.",
      'Next you guess the middle of what is left, and keep going. Seven guesses are always enough for 100 numbers. Binary search is this game played on a sorted array: the numbers are the positions, and comparing with the middle item is the "higher or lower" answer. If "higher" leaves no numbers, it was never there, like a missing target.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Keep two markers, `lo` and `hi`, around the part of the array that could still hold the target. At the start that is everything.',
      'Look at the middle item, called `mid = (lo + hi) // 2`. With two middle items, round down and take the left one.',
      'If it equals the target, you are done. If it is smaller, it and everything before it are too small, so move `lo` to just after it. If it is larger, move `hi` to just before it.',
      'Repeat. If `lo` ends up past `hi`, nothing is left and the target is not there.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The data is sorted, the problem asks for something faster than scanning everything, or it asks for the smallest or largest value that still works ("minimize the maximum", "maximize the minimum").',
  },
  limits: {
    title: 'It needs one safe look',
    body: 'One look at `mid` must let you discard a side. That needs a yes/no question that flips once (a sorted array is the common case) and a quick jump to the middle, which arrays allow and linked lists do not. In a plain unsorted array a too-small middle says nothing about the items before it. Rotated arrays and peaks (see the practice list) have their own safe-side rules.',
  },
  extra: {
    title: 'It also works without an array',
    body: [
      'Suppose the question is "can Koko finish her bananas at speed k?" If the answer is yes at speed 5, it is also yes at 6, 7 and 8. As k grows the answers go no, no, no, yes, yes, yes, which is as good as sorted. So you can binary search the speeds themselves. The second tab in the visualizer below does exactly this.',
      'This tab uses a second convention that finds the "first true", the first k where no turns into yes. Start with a range that surely holds it (`lo = 1`, `hi = max(piles)`). While `lo < hi`, test `mid`: if it works, keep it with `hi = mid`; if not, `lo = mid + 1`. When `lo == hi`, that is the smallest speed that works.',
      'The cost is about log2(range) checks, and each check costs a full pass over the piles. On a sorted array the same loop finds the first `a[i] >= target`, the "lower bound": LC 35 runs it once and LC 34 runs it twice.',
    ],
  },
  example: {
    title: 'Find 9 in a short sorted list',
    intro: 'The list is `[1, 3, 6, 8, 9, 12, 15]`, indices 0 to 6. Scanning from the left would look at five items before reaching 9. (The visualization below uses a longer, ten-item list.)',
    columns: ['LOOK AT', 'VALUE', 'COMPARED WITH 9', 'WHAT IS LEFT'],
    rows: [
      ['Index 3, the middle of 0 to 6', '`8`', '8 is smaller, too small', 'Indices 4 to 6: 9, 12, 15'],
      ['Index 5, the middle of 4 to 6', '`12`', '12 is larger, too big', 'Index 4 only: 9'],
      ['Index 4', '`9`', '**9 equals 9, found**', 'Done after 3 looks'],
    ],
    outro: 'Three looks instead of five, and the gap widens fast: with a million items, about 20 looks instead of up to a million.',
  },
  watch: {
    title: 'Now step through a longer one',
    notice: 'Notice three things. The blue bracket above the cells is the part that could still hold the answer. The orange cell is always the middle of that bracket. After every comparison the bracket shrinks to about half its size.',
  },
}
