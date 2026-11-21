import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Keep a pile of items that are still waiting for an answer',
    intro: "Many problems ask, for every item in a list, \"what is the next item that is bigger (or smaller) than this one?\" Checking forward from each item again and again is slow. Instead, walk through the list once and keep a **stack**: a pile where you only add to the top and only remove from the top. Items on the pile are the ones still waiting for their answer. When a new item arrives, it answers every waiting item it is bigger than, and those leave the pile.",
  },
  analogy: {
    title: 'Think of a bench of people waiting for a warmer day',
    body: [
      'Picture each day as a person who walks in and sits at the end of a long bench. Every person asks one question: \"how many days until a warmer one?\" The end of the bench is the top of the stack, and the people sitting on it are the days still waiting.',
      "A new day walks in. If it is warmer than the person at the end of the bench, that person has their answer: they stand up, note how many days ago they sat down, and leave. The newcomer checks the next person, and keeps going until they reach someone who is not colder. Then the newcomer sits down too. Sitting down is a push, standing up is a pop, and the number noted is the answer for that day.",
    ],
  },
  how: {
    title: 'How it works',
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
    body: 'Decide what a tie means. Here only a strictly warmer day counts, so an equal temperature stays on the stack and keeps waiting. Also store positions, not temperatures, so you can compute distances. Items still on the stack at the end have no answer, so decide what that means (here, zero).',
  },
  extra: {
    title: 'Why one pass is enough',
    body: [
      'The loop inside a loop looks slow, but each day is pushed once and popped at most once. With 1,000 days that is at most 2,000 stack moves in total, instead of up to half a million comparisons from rescanning to the right of every day. The sliding window tab uses the same pile as a deque, a stack you can also remove from the front, to drop days that have slid out of the window.',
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
    notice: 'On the Daily Temperatures tab, watch the Stack lane under the bars: its entries are day numbers, with the newest at the end. The bar marked as reading or popping is the day under comparison, and each pop fills one cell of the `res: days to wait` row. Compare PUSHES + POPS with RESCANNING WOULD TAKE in the stats. On the Valid Parentheses and Sliding Window Max tabs the same pile holds open brackets or window candidates (a Deque, with the max at the front).',
  },
}
