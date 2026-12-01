import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Fill a row of small answers, one item at a time',
    intro: "Many problems ask you to pick items so that they hit a total: can these numbers split evenly, what is the fewest coins for a price, how many ways can coins make a price. Trying every choice explodes, because every item adds a choice (take it or not, or how many copies), so the possibilities multiply. The trick is a **table** with one cell per total, from 0 up to the goal. Each cell stores the answer for that smaller total. You go through the items one by one and improve the cells, so the last cell holds the answer.",
  },
  analogy: {
    title: 'Think of a shop with a price list',
    body: [
      'You want to pay exactly 6 euros using coins, and you keep a notebook with one line for every price from 0 to 6. Each line says the fewest coins you know for that price. Line 0 says "0 coins". The other lines say "not possible yet".',
      'Now you pick up one coin type at a time (in the splitting technique each number is a single bill you may spend once). For each price you ask: "if I add this coin to the best way I know for the price that is one coin cheaper, is that better than my current note?" If so, you rewrite the line. Notebook lines are the cells, coin types are the items, and "price minus this coin" is the cell you read from.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Make the table `dp` with one cell for each total from 0 to the goal. Set `dp[0]` to the answer for nothing chosen (0 coins, one way, or reachable) and leave the other cells at "nothing yet". For splitting into two equal halves, the goal is half the total, and an odd total stops right away.',
      'Take the next item. In the code it is `x` for the numbers of the subset-sum technique and `c` for the coins of the coin techniques. This is the outer loop.',
      'Sweep `t`, the total being filled in, over the totals this item could help with. For each `t`, combine the old `dp[t]` with `dp[t - x]` (or `dp[t - c]`, the cell one item cheaper). For yes or no, reachable if either is. For fewest coins, the smaller count (using the coin adds 1). For ways, the sum.',
      'The sweep direction matters. Going from high `t` down to low means `dp[t - x]` has not used this item yet, so each item is used once. Going from low up lets it be used again.',
      'When every item is done, read the cell for the goal total (or -1 when it is still "nothing yet").',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'You pick items to reach an exact total, and the question is yes or no (can we reach it), the fewest items, or how many ways. Phrases like "split into two equal halves", "fewest coins" or "number of combinations" are the signal.',
  },
  limits: {
    title: 'It only works if',
    body: 'Item sizes and the goal T are positive whole numbers, small enough for a cell per value. Cost is O(n·T) time, O(T) space: at most 18 steps for 3 coins and T = 6 (the technique does 13). It is pseudo-polynomial: T is a value, not a length, so a goal in the billions needs billions of cells. To count combinations (LC 518) keep items outer; amount outer counts ordered sequences (LC 377).',
  },
  extra: {
    title: 'Three techniques, one shape',
    body: [
      'The lesson shows three versions. Subset sum (0/1) sweeps down and stores yes or no. Fewest coins sweeps up and stores the smaller count. Counting ways sweeps up and adds. The skeleton is identical: loop over items, sweep the totals, combine two cells. Only the direction and the combining rule change.',
      'Subset sum is a boolean knapsack: the classic 0/1 knapsack gives each item a weight and a value and keeps the largest value, with `dp[j] = max(dp[j], dp[j - w] + v)` swept downward. That version is not drawn here.',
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
    notice: 'The top strip shows the items, and the highlighted one is being processed. In the table, one cell is being computed and another is the cell it reads from, `dp[t - c]`. The two rows below show the two options for that cell, keeping the old value or using the item, and the options that fed the new value are highlighted (both when the cell ors or adds them, none when the item cannot be used). Notice the first technique sweeps down and the other two up.',
  },
}
