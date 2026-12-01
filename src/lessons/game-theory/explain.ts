import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Every position is already won or lost, so label it once',
    intro: "In a finite game with no draws, where both players see everything and play perfectly, every position is a win or a loss for the player to move. Look one move ahead: a position is a **win** (W) if some move leaves your opponent in a **loss** (L), and a loss if every move leaves them in a win. The same position often shows up again, so write each answer in a **memo** (a notebook of answers) and never solve it twice.",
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
    body: 'Here the player who cannot move loses; games with repeating positions need extra care, and ties (technique 2) are scored by a lead, not W or L. The memo key must hold everything the answer depends on, such as the piles left. Stored from the view of the player to move (as here) the turn is not in the key; an absolute score needs it. Flip W or L when passing it up.',
  },
  extra: {
    title: 'When the score matters, track the lead',
    body: [
      'The second technique asks a different question: take the leftmost or rightmost pile each turn, and say if player 1 can finish with at least as many stones. Each cell `dp[l][r]` (a table entry for piles `l` to `r`) stores the best lead the player to move can get over their opponent on those piles. Technique 1 is top-down (recursion plus a memo); technique 2 fills its table bottom-up, by interval length.',
      'This is minimax: you pick the move that maximises your result, the opponent picks the reply that minimises it. In a zero-sum game the opponent\'s best is your negative, so one `max` of (pile taken minus the opponent\'s best lead `dp[l+1][r]`) does both jobs. That one-`max` form is called negamax.',
      'A state is one position. With a memo each state is solved once and tries each of its moves once, so the cost is states times moves: n + 1 states times 3 moves in technique 1, about n squared over 2 intervals times 2 picks in technique 2. With 20 piles, plain recursion could explore about a million (2 to the power 20) positions; the table has about 200 cells.',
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
    outro: 'Losing piles are 0, 4, 8, ...: from a multiple of 4 every move leaves a non-multiple, and from any other pile you can leave a multiple. LC 292 itself has the closed form n % 4 != 0 because n can reach 2^31; the visualizer starts at 5 and recurses down.',
  },
  watch: {
    title: 'Now watch the recursion fill the memo',
    notice: 'In the first technique, the tree shows each call to `win`. The current call is highlighted, the calls still waiting for an answer are marked as the path from the top, and solved calls get a `W` or `L` label. Under the tree, the memo row fills in left to right. In the second technique, a table of leads fills diagonal by diagonal, and the two cells it reads from are marked as you compute each new one.',
  },
}
