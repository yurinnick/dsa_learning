import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Make the best choice now and never look back',
    intro: "Some problems ask you to build an answer one choice at a time. A **greedy** algorithm picks, at every step, the option that looks best right now, and never reconsiders it. That sounds reckless, and for many problems it is. But for some, you can prove that the best-looking choice never hurts the final answer. The skill is spotting which rule to be greedy about, such as \"the interval (a start and an end time) that ends first\", and then keeping one small running number that summarises everything you have done so far.",
  },
  analogy: {
    title: 'Think of booking meetings in one room',
    body: [
      'You manage a single meeting room, and people have requested time slots that may clash. You want to fit in as many meetings as possible. The tempting rule is to take the shortest ones (for `[1,4]`, `[3,5]`, `[4,8]` it takes `[3,5]` and fits 1, not 2), or the earliest starting ones, but both can go wrong.',
      'A better rule: always accept the meeting that finishes first among those that still fit. It frees the room as early as possible, which leaves the most time for everyone else. The meeting request is an interval, the clock time when the last accepted meeting ends is `end`, and accepting a meeting means moving `end` forward. Two more problems in this lesson, Jump Game and Gas Station, use the same habit: one running number (`reach`, `tank`) replaces the whole history.',
    ],
  },
  how: {
    title: 'How it works (activity selection)',
    steps: [
      'Sort all intervals by their end time, so the one that finishes first comes first.',
      'Start with `end` set to minus infinity (so the first interval always fits, because nothing is accepted yet) and `keep` set to 0.',
      'Take the next interval, with start `s` and finish `e`.',
      'If `s >= end`, it begins after the last kept interval finished. Keep it: add 1 to `keep` and set `end = e`.',
      'Otherwise it overlaps the last kept interval. Skip it, and leave `end` alone.',
      'After the last interval, `keep` is the biggest possible set that never overlaps.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks for the most, the fewest, or "is it possible" (words that also signal DP, so use greedy only when a safe choice can be argued), and you can sort the items or sweep over them once. Phrases like "maximum number of non-overlapping", "minimum number to remove", "can you reach the end" and "which starting station works" are all signals.',
  },
  limits: {
    title: 'It only works if',
    body: 'The greedy choice must be safe (never worse than any other pick) and the rest must be the same problem, smaller. The sort rule matters: by start time, a long `[1,10]` would block `[2,3]` and `[4,5]`. Many problems look greedy but are not. Coin change with coins 1, 3 and 4 for amount 6 fails, because taking 4 first gives 3 coins while 3 and 3 needs only 2.',
  },
  extra: {
    title: 'It is fast because it never backtracks',
    body: [
      'With n items, sorting costs about n log n steps (for 1,000 intervals, roughly 10,000 steps), and the loop after it looks at each item once. Jump Game and Gas Station skip sorting and are a single pass: 1,000 stations need about 1,000 steps. Trying every combination instead would be 2 to the power n, which for 30 items is over a billion.',
    ],
  },
  example: {
    title: 'Keep the most meetings from five requests',
    intro: 'The intervals are `[1,4]`, `[2,3]`, `[3,6]`, `[5,7]`, `[6,8]`. Sorted by end time they read `[2,3]`, `[1,4]`, `[3,6]`, `[5,7]`, `[6,8]`. Start with `end = -inf`, which means minus infinity, so nothing blocks the first one.',
    columns: ['NEXT BY END', 'START VS END', 'DECISION', 'END AFTER'],
    rows: [
      ['`[2,3]`', '2 >= -inf', 'Keep', '3'],
      ['`[1,4]`', '1 < 3', 'Skip, overlaps', '3'],
      ['`[3,6]`', '3 >= 3', 'Keep', '6'],
      ['`[5,7]`', '5 < 6', 'Skip, overlaps', '6'],
      ['`[6,8]`', '6 >= 6', 'Keep', '8'],
      ['**Result**', 'keep = 3', 'Remove 2 of 5', '8'],
    ],
    outro: 'Notice that `[3,6]` is kept even though it starts exactly when `[2,3]` ends. Touching at a single point is not an overlap here, which is why the test is `>=`. Also notice that `[1,4]` starts earliest but is skipped: finishing early matters more than starting early.',
  },
  watch: {
    title: 'Now step through the three problems',
    notice: 'In Activity selection, bars are labelled A, B, C and so on. The orange bar is being checked, kept bars turn dark and appear under Kept, removed bars are dimmed and struck through, and a vertical line labelled `end` marks the last kept finish. In Jump Game, a range labelled reachable shows how far you can get, and `i` is the orange cell. In Gas Station, the cells below show the running tank, and `start` moves on when it goes negative.',
  },
}
