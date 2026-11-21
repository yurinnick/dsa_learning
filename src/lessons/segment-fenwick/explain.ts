import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Keep subtotals so sums and changes both stay fast',
    intro: 'You have a row of numbers and two jobs: change one number, and add up any stretch of them, called a **range sum**. Re-adding the stretch each time is slow when the row is long. Storing every possible range sum makes a change slow instead. The fix is to store subtotals for a small, well-chosen family of ranges, so any stretch is built from a few of them and any change touches only a few.',
  },
  analogy: {
    title: 'Think of a shop ledger with subtotal slips',
    body: [
      'A shop writes one line per day of sales. To answer "how much did we sell from day 3 to day 7?" you could add up five lines, and next year that is hundreds. So the clerk also keeps slips: one for each half of the year, one for each quarter, one for each month, and so on down to single days.',
      'The mapping is direct. A day is an array cell, a slip is a **node** (one box in the tree picture), and the big slips sit above the small ones they are made from. To answer a question, you pick up whole slips that fit inside the stretch and ignore slips that do not touch it. If a day is corrected, only the slips covering that day need rewriting, one per size.',
    ],
  },
  how: {
    title: 'How the segment tree works',
    steps: [
      'Build it: every leaf (a node with no children) copies one array value. Every other node stores the sum of its two children, so the root holds the sum of everything.',
      'Update: walk down from the root, using `mid` (the middle position of the range of that node) to choose the left or right half that holds the position `i`. Change the leaf there.',
      'On the way back up, recompute each parent as left child plus right child. Only the nodes on this one path can be wrong, so only they are redone.',
      'Query `l` to `r`: if a node lies completely outside the stretch, return 0 and do not look inside it.',
      'If a node lies completely inside the stretch, return its stored sum without looking inside it.',
      'Otherwise it overlaps only partly, so ask both children and add their answers.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement mixes changes and range questions on one array, such as "update a value" together with "sum of items l to r". If there are no changes, a simple running-total array is enough. Range minimum or maximum questions fit too, since a node can store those instead.',
  },
  limits: {
    title: 'It needs and costs',
    body: 'It needs a way to merge the answers of two neighbouring ranges into one, and sums merge by simple addition (so do minimum and maximum). The tree takes extra memory, up to about 4 times the array length in the simple recursive form. Each change or query visits only about one node per level of the tree, and the tree has roughly log2 of the array length levels (about 20 for a million cells), not one visit per cell.',
  },
  extra: {
    title: 'The Fenwick tree is the same trade, smaller',
    body: [
      'The second tab keeps no nodes at all, only one flat table. Cell `i` stores the sum of a block of positions that ends at `i`. The block length is the value of the lowest 1 bit in `i` written in binary: cell 6 (110) covers 2 positions, cell 4 (100) covers 4, cell 5 (101) covers 1.',
      'To get the **prefix sum** of positions 1 to 6 (everything from the start up to 6), read cell 6, which covers 5 to 6. Removing its lowest 1 bit gives 4, so read cell 4, which covers 1 to 4. Removing the lowest bit again gives 0, so stop. Two reads instead of six. A range sum from `l` to `r` is the prefix up to `r` minus the prefix up to `l - 1`.',
      'An update goes the other way: add the change to cell `i`, then add the lowest 1 bit to `i` to reach the next block that contains the position, until `i` passes `n`. For 8 items no walk touches more than 4 cells. Positions start at 1 here, and the update adds a change amount rather than setting a new value.',
    ],
  },
  example: {
    title: 'Sum three cells of four, by hand',
    intro: 'The array is `[3, 1, 4, 1]`, positions 0 to 3. The tree has a root `[0,3]` holding 9, children `[0,1]` holding 4 and `[2,3]` holding 5, and four leaves. We ask for the sum of positions 0 to 2. Each row is one node the query visits, in order.',
    columns: ['NODE VISITED', 'HOW IT FITS 0 TO 2', 'WHAT WE DO', 'RUNNING SUM'],
    rows: [
      ['`[0,3]`, stores 9', 'Partly inside', 'Split into both halves', '0'],
      ['`[0,1]`, stores 4', 'Fully inside', 'Take its stored 4', '4'],
      ['`[2,3]`, stores 5', 'Partly inside', 'Split into both halves', '4'],
      ['`[2,2]`, stores 4', 'Fully inside', 'Take its stored 4', '8'],
      ['`[3,3]`, stores 1', 'Fully outside', 'Skip, adds 0', '8'],
      ['Done', '2 whole nodes used', 'Answer 3 + 1 + 4 = 8', '**8**'],
    ],
    outro: 'Two stored sums replaced three separate cells. The saving is small here, but for a million cells a query touches only a few dozen nodes, because the tree is about 20 levels tall.',
  },
  watch: {
    title: 'Watch the subtotals stay correct',
    notice: 'In the segment tab, each node shows its sum with its range under it. In the update phase, orange is the node being worked on and only the path from root to your leaf changes. In the query phase, solid blue nodes are counted, grey dashed nodes are skipped, and the running sum is in the stats. In the Fenwick tab, each table cell is tagged with the positions it sums, and orange is the cell just used.',
  },
}
