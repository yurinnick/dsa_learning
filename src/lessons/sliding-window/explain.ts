import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Slide a frame instead of starting over',
    intro: "Many problems ask about a stretch of neighbouring items, such as the best 3 days in a row or the longest piece of text with no repeated letter. A **window** is such a stretch: a block of neighbours you currently care about. Re-checking every possible window from scratch repeats almost the same work each time. The key insight is that when the right edge moves one step, one item enters, and the left edge moves forward only as far as needed (exactly one step for a fixed-size window, zero or more for a variable one), so you can fix up your answer instead of rebuilding it.",
  },
  analogy: {
    title: 'Think of a rolling 3-day rain total',
    body: [
      "A weather station reports the rain of the last 3 days. Each morning it does not re-add three numbers. It takes yesterday's total, adds today's rain, and subtracts the rain of the day that just fell out of the 3-day span. Two small changes, and the total is correct.",
      'Here the 3 most recent days are the window, the new day is the item entering on the right, the oldest day is the item leaving on the left, and the running total is the summary you keep up to date. A sliding window is exactly this bookkeeping. Now ask for the longest run with no repeated weather type: when today\'s weather repeats one in the span, you drop the oldest days until the repeat is gone.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Keep two markers, `l` and `r`, around the window. The window is everything from `l` to `r`, and you also keep a summary of it, such as its sum or a count of each letter. (The fixed technique\'s code skips `l` because it is always `r - k + 1`.)',
      'Move `r` one step right. The new item enters the window, so add it to the summary.',
      'If the window has become invalid (it breaks the problem\'s rule, such as containing a repeated letter), or has grown past its allowed size, move `l` right. Each item that leaves is taken out of the summary. (For the shortest window the loop runs the other way: while the window is still valid, move `l` to make it shorter.)',
      'Whenever the window is valid, compare it with the best one so far and keep the better.',
      'Stop when `r` reaches the end. Every item entered once and left at most once.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The question is about a contiguous stretch, meaning neighbours with no gaps: part of an array or of a string. Look for words like "longest", "shortest", "maximum sum of 3 in a row", "no repeats" or "contains all of these letters".',
  },
  limits: {
    title: 'It only works if',
    body: 'Moving `l` right must reliably repair or shrink the window. With negative numbers, a rule like "sum at least target" breaks this, because removing an item can raise the sum. The fixed technique also needs k at most n. Also, start `best` from a real window, not from 0, because with all-negative numbers every window sum is below 0.',
  },
  extra: {
    title: 'The cost, in plain terms',
    body: [
      'Re-adding every window of a 1,000-item array with k = 100 means about 900 windows times 100 additions, roughly 90,000 steps. Sliding does 2 updates per move, about 2,000 steps (it wins whenever k is more than 2). The window grows or shrinks in the other two techniques, where `l` moves only when the window is invalid or can be shortened, yet the total is still about 2n.',
      'LC 209 (shortest subarray with sum at least a target) uses the same shrink loop with a running sum and needs positive numbers. LC 239 (maximum of every window) keeps the window maximum with a monotonic deque, which this lesson does not teach.',
    ],
  },
  example: {
    title: 'Best 3 days in a row',
    intro: 'The list is `[2, 1, 5, 1, 3, 2]` and k = 3 (a shorter input than the presets, so the trace differs). The first window `[2, 1, 5]` is added once. After that, each slide adds the entering number and subtracts the leaving one.',
    columns: ['WINDOW', 'ENTERS', 'LEAVES', 'SUM'],
    rows: [
      ['`2, 1, 5` (start)', 'nothing yet', 'nothing yet', '`8`'],
      ['`1, 5, 1`', '`1`', '`2`', '`8 + 1 - 2 = 7`'],
      ['`5, 1, 3`', '`3`', '`1`', '`7 + 3 - 1 = 9`'],
      ['`1, 3, 2`', '`2`', '`5`', '`9 + 2 - 5 = 6`'],
      ['**Best window**', 'all seen', 'all seen', '**9**, from 5, 1, 3'],
    ],
    outro: 'Three slides, two updates each, and every window was seen. The longer variants work the same way, but the summary is a letter count rather than a sum.',
  },
  watch: {
    title: 'Now watch the window move',
    notice: 'The blue bracket is the window, with `l` under its left end and `r` under its right end. The orange cell is the item entering or leaving, and the grey cells are left behind. While the scan runs, the best so far is in the BEST tile. When the scan ends, the best window is filled in solid blue (the legend calls it "Best window"). In the two string techniques, the table shows the live letter counts.',
  },
}
