import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Name each small situation, solve it once, reuse it',
    intro: "Some problems have too many possible orders to try them all: ten balloons can be burst in over three million orders. The way out is **dynamic programming**: describe the problem by a small \"situation\", write down the best answer for each situation the first time you work it out, and build bigger situations from smaller ones already written down. This lesson shows three ways to describe a situation: a stretch of a row (**interval DP**), the set of places already visited, stored as a row of on/off switches called a **bitmask** (**bitmask DP**), and one node of a tree (**tree DP**).",
  },
  analogy: {
    title: 'Think of a notebook with one page per situation',
    body: [
      'You plan a trip and keep a notebook. Each page is headed by a situation, for example "I have seen these three towns and I am standing in this one" (the bitmask case; for the other two the heading is a stretch of the row or one tree node), and holds one number: the best result for it. You fill the notebook from the smallest situations to the biggest, and every page is written once.',
      'To fill a page, you look at a few earlier pages and combine them. In code, the situation is the table index, the page is a table cell, and "look at earlier pages" is the **recurrence**, the rule that builds a cell from earlier cells. The last page is the answer. Without the notebook you would redo the same small trips again and again.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Decide what describes a situation. Burst Balloons uses a pair `l` and `r`, two positions that fence off a stretch of the row. The travelling salesman problem (cheapest round trip through every city once) uses a `mask`, one on/off switch per city for visited, plus the last city `i`. House Robber III uses one tree node.',
      'Decide what each cell stores: the best coins for the balloons between `l` and `r`, the cheapest cost of the visited set `mask` ending at `i`, or the best loot of a node\'s subtree.',
      'Fill the cells in an order where every cell you need is already filled: short intervals first, smaller masks first, children before their parent.',
      'To fill one cell, try every choice and keep the best. In Burst Balloons the choice is `k`, the balloon burst last in the interval.',
      'Read the answer from the cell that covers the whole problem: `dp[0][n - 1]`, or for the salesman `min(dp[full][i] + d[i][0])` (the trip back to A), or for the tree `max(dfs(root))`.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement asks for a best value or a count, and a brute force would try every order or every subset. Signals: "burst or merge a row, cost depends on the neighbours" (interval), "choose or assign items where the state is which items are used, with about 20 items or fewer" (bitmask), "choose nodes in a tree with a rule about parent and child" (tree).',
  },
  limits: {
    title: 'It only works if',
    body: 'A situation must hold everything the future needs, so two ways of reaching it are interchangeable. Each bigger situation must be built from smaller ones that do not disturb each other. Bitmask DP also stores 2 to the power n masks, so it stops being practical past roughly 20 items.',
  },
  extra: {
    title: 'What it costs, in numbers',
    body: [
      'Interval DP with n balloons fills about n x n / 2 cells and tries up to n choices in each: about n cubed / 6 tries, so 220 for 10 balloons instead of 3,628,800 orders. It stores n x n numbers.',
      'Bitmask TSP has 2 to the power n x n states and n choices per state: about 2^n x n^2 steps and 2^n x n memory. For 4 cities 8 masks matter, and 15 cities have 16,384 (2 to the power 14, since every route starts at city 0). Fine for 20 cities, hopeless for 40.',
      'Tree DP solves each node once, so 7 houses mean 7 solved nodes.',
    ],
  },
  example: {
    title: 'Burst balloons [3, 1, 5] by hand',
    intro: 'Pad the row with a 1 on each side, so every balloon has two neighbours: `v = [1, 3, 1, 5, 1]`. A cell `(l, r)` holds the best coins for the balloons strictly between positions `l` and `r`. Bursting balloon `k` last earns `v[l] x v[k] x v[r]` plus the two sides.',
    columns: ['INTERVAL (l, r)', 'BEST LAST BALLOON k (its value)', 'COINS'],
    rows: [
      ['(0, 2), balloon 3 alone', '`k = 1` (3): 1 x 3 x 1', '`3`'],
      ['(1, 3), balloon 1 alone', '`k = 2` (1): 3 x 1 x 5', '`15`'],
      ['(2, 4), balloon 5 alone', '`k = 3` (5): 1 x 5 x 1', '`5`'],
      ['(0, 3), balloons 3 and 1', '`k = 1` (3): 1 x 3 x 5 + 15 from cell (1, 3); `k = 2` gives only 8', '`30`'],
      ['(1, 4), balloons 1 and 5', '`k = 3` (5): 3 x 5 x 1 + 15 from cell (1, 3); `k = 2` gives only 8', '`30`'],
      ['(0, 4), the whole row', '`k = 3` (5): 1 x 5 x 1 + 30 from cell (0, 3)', '**`35`**'],
    ],
    outro: 'Bursting 5 last beats bursting 3 last (33) or 1 last (9). Cells such as (1, 3) and (0, 3) were written once and then read, not recomputed.',
  },
  watch: {
    title: 'Now step through the three techniques',
    notice: 'Run each technique and check the legend. In Burst Balloons, "Sub-intervals it uses" are the two smaller cells read, and `k last` is the balloon tried. The salesman table lists rows by visited set, only those containing A (bit 0 is A, the rightmost bit), and columns by last city. A tree house shows `(?, ?)` until solved, and `(rob, ?)` while half solved.',
  },
}
