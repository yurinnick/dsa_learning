import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'A tree where every node tells you which way to go',
    intro: "A **tree** is a set of nodes where each node can have up to two **children**, one on its left and one on its right. In a **binary search tree** (BST) one rule is kept everywhere: every value in a node's left subtree is smaller than the node, and every value in its right subtree is larger. A **subtree** is a node together with everything hanging below it. Because of this rule, one comparison at a node tells you which whole side to ignore.",
  },
  analogy: {
    title: 'Think of a trail of signposts',
    body: [
      'Imagine a crossroads at every step of a hiking trail. Each crossroads has a sign with a number. The left path leads only to places with smaller numbers, the right path only to places with bigger ones. Hunting for number 5 you read the sign, pick one path, and never think about the other one again.',
      'The mapping is one to one: a crossroads is a node, its sign is the node value, the two paths are the left and right children, and the dead end where a path has no further crossroads is the empty slot where a new number belongs. Walking the whole trail from its far left to its far right also lists the numbers from smallest to largest, which the Kth smallest technique uses.',
    ],
  },
  how: {
    title: 'How insert works',
    steps: [
      'Start with `cur` at the root, the top node. If the tree is empty, the new value simply becomes the root.',
      'Compare the new value `val` with `cur.val`. If they are equal, the value is already there, so stop and change nothing (the trace shows this test as `equal: False` beside the equality line on every other step).',
      'If `val` is smaller, the next node `nxt` is the left child. If it is larger, `nxt` is the right child.',
      'If that child slot is empty, attach the new node there and stop. Nothing else in the tree moves.',
      'Otherwise move `cur` down to `nxt` and repeat from step 2.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'A problem hands you a tree and says "binary search tree" or "sorted", or asks you to find, insert, check, or rank values in a tree. Words like "kth smallest" or "in sorted order" point to reading the tree left to right.',
  },
  limits: {
    title: 'It only works if',
    body: 'The ordering rule holds for every node against all nodes below it, not just against its own children. A node can beat its parent and still sit on the wrong side of a grandparent. Validating therefore has to remember the range that all ancestors allow.',
  },
  extra: {
    title: 'The cost depends on the height',
    body: [
      'Each step goes down one level, so insert costs as many steps as the tree is tall. In a well-balanced tree of 1,000 nodes that is about 10 steps. But if you insert 1, 2, 3, 4, ... in order, every new node goes to the right and the tree becomes a straight chain: 1,000 nodes then means up to 1,000 steps, no better than scanning a list.',
      'Random insertion order usually keeps the tree fairly short (average height about log n). Self-balancing trees such as AVL guarantee it, but this lesson covers only the plain BST.',
    ],
  },
  example: {
    title: 'Insert 5 into a small tree by hand',
    intro: 'The tree has six nodes: 8 at the top, with children 3 and 10. Node 3 has children 1 and 6, and node 10 has only a right child, 14. We insert 5, starting at the root. Each row is one stop on the way down.',
    columns: ['STANDING AT', 'COMPARE 5 WITH IT', 'GO TO', 'WHAT IS RULED OUT'],
    rows: [
      ['`8`', '5 is smaller', 'left child, 3', 'the right side: 10 and 14'],
      ['`3`', '5 is larger', 'right child, 6', 'the left side: 1'],
      ['`6`', '5 is smaller', 'left slot, empty', 'the right side, which is empty'],
      ['`6`', 'the left slot is empty', '**attach 5 as the left child of 6**', 'done after 3 comparisons'],
    ],
    outro: 'Only 3 of the 6 existing nodes were looked at, and no node had to move. Values in sorted order are now 1, 3, 5, 6, 8, 10, 14, so the ordering rule still holds.',
  },
  watch: {
    title: 'Three tasks on the same kind of tree',
    notice: 'Pick a technique: insert, validate or kth smallest. In insert, the node you stand at is marked Current, nodes you compared with on the way down are marked Compared on the way down, and the new node appears as New node. In validate, the WINDOW strip shows the range the node under test must fit inside. In kth smallest, the Stack holds nodes waiting for their left side to finish, and the sorted ribbon fills in order.',
  },
}
