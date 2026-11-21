import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Every position is already won or lost, so label it once',
    intro: "In a two-player game where both sides play perfectly, every position is either a win or a loss for the player whose turn it is. You can work out which by looking one move ahead: a position is a **win** (W) if some move leaves your opponent in a **loss** (L), and a loss if every move leaves them in a win. The same position often shows up again by a different route, so you write each answer down in a **memo** (a notebook of answers) and never solve it twice.",
  },
  analogy: {
    title: 'Think of a pile of coins and a rule',
    body: [
      'Two friends share a pile of coins. Each turn you must take 1, 2 or 3 coins, and whoever cannot take any loses. With an empty pile in front of you, you are stuck, so you have lost. With 1, 2 or 3 coins you simply take them all and leave your friend an empty pile, so you win.',
      'Now picture a notebook with one line per pile size. For each size you write "win" or "lose" for whoever is about to move. That notebook is the memo, the pile size is `n`, and asking "can I leave my friend a pile marked lose?" is exactly what the line `any(... not win(n - m) ...)` asks.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Ask `win(n)`: does the player to move with `n` stones win? It is a function that calls itself on smaller piles, which is called **recursion**.',
      'If `n` is already in `memo`, return the stored answer at once.',
      'Otherwise try each move `m` that is allowed (`m` cannot be bigger than `n`) and ask `win(n - m)` for what your opponent would face.',
      'If any move leaves the opponent in a loss, stop: `win(n)` is a win. If every move leaves them a win, or no move is allowed, it is a loss.',
      'Store the answer in `memo[n]` and return it.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'Two players alternate, both play their best, and the question is "does the first player win?" or "what is the best score they can force?". The phrases "optimal play", "take turns" and "the player who cannot move loses" are the usual signals.',
  },
  limits: {
    title: 'Watch out for',
    body: 'The memo key must hold everything that matters about the position, such as the piles left and whose turn it is. Leave something out and two different positions share one answer. Also, a W or L belongs to the player about to move, so flip it when you pass it up to the player before.',
  },
  extra: {
    title: 'When the score matters, track the lead',
    body: [
      'The second tab asks a different question: take the leftmost or rightmost pile each turn, and say if player 1 can finish with at least as many stones. Instead of W or L, each cell `dp[l][r]` (a table entry for piles `l` to `r`) stores the best lead the player to move can get over their opponent on piles `l` to `r`.',
      'Taking the left pile gives `a[l]` stones, but then your opponent leads by `dp[l+1][r]` on what remains, so you subtract it. Taking the larger of the left and right choices (`max`) covers both players. With 20 piles, plain recursion could explore about a million (2 to the power 20) positions; the table has only about 200 cells (n squared, halved).',
    ],
  },
  example: {
    title: 'Who wins with 5 stones, taking 1 to 3?',
    intro: 'Work from the smallest pile up, since each answer needs only smaller piles. For every `n`, list where each legal move sends the opponent and what they get there.',
    columns: ['STONES n', 'MOVES AND WHERE THEY LEAD', 'LABEL'],
    rows: [
      ['`0`', 'No move is possible', 'L, the mover is stuck'],
      ['`1`', 'Take 1, opponent faces 0 (L)', 'W'],
      ['`2`', 'Take 1, opponent faces 1 (W). Take 2, opponent faces 0 (L)', 'W'],
      ['`3`', 'Take 1 leaves 2 (W). Take 2 leaves 1 (W). Take 3 leaves 0 (L)', 'W'],
      ['`4`', 'Take 1 leaves 3 (W). Take 2 leaves 2 (W). Take 3 leaves 1 (W)', 'L'],
      ['`5`', 'Take 1 leaves 4 (L), so stop here', '**W, take 1**'],
    ],
    outro: 'Every move from 4 stones hands your opponent a win, so 4 is a loss, and 5 is a win because you can leave exactly 4. The visualizer asks for the same answers, but starts at 5 and works down to the smaller piles through recursion.',
  },
  watch: {
    title: 'Now watch the recursion fill the memo',
    notice: 'In the first tab, the tree shows each call to `win`. The current call is highlighted, the calls still waiting for an answer are marked as the path from the top, and solved calls get a `W` or `L` label. Under the tree, the memo row fills in left to right. In the second tab, a table of leads fills diagonal by diagonal, and the two cells it reads from are marked as you compute each new one.',
  },
}
