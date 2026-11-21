import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Answer every smaller question first, in a table',
    intro: "Some problems give you two things to compare, such as two words (find what they share, or how to turn one into the other), or a grid with a start and an end (find the cheapest route). Trying every possible way is far too slow. The key insight is that the big question is built from smaller copies of itself: the same question asked about just the first few letters of each word (a **prefix**), or about a smaller part of the grid. Dynamic programming (**DP**) means you answer each small question once, write it in a table cell, and let later cells read the earlier ones.",
  },
  analogy: {
    title: 'Think of comparing two playlists',
    body: [
      "You and a friend each have a playlist, and you want the longest list of songs you both have, in the same order (gaps allowed). Instead of guessing, you grab a grid of paper. Each row stands for the first i songs of your playlist. Each column stands for the first j songs of your friend's. Each square holds one number: the best answer for just those two openings.",
      'To fill a square, look at the last song of each opening. If they are the same song, take the square diagonally up-left and add one. If not, copy the better of the square above (drop your last song) and the square to the left (drop your friend\'s). The square in the bottom-right corner is the answer for the full playlists.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Make a table with one extra row and column. Row 0 and column 0 mean "nothing used yet" (the empty prefix), so they hold the starting values: zeros for the longest common subsequence (the longest list of letters both words contain in the same order), and `i` and `j` for edit distance (the fewest single-letter changes that turn one word into the other).',
      'Go through the cells row by row with `i` and `j`. Every cell you need (above, left, diagonal) is already filled.',
      'Compare the letters `a[i-1]` and `b[j-1]`. On a match, build on the diagonal cell. On a mismatch, combine the neighbours: `max` for longest common subsequence, `1 + min` for edit distance.',
      'Write the value into `dp[i][j]`. In the grid-path tab there are no letters to compare: the cell is its own cost plus the cheaper of the cell above and the cell to the left.',
      'When the loop ends, read the answer from the last cell. To get the actual answer (the letters, or the route) and not just its size, walk back from that cell to the neighbour each value came from.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The input is two sequences you must align or compare (longest common subsequence, edit distance), or a grid where you move only right and down and want a cheapest, longest or counted route. A sign: the problem asks for one best number, and a prefix of each input is a smaller version of it.',
  },
  limits: {
    title: 'It only works if',
    body: 'A cell can be computed from cells that are already filled, so the order of the loops matters. The table also costs memory: two words of length 1,000 need a million cells. And the rule for combining neighbours must fit the problem: on a mismatch, copying the diagonal cell would give a wrong longest common subsequence.',
  },
  extra: {
    title: 'What it costs, in plain terms',
    body: [
      'Each cell is computed once, with a few lookups. A table of m rows and n columns therefore takes about m times n steps (written O(mn)). Two words of 5 and 4 letters need 20 cells. The plain try-everything recursion for edit distance branches three ways at every letter, which grows far faster.',
    ],
  },
  example: {
    title: 'Longest common subsequence of ABC and AC',
    intro: 'Let `a` = "ABC" and `b` = "AC". Row 0 and column 0 are all 0. Here are the six cells in the order the loop fills them. A subsequence keeps the order but may skip letters.',
    columns: ['CELL', 'LETTERS COMPARED', 'RULE', 'VALUE'],
    rows: [
      ['`dp[1][1]`', 'A and A: same', 'diagonal 0, plus 1', '`1`'],
      ['`dp[1][2]`', 'A and C: differ', 'max(above 0, left 1)', '`1`'],
      ['`dp[2][1]`', 'B and A: differ', 'max(above 1, left 0)', '`1`'],
      ['`dp[2][2]`', 'B and C: differ', 'max(above 1, left 1)', '`1`'],
      ['`dp[3][1]`', 'C and A: differ', 'max(above 1, left 0)', '`1`'],
      ['`dp[3][2]`', 'C and C: same', 'diagonal 1, plus 1', '**2**, the answer: "AC"'],
    ],
    outro: 'The answer is the bottom-right cell. Walking back (diagonal at the match, otherwise toward the larger neighbour) collects C then A, so reversed it spells "AC". Each cell was computed once.',
  },
  watch: {
    title: 'Now watch a bigger table fill',
    notice: 'The cell being computed is marked as the current one, and the cells it reads are marked as "computed from": one diagonal cell on a match, up and left on a mismatch (edit distance also reads the diagonal). Watch the CELLS FILLED counter climb row by row. After the answer, the cells on the walk back are marked "on the answer path". The other tabs show edit distance and a grid, where each cell holds the cheapest total so far.',
  },
}
