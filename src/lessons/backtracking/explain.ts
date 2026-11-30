import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Try a choice, and undo it when it fails',
    intro: "Some problems ask for every answer that fits some rule: every subset, every way to add up to a number, every safe board. There is no formula, so you build each answer one choice at a time. **Backtracking** means making a choice, exploring everything that follows from it, then taking the choice back and trying the next one. Stopping a branch the moment it cannot work is called **pruning**, and it often saves a lot of effort.",
  },
  analogy: {
    title: 'Think of exploring a maze with a notebook',
    body: [
      'You walk into a maze of hallways looking for every treasure room. At each junction you pick a hallway and write the turn in your notebook. At a dead end you walk back one junction, cross out the last turn, and try the next hallway.',
      'The mapping is exact. A junction is one call (the function running once for one decision point, and it may call itself again for the next one), a turn is one choice, the notebook is `path`, a dead end is a pruned branch, and a treasure room is a recorded answer. Crossing out the turn when you walk back is the undo step. It keeps the notebook honest for the next hallway.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Start with an empty `path`. Each call first checks whether `path` is already a complete answer and, if so, saves a copy `path[:]` (in Subsets II every call records its path). Then it loops over the choices still open at this point.',
      'For one choice, check whether it can still lead somewhere. If not, skip it, or stop the loop when every later choice fails too.',
      'Otherwise add the choice to `path` and call the same function again for the next decision (this is called **recursion**). That call explores everything below this choice.',
      'When the call returns, remove the choice from `path` again (`path.pop()`). The state is now exactly what it was before.',
      'When the loop ends, the call returns to the one above it, which continues with its next choice.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem says "return all", "list every" or "how many ways", the input is small (often 10 to 20 items), and an answer is built from a sequence of choices such as take or skip, which number next, or which column for this row. Subsets, combinations and N-Queens are the classic cases, and this lesson traces all three. Permutations need a different template (a used marker) that is not covered here.',
  },
  limits: {
    title: 'Watch out for',
    body: 'The number of answers can grow explosively, so this is for small inputs only. A prune is safe only if a failed check can never become valid deeper down. And everything you change before the recursive call must be undone after it, or the next branch starts from a corrupted state.',
  },
  extra: {
    title: 'What it costs, in plain terms',
    body: [
      'With no pruning, a list of 20 items has over a million subsets (2 multiplied by itself 20 times), and the work grows at that rate. Copying each recorded subset costs up to n more, so the total is O(n · 2ⁿ). Pruning does not change that worst case, but it cuts whole branches. N-Queens on a 4 by 4 board has 256 ways to put one queen in each row, yet the search rules out most of them after only one or two queens are placed.',
    ],
  },
  example: {
    title: 'Combination Sum: make 7 from [2, 3, 6, 7]',
    intro: 'Each number may be used again and again, and we want every combination that adds to 7. `remain` is how much is still needed. This is the first path the search follows, in the order it happens.',
    columns: ['STEP', 'PATH', 'REMAIN', 'WHAT HAPPENS'],
    rows: [
      ['Take 2', '`[2]`', '5', 'Start with the smallest candidate'],
      ['Take 2 again', '`[2, 2]`', '3', 'Reuse is allowed, so 2 is offered again'],
      ['Take 2 again', '`[2, 2, 2]`', '1', 'Only 1 is needed, but the smallest candidate is 2'],
      ['Dead end, undo the last 2', '`[2, 2]`', '3', 'Every candidate is at least 2 and 1 is left, so prune and step back'],
      ['Take 3', '`[2, 2, 3]`', '0', '**Nothing remains: record `[2, 2, 3]`**'],
    ],
    outro: 'The search then undoes more choices and tries the others. It finds one more answer, `[7]`, and every other branch ends as a dead end. The final result is `[2, 2, 3]` and `[7]`.',
  },
  watch: {
    title: 'Now step through the three problems',
    notice: 'In the tree views, the legend names nodes: Current call, On the path, Finished, Pruned (too big) or Skipped duplicate, and in Combination Sum Sums to target. Watch the PATH chip shrink when a choice is undone. The tiles count solutions, calls and breaks (a break cuts all larger siblings). On the board, a Queen placed stays while the rows below are tried, and is lifted again when those rows have all been tried (or after a solution is recorded).',
  },
}
