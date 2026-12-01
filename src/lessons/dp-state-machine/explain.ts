import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Keep one best answer for each situation you can be in',
    intro: "Trading a stock over many days has a huge number of plans: buy here, sell there, wait, repeat. Checking them all one by one takes far too long, because every extra day multiplies the number of plans. The trick is to notice that tomorrow only cares about the situation you are in today, such as \"I own a share\", not how you got there. Call each such situation a **state**. For every state we keep just one number, the best profit so far, and update all of them once per day. The first technique adds a **cooldown**: after you sell, you must wait one day before you may buy again. The second technique allows two transactions.",
  },
  analogy: {
    title: 'Think of a board game with a few squares',
    body: [
      "Picture a board with three squares: HOLDING a share, JUST SOLD, and FREE with no share. After a sale you must land on JUST SOLD for one day before you are FREE to buy again. Each day you move your token along one of the arrows the rules allow, and every move adds or subtracts the day's price. Many players can stand on the same square, but you only ever remember the richest one there.",
      "Here the squares are the states `hold`, `sold` and `rest`, the arrows are the legal moves between them, and the money in your pocket is the value stored in each state. Because the rules are only about the square you stand on, forgetting the poorer players never costs you the win.",
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Name the states and say what each one means. For the cooldown rule: `hold` ends the day owning a share, `sold` sold a share today, `rest` owns nothing and did not sell today, so you may buy tomorrow.',
      'Set the starting values before day 1: `hold = -inf` (minus infinity, a value worse than any real profit, because you cannot own a share yet), `sold = 0` and `rest = 0`.',
      'For each day, call the price of that day `p` and compute every new value from yesterday\'s values: `new_hold = max(hold, rest - p)`, `new_sold = hold + p`, `new_rest = max(rest, sold)`. Each `max` keeps the better of "stay" or "move in".',
      'Replace the old values with the new ones all at once, so today\'s sale cannot pay for today\'s purchase.',
      'After the last day, return the best of the states where you hold nothing: `max(sold, rest)`.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'You make a choice every day or step, and what you may do next depends on a small status such as "holding a share", "on cooldown" or "transactions used so far". Phrases like "with a cooldown", "at most k transactions" or "with a fee" are strong signals.',
  },
  limits: {
    title: 'It only works if',
    body: 'The state really captures everything that matters for the future, and there are only a few of them. If the rules also depend on something you did not put in a state, the stored numbers would mix plans that are not equal, and the answer would be wrong.',
  },
  extra: {
    title: 'The same idea with two transactions',
    body: [
      'At most two buy-sell pairs, four states: `buy1` best cash while holding the first share, `sell1` best cash after at most one sale, `buy2` and `sell2` the same for the second. Buy states start at `-inf` (no share yet), sell states at 0 (no trade is allowed). Starting buys at 0 is wrong: `[9, 1]` would return 9, not 0.',
      'Each day update in the order buy1, sell1, buy2, sell2, in place; a state may read the value just updated, since buying and selling on one day earns 0. The answer is `sell2`. 8 days need only 32 updates, not every pair of pairs. Full step-by-step for this technique is still to come.',
    ],
  },
  example: {
    title: 'Cooldown on prices 1, 2, 3, 0, 2',
    intro: 'Before day 1 the values are `hold = -inf`, `sold = 0`, `rest = 0`. Each row below is computed only from the row above it. A cell showing -inf (minus infinity) means that state is impossible so far.',
    columns: ['DAY AND PRICE', 'HOLD', 'SOLD', 'REST'],
    rows: [
      ['Day 1, price 1', '-1', '-inf', '0'],
      ['Day 2, price 2', '-1', '1', '0'],
      ['Day 3, price 3', '-1', '2', '1'],
      ['Day 4, price 0', '1', '-1', '2'],
      ['Day 5, price 2', '1', '3', '2'],
      ['Answer: max(sold, rest)', '-', '**3**', '2'],
    ],
    outro: 'The answer is 3, and it comes from the last row: buy on day 1 at 1, sell on day 2 at 2 (profit 1), do nothing on day 3 (the cooldown), buy on day 4 at 0, sell on day 5 at 2 (profit 2). The table found this plan without ever listing plans.',
  },
  watch: {
    title: 'Now step through it yourself',
    notice: 'The table has a `start` row, then one row per day (like `d1: 1`, day and price), and one column per state. The orange cell is the value being computed now, and the light blue cells are the values it is built from, mostly from the row above. The list of arrows under the table (each is one way a day can continue) lights up the move being used, and on the last step the answer cell is marked. The second one has columns `buy1`, `sell1`, `buy2`, `sell2`.',
  },
}
