import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Turn one big move into small, safe steps',
    intro: "A matrix is a grid of numbers, written as rows and columns. Problems like rotating it, reading it in a spiral or zeroing whole rows look like they need a lot of bookkeeping or a second copy of the grid. They don't. Each one has a small trick: rotate with two mirror flips, walk the spiral by shrinking four **bounds** (the edges of the part you have not read yet), and store notes inside the grid's own first row and column.",
  },
  analogy: {
    title: 'Think of a photo in your hands',
    body: [
      'Hold a printed photo. Reflect it in a mirror laid along the diagonal, then reflect every row left to right. The two reflections make a quarter turn clockwise, and you never needed a second photo to do it.',
      'The photo is the matrix and each pixel is a cell. The diagonal flip is the first loop (the transpose) and the row mirroring is the second loop. For the spiral, picture peeling an onion: you read the outer layer, then the four edges of the layer shrink inward. For set zeroes, think of sticky notes along the top edge and left edge that say which rows and columns to blank.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Rotate: for every `i`, swap `m[i][j]` with `m[j][i]` for the cells to its right (`j > i`). This reflects the grid across its main diagonal. It is called the **transpose**.',
      'Then reverse every row by swapping `row[l]` with `row[n - 1 - l]`, working inward. Together the two flips make a clockwise quarter turn.',
      'Spiral: keep four bounds `top`, `bot`, `left`, `right`. Read the top row, then the right column, then the bottom row, then the left column, moving one bound inward after each.',
      'Stop when a bound crosses its partner. Only read the bottom row if `top <= bot`, and the left column if `left <= right`.',
      'Set zeroes: first remember in `row0` and `col0` whether the first row and the first column already held a zero. Then scan every other cell. When one is zero, write a zero at the start of its row and at the top of its column. These zeros are **markers**, notes that say "zero this row" or "zero this column".',
      'Last, zero every cell whose row start or column top holds a marker. Only then zero the first row and first column themselves, if `row0` and `col0` say so.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement says "in place" (change the grid itself, no second copy) or "without extra space" on a grid. It asks you to rotate or flip an image, to read cells in a spiral or layer by layer, or to change whole rows and columns based on a few special cells.',
  },
  limits: {
    title: 'Watch out for',
    body: 'The transpose must only cover cells with `j > i`, or every pair swaps twice and the grid is unchanged. Rotate here needs a square grid (n x n): a non-square grid changes shape when it turns. Spiral loops need both guards: `top <= bot` stops a single row being read twice, and `left <= right` does the same for a single column. In set zeroes, save `row0` and `col0` before writing markers.',
  },
  extra: {
    title: 'What it costs',
    body: [
      'Every cell is touched a few times, so the work grows with the number of cells: O(m * n) for an m x n grid, which is O(n^2) for the n x n rotate. A 4 x 4 rotate does 6 swaps for the transpose and 8 for the row reversals, 14 in all. The extra memory stays constant: one temporary value for a swap, four bounds, or two flags. The zeroes variant avoids copying the grid by using the first row and column for its markers.',
    ],
  },
  example: {
    title: 'Rotate a 3 x 3 grid clockwise',
    intro: 'The grid holds 1 to 9 in reading order: `[[1, 2, 3], [4, 5, 6], [7, 8, 9]]`. Watch where the top row `1, 2, 3` ends up.',
    columns: ['STAGE', 'SWAPS SO FAR', 'GRID'],
    rows: [
      ['Start', '0', '`[[1, 2, 3], [4, 5, 6], [7, 8, 9]]`'],
      ['After the transpose (3 swaps)', '3', '`[[1, 4, 7], [2, 5, 8], [3, 6, 9]]`'],
      ['After reversing each row (3 swaps)', '6', '**`[[7, 4, 1], [8, 5, 2], [9, 6, 3]]`**'],
    ],
    outro: 'The old top row 1, 2, 3 is now the right column, read downward. Six swaps in total, no second grid.',
  },
  watch: {
    title: 'Now step through the three problems',
    notice: 'In the picture, the orange cells are the ones in play right now: the legend calls them Swapping now, Reading now or Checking. Cells in the Already swapped, Already read or Zeroed colour are finished. The outline marks the Row being reversed or the Unread bounds, and in set zeroes the Marker or original zero cells show the notes. Use the tabs to switch between rotate, spiral and set zeroes.',
  },
}
