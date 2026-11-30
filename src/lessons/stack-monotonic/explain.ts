import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Keep a pile of items that are still waiting for an answer',
    intro: "Many problems ask, for every item in a list, \"what is the next item that is bigger (or smaller) than this one?\" Checking forward from each item again and again is slow. Instead, walk through the list once and keep a **stack**: last in, first out, so you add and remove only at the top (a queue is the opposite: first in, first out), each in constant time. Items on the stack are still waiting for their answer. In Daily Temperatures, a new item answers every waiting item it is bigger than, and those leave. The other tabs bend the rules.",
  },
  analogy: {
    title: 'Daily Temperatures: a bench of people waiting for a warmer day',
    body: [
      'Picture each day as a person who walks in and sits at the end of a long bench. Every person asks one question: \"how many days until a warmer one?\" The end of the bench is the top of the stack, and the people sitting on it are the days still waiting.',
      "A new day walks in. If it is warmer than the person at the end of the bench, that person has their answer: they stand up, note how many days ago they sat down, and leave. The newcomer checks the next person, and keeps going until they reach someone who is not colder. Then the newcomer sits down too. Sitting down is a push, standing up is a pop, and the number noted is the answer for that day.",
    ],
  },
  how: {
    title: 'How it works (Daily Temperatures)',
    steps: [
      'Start with an empty stack `st` and a result list `res` full of zeros. A zero means \"no warmer day found yet\".',
      'Read the next day `i` with temperature `x`. Look only at the top of the stack, which is the most recent day still waiting.',
      'While the top day is colder than `x`, pop it (call that day `j`) and set `res[j]` to the number of days between them, `i - j`. Then look at the new top.',
      'Stop popping when the stack is empty or the top is not colder than `x`. Push day `i` onto the stack, because it now waits for something warmer.',
      'After the last day, whatever is left on the stack never met a warmer day, so those entries keep their zero.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks for the next greater or next smaller item for each position, or the nearest one to the left. Other signs are matching brackets where the newest opener must close first, and the largest value in every sliding window of `k` days.',
  },
  limits: {
    title: 'Watch out for',
    body: 'Decide what a tie means. In Daily Temperatures only a strictly warmer day pops, so an equal one keeps waiting; in the window deque an equal newer value also pops (`<=`). Store positions when you need a distance or an expiry; brackets need only the character. Leftovers at the end have no answer (here, zero).',
  },
  extra: {
    title: 'Why one pass is enough',
    body: [
      'A stack is **monotonic** when its values only go one way from bottom to top; here they never rise toward the top. The loop inside a loop looks slow, but each day is pushed once and popped at most once: at most 2,000 stack moves for 1,000 days, against up to half a million comparisons when rescanning right of every day.',
      'That is what **amortized** O(n) means: a single pop can remove many entries, but the total over the whole run is at most 2n. Short inputs hide the gap, since the two counts can be close.',
      'The Sliding Window Max tab uses a **deque** (double-ended queue: add and remove at both ends in constant time): it drops dominated values from the back and expired indices from the front. Valid Parentheses is the plain stack: push openers, and a closer must equal the top.',
    ],
  },
  example: {
    title: 'Daily temperatures, worked by hand',
    intro: 'The temperatures are `[73, 71, 69, 72, 76]`, days 0 to 4. The stack holds day numbers, and `res` is the wait in days for each day, 0 until found.',
    columns: ['READ DAY', 'POPS (WAIT SET)', 'STACK AFTER', 'RES SO FAR'],
    rows: [
      ['Day 0: `73`', 'nothing, stack was empty', '`[0]`', '`[0, 0, 0, 0, 0]`'],
      ['Day 1: `71`', 'nothing, 73 is not colder', '`[0, 1]`', '`[0, 0, 0, 0, 0]`'],
      ['Day 2: `69`', 'nothing, 71 is not colder', '`[0, 1, 2]`', '`[0, 0, 0, 0, 0]`'],
      ['Day 3: `72`', 'day 2 waits 1, day 1 waits 2', '`[0, 3]`', '`[0, 2, 1, 0, 0]`'],
      ['Day 4: `76`', 'day 3 waits 1, day 0 waits 4', '`[4]`', '**`[4, 2, 1, 1, 0]`**'],
    ],
    outro: 'Day 4 is left on the stack alone, so its answer stays 0. Every other day was popped exactly once, and a day that was already answered never had to be looked at again.',
  },
  watch: {
    title: 'Now step through a longer one',
    notice: 'On the Daily Temperatures tab, watch the Stack lane under the bars (day numbers, newest at the end). The bar marked as reading or popping is the day under comparison, and each pop fills one cell of the `res: days to wait` row. In the stats, PUSHES + POPS never passes 2n, while the rescan worst case grows with n squared, so the gap shows on long inputs only. On the other tabs the pile holds open brackets or window candidates (a Deque, max at the front).',
  },
}
