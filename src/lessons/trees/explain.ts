import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'A tree is a node with smaller trees hanging below it',
    intro: "A **tree** is a set of nodes where each node can have up to two children, a **left** one and a **right** one. The top node is the **root**, and a node with no children is a **leaf**. The key insight is that every child is itself the root of a smaller tree. So to solve a problem on a whole tree, you solve the same problem on each child's tree and combine the answers. You can also sweep the tree one row (level) at a time.",
  },
  analogy: {
    title: 'Think of a company org chart',
    body: [
      'You are the CEO and you want to know how many people work at the company. You cannot count them all yourself, so you ask your two direct reports. Each of them asks their own two reports, and so on down to people who manage nobody. Those people answer "1" (just me) at once; each manager reports up the depth of their own team.',
      'Here the CEO is the root, each employee is a node, and a person with no reports is a leaf. Asking a report is a **recursive call** (a function calling itself on a smaller piece), and the chain of people waiting for an answer is the **call stack**. This is **depth-first**: finish one branch before the next. **Breadth-first** instead gathers everyone one level below the CEO, then the next level, using a **queue** (a line: first in, first out).',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Write a function that takes a `node`. If there is no `node` (an empty spot), return at once. This is the base case, and it stops the recursion at the bottom.',
      'Otherwise call the same function on `node.left` and on `node.right`. Each call handles one whole smaller tree.',
      'Choose where to do the node\'s own work. Before both calls is **pre-order**, between them is **in-order**, after both is **post-order**. Post-order is the one that lets a node use what its children report. Recursion uses the call stack; you can also keep your own stack. On a binary search tree, in-order comes out sorted.',
      'For level by level, use a queue instead. Read `len(q)`, the number of nodes in the current level. Pop exactly that many, add their values to `level`, and push their children at the back for the next round.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The input is hierarchical, drawn as a tree or given as a root. Typical signals are words like depth, height, path, diameter, ancestor or subtree. Questions that say "level by level", "right side view" or "minimum depth" point to the queue version (BFS can stop at the first leaf), though depth-first with a depth parameter also works.',
  },
  limits: {
    title: 'Watch out for',
    body: 'Recursion keeps one frame per node on the current path, so a tree shaped like a chain is as deep as it has nodes. Also, some answers (such as the longest path between any two nodes, the diameter) bend at a node and cannot be passed up to the parent as one number. Then you keep a separate `best` that you update on the way, apart from the value you return.',
  },
  extra: {
    title: 'Cost in plain terms',
    body: [
      'Each node is entered once, so 1,000 nodes cost about 1,000 steps: O(n). DFS memory is O(h), h = height: the stack holds one root-to-node path, about 10 frames for a balanced tree of 1,000 nodes, up to 1,000 for a chain. The BFS queue holds about one level, O(w), w = widest level: near n/2 when balanced. In the Diameter technique `h` counts nodes down (leaf 1, empty 0); some books call a leaf 0.',
    ],
  },
  example: {
    title: 'Pre-order walk of five nodes',
    intro: 'The tree is `[5, 3, 8, 2, 4]`: root 5, with left child 3 and right child 8, and 3 has children 2 and 4 (a smaller tree than the presets, so the table fits). Pre-order means each node adds its value to `out` before visiting its children. Each row is one node being visited.',
    columns: ['VISIT', 'CALL STACK (ROOT TO HERE)', 'OUT AFTER'],
    rows: [
      ['`5`', '5', '`[5]`'],
      ['`3`, left of 5', '5, 3', '`[5, 3]`'],
      ['`2`, left of 3', '5, 3, 2', '`[5, 3, 2]`'],
      ['`4`, right of 3', '5, 3, 4', '`[5, 3, 2, 4]`'],
      ['`8`, right of 5', '5, 8', '**`[5, 3, 2, 4, 8]`, finished**'],
    ],
    outro: 'The stack never held more than three nodes, and it always listed exactly the path from the root to the node being visited. When 2 finished, its frame was removed, and the walk went on from 3 to 4.',
  },
  watch: {
    title: 'Three pictures, one tree',
    notice: 'Start with the DFS technique. Blue nodes are on the call stack, the orange node is running now, and dark nodes have returned. In the Diameter technique, each finished node shows its height `h` and a blue line marks the best path so far. In the BFS technique, blue nodes are in the queue, shown in the lane below, and the level strips fill one row at a time.',
  },
}
