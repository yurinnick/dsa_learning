import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Fill a row of small answers, one item at a time',
    intro: "Many problems ask you to pick items so that they hit a total: can these numbers split evenly, what is the fewest coins for a price, how many ways can coins make a price. Trying every choice explodes, because each item doubles the possibilities. The trick is a **table** with one cell per total, from 0 up to the goal. Each cell stores the answer for that smaller total. You go through the items one by one and improve the cells, so the last cell holds the answer.",
  },
  analogy: {
    title: 'Think of a shop with a price list',
    body: [
      'You want to pay exactly 6 euros using coins, and you keep a notebook with one line for every price from 0 to 6. Each line says the fewest coins you know for that price. Line 0 says "0 coins". The other lines say "not possible yet".',
      'Now you pick up one coin type at a time. For each price you ask: "if I add this coin to the best way I know for the price that is one coin cheaper, is that better than my current note?" If so, you rewrite the line. Notebook lines are the cells, coin types are the items, and "price minus this coin" is the cell you read from.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Make the table `dp` with one cell for each total from 0 to the goal. Set `dp[0]` to the answer for nothing chosen (0 coins, one way, or reachable) and leave the other cells at "nothing yet".',
      'Take the next item. In the code it is `x` for the numbers of the subset-sum tab and `c` for the coins of the coin tabs. This is the outer loop.',
      'Sweep `t`, the total being filled in, over the totals this item could help with. For each `t`, combine the old `dp[t]` with `dp[t - x]` (or `dp[t - c]`, the cell one item cheaper). For yes or no, reachable if either is. For fewest coins, the smaller count (using the coin adds 1). For ways, the sum.',
      'The sweep direction matters. Going from high `t` down to low means `dp[t - x]` has not used this item yet, so each item is used once. Going from low up lets it be used again.',
      'When every item is done, read the cell for the goal total.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'You pick items to reach an exact total or stay under a limit, and the question is yes or no (can we reach it), smallest or largest count, or how many ways. Phrases like "split into two equal halves", "fewest coins" or "number of combinations" are the signal.',
  },
  limits: {
    title: 'It only works if',
    body: 'The total is a whole number small enough to have a cell for each value. The work is the number of items times the goal: 3 coins and a goal of 6 is about 18 small steps, but a goal in the billions will not fit. Also decide whether an item may be reused, because that sets the sweep direction. When counting ways, the loop over items must stay outside, so that 1 + 3 and 3 + 1 count once.',
  },
  extra: {
    title: 'Three tabs, one shape',
    body: [
      'The lesson shows three versions. Subset sum (0/1) sweeps down and stores yes or no. Fewest coins sweeps up and stores the smaller count. Counting ways sweeps up and adds. The skeleton is identical: loop over items, sweep the totals, combine two cells. Only the direction and the combining rule change.',
    ],
  },
  example: {
    title: 'Fewest coins for 6 with coins 1, 3 and 4',
    intro: 'The goal is 6. The table has cells 0 to 6, written below as one row of seven numbers, and `∞` means not reachable yet. We process coin 1, then 3, then 4, sweeping upward each time.',
    columns: ['AFTER', 'CELLS THAT IMPROVED', 'dp[0] TO dp[6]'],
    rows: [
      ['Start', 'none', '`0 ∞ ∞ ∞ ∞ ∞ ∞`'],
      ['Coin 1', 'cells 1 to 6', '`0 1 2 3 4 5 6`'],
      ['Coin 3', 'cells 3 to 6', '`0 1 2 1 2 3 2`'],
      ['Coin 4', 'cells 4 and 5', '`0 1 2 1 1 2 2`, **answer dp[6] = 2**'],
    ],
    outro: 'The answer is 2 coins, namely 3 + 3. Taking the biggest coin first (4 + 1 + 1) would cost 3, so the table finds what a quick guess misses.',
  },
  watch: {
    title: 'Now step through it yourself',
    notice: 'The top strip shows the items, and the highlighted one is being processed. In the table, one cell is marked as the current one being computed and another as the cell it reads from, `dp[t - c]`. The two rows below show the two options for that cell, keeping the old value or using the item, and the winner is highlighted. Try the three tabs and compare how the sweep direction changes which cells get filled.',
  },
}
