import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Solve small versions first, and reuse every answer',
    intro: "Some problems ask for the best choice along a line of things: which houses to rob, how few coins to use. Trying every combination explodes, because each new item doubles the choices. **Dynamic programming** avoids this. You keep a table `dp` where each cell holds the best answer for a smaller version of the problem, and you fill it from left to right. Each new cell is worked out from cells you already filled, so nothing is ever solved twice.",
  },
  analogy: {
    title: 'Think of a notebook of solved sums',
    body: [
      'Imagine a teacher who asks "what is the most loot from the first 1 house? The first 2? The first 3?" and you write each answer on a new line of a notebook. Line 3 is easy to write: you only glance at the lines above it instead of redoing the sums.',
      'The notebook is the `dp` table, each line is one cell `dp[i]`, and glancing at the lines above is the recurrence, the rule that builds a cell from earlier cells. The last line is the answer for most problems (for longest increasing subsequence you take the largest line). In coin change a line is an amount, and in LIS a line is the chain that ends at one element.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Decide what one cell means in words. In House Robber, `dp[i]` is the most loot from the first `i` houses.',
      'Fill the starting cell that needs no thinking. With no houses the loot is 0, so `dp[0] = 0`.',
      'Move `i` along the line. For each `i`, list the last choices you could make: `skip` the house (keep `dp[i - 1]`) or `take` it (its loot plus `dp[i - 2]`, because its neighbour is off limits).',
      'Write the better choice into `dp[i]`. Every cell to its left is already final, so it never changes again.',
      'When `i` reaches the end, read the answer from the table. For longest increasing subsequence the chain can end anywhere, so the answer is the largest cell. To see which houses were robbed, walk back from the end; the picture does this, the code only returns the value.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks for a maximum or a minimum along a sequence, and the answer for position `i` depends on earlier answers. Words like "no two adjacent", "fewest coins" or "longest" are strong hints. Counting "number of ways" uses the same table with `+` instead of `max`, but no technique here shows it.',
  },
  limits: {
    title: 'It only works if',
    body: 'The best answer for a version of the problem (a shorter prefix, a smaller amount) must be buildable from the best answers of smaller versions, and those smaller versions must repeat. Define the cell precisely and mark unreachable states as infinity, not 0. A greedy shortcut such as "always take the biggest coin" often fails, so the table tries every option.',
  },
  extra: {
    title: 'The cost is tiny next to trying everything',
    body: [
      'With 30 houses there are over a million sets of non-adjacent houses to check. The table needs only 30 cells, each filled with one comparison. Coin change costs one try per coin per amount, and longest increasing subsequence compares each element with every earlier one, about 28 pairs for 8 elements. The next techniques show these three problems.',
      'Time and space differ per technique. House robber is O(n) time. Coin change is O(amount x coins) time and O(amount) space. The LIS table here is O(n^2) time and O(n) space; a different table plus binary search brings it to O(n log n). When a cell reads only the last one or two cells (robber), two variables replace the table and space is O(1). LIS and coin change read many earlier cells, so they keep the table.',
    ],
  },
  example: {
    title: 'Rob the best houses in [2, 7, 9, 3, 1]',
    intro: 'Houses hold 2, 7, 9, 3 and 1. You may not rob two neighbours. Start from `dp[0] = 0` and fill one cell per house, comparing `skip` with `take`.',
    columns: ['HOUSE (LOOT)', 'SKIP', 'TAKE', 'dp[i]'],
    rows: [
      ['1 (loot 2)', '`0`', '2 (no earlier house) = `2`', '`2`'],
      ['2 (loot 7)', '`2`', '7 + dp[0] = `7`', '`7`'],
      ['3 (loot 9)', '`7`', '9 + dp[1] = `11`', '`11`'],
      ['4 (loot 3)', '`11`', '3 + dp[2] = `10`', '`11`'],
      ['5 (loot 1)', '`11`', '1 + dp[3] = `12`', '**12, the answer**'],
    ],
    outro: 'House 4 shows why skipping can win: robbing it gives 10, less than the 11 you already had. Walking back: if dp[i] equals dp[i-1] the house was skipped, otherwise it was robbed and you jump to i-2. That gives houses 1, 3 and 5.',
  },
  watch: {
    title: 'Now watch the table fill',
    notice: 'Two rows matter: the houses on top and the `dp` table below. The cell marked "Computing now" is the one being written, and "Computed from" marks the earlier cells it reads. At the end the answer cell and the robbed houses light up as "Answer". Scroll down to the coins technique to see coins, where unreachable amounts stay infinity (∞), and longest increasing subsequence, where "Ruled out" cells are earlier numbers that cannot come before the current one.',
  },
}
