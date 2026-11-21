import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Name each small situation, solve it once, reuse it',
    intro: "Some problems have too many possible orders to try them all: ten balloons can be burst in over three million orders. The way out is **dynamic programming**: describe the problem by a small \"situation\", write down the best answer for each situation the first time you work it out, and build bigger situations from smaller ones already written down. This lesson shows three ways to describe a situation: a stretch of a row (**interval DP**), the set of places already visited, stored as a row of on/off switches called a **bitmask** (**bitmask DP**), and one node of a tree (**tree DP**).",
  },
  analogy: {
    title: 'Think of a notebook with one page per situation',
    body: [
      'You plan a trip and keep a notebook. Each page is headed by a situation, for example "I have seen these three towns and I am standing in this one", and holds one number: the cheapest way to get there. You fill the notebook from the smallest situations to the biggest, and every page is written once.',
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
      'Read the answer from the cell that covers the whole problem, such as `dp[0][n - 1]`.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement asks for a best value or a count, and a brute force would try every order or every subset. Signals: "burst or merge a row, cost depends on the neighbours" (interval), "visit every item once, with about 20 items or fewer" (bitmask), "choose nodes in a tree with a rule about parent and child" (tree).',
  },
  limits: {
    title: 'It only works if',
    body: 'A situation must hold everything the future needs, so two ways of reaching it are interchangeable. Each bigger situation must be built from smaller ones that do not disturb each other. Bitmask DP also stores 2 to the power n masks, so it stops being practical past roughly 20 items.',
  },
  extra: {
    title: 'What it costs, in numbers',
    body: [
      'Interval DP with n balloons fills about n x n cells and tries up to n choices in each: roughly n cubed steps, so 1,000 steps for 10 balloons instead of millions of orders. Bitmask DP for 4 cities has 8 masks that matter, and 15 cities have 16,384 (2 to the power 14, since every route starts at city 0). Tree DP solves each node once, so 7 houses mean 7 solved nodes.',
    ],
  },
  example: {
    title: 'Burst balloons [3, 1, 5] by hand',
    intro: 'Pad the row with a 1 on each side, so every balloon has two neighbours: `v = [1, 3, 1, 5, 1]`. A cell `(l, r)` holds the best coins for the balloons strictly between positions `l` and `r`. Bursting balloon `k` last earns `v[l] x v[k] x v[r]` plus the two sides.',
    columns: ['INTERVAL (l, r)', 'BEST LAST BALLOON k', 'COINS'],
    rows: [
      ['(0, 2), balloon 3 alone', '`3`: 1 x 3 x 1', '`3`'],
      ['(1, 3), balloon 1 alone', '`1`: 3 x 1 x 5', '`15`'],
      ['(2, 4), balloon 5 alone', '`5`: 1 x 5 x 1', '`5`'],
      ['(0, 3), balloons 3 and 1', '`3`: 1 x 3 x 5 + 15 from cell (1, 3)', '`30`'],
      ['(1, 4), balloons 1 and 5', '`5`: 3 x 5 x 1 + 15 from cell (1, 3)', '`30`'],
      ['(0, 4), the whole row', '`5`: 1 x 5 x 1 + 30 from cell (0, 3)', '**`35`**'],
    ],
    outro: 'Bursting 5 last beats bursting 3 last (33) or 1 last (9). Cells such as (1, 3) and (0, 3) were written once and then read, not recomputed.',
  },
  watch: {
    title: 'Now step through the three tabs',
    notice: 'Use the tabs to switch between the three problems. Check the legend for colours. In Burst Balloons, "Cell being computed" is the interval in progress, "Sub-intervals it uses" are the two smaller cells it reads, and `k last` marks the balloon being tried. In the salesman table, rows are visited sets and columns are the last city. In the tree, every house shows a (rob, skip) pair, which stays `(?, ?)` until it is solved.',
  },
}
