import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Change where each node points, and never lose your place',
    intro: "A **linked list** is a chain of nodes. Each node holds a value and one link, called `next`, to the node after it. You cannot jump to the middle; you can only follow links from the first node, the **head**. So every task here is about rewiring links: flip them, splice two chains together, or cut one node out. The danger is that changing a link can cut off the rest of the chain, so you always keep a spare note of where the rest of the chain is before you change a link.",
  },
  analogy: {
    title: 'Think of a conga line',
    body: [
      "People stand in a line, each with a hand on the shoulder of the person in front. Each hand is one `next` link. To reverse the line you walk along it and make every person put their hand on the person behind them instead.",
      "Before you move one person's hand, you note who they were holding, or the rest of the line would wander off. So you carry three things: `prev` is the person you just turned around, `cur` is the person you are turning now, and `nxt` is the note of who comes next. The three variants in the visualizer use the same trick of small helper pointers.",
    ],
  },
  how: {
    title: 'How reversing works',
    steps: [
      'Start with `prev` as nothing (null) and `cur` at the head. The old head will become the tail, and a tail points at nothing.',
      'Save `cur.next` in `nxt`. The next step overwrites that link, and `nxt` is how you still find the rest of the list.',
      'Point `cur.next` back at `prev`. This one link is now flipped.',
      'Move `prev` onto `cur`, then move `cur` onto `nxt`.',
      'Repeat until `cur` is null. Then `prev` is the old tail, which is the new head.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem says reverse, reorder, merge two sorted lists, or delete a node, and wants it done in place without a new list. Phrases like "nth from the end" also point here, often with a dummy node or two pointers that move at different times.',
  },
  limits: {
    title: 'Watch out for',
    body: 'There is no jumping to position 5: reaching a node costs one step per node before it. Forgetting to save `nxt` loses the list. A dummy node is a placeholder, not a real node, placed before the head; it removes the special case where the head changes. Remove-nth needs 1 <= n <= length of the list.',
  },
  extra: {
    title: 'Cost in plain terms',
    body: [
      'Reversing visits each node once and flips one link, so a list of 1,000 nodes takes about 1,000 rounds. That is **linear time**: double the list, double the work. It only ever holds three pointers, so extra memory stays the same however long the list is.',
      'Merge makes one pass over both lists, O(m + n) for lists of m and n nodes. Remove nth is one pass, O(n). All three relink nodes in place, so extra memory is O(1). A recursive version would use O(n) stack.',
    ],
  },
  example: {
    title: 'Reverse 1 → 2 → 3 → 4 by hand',
    intro: 'Each row is one trip around the loop. Start with `prev` as null and `cur` at the node holding 1.',
    columns: ['CUR', 'SAVED IN NXT', 'CUR.NEXT BECOMES', 'PREV AFTER'],
    rows: [
      ['1', '2', 'nothing (null)', '1'],
      ['2', '3', '1', '2'],
      ['3', '4', '2', '3'],
      ['4', 'nothing (null)', '3', '4'],
      ['`cur` is null, loop ends', 'nothing left to save', 'every link flipped', '**4 → 3 → 2 → 1, new head is 4**'],
    ],
    outro: 'Each node was visited exactly once, and the saved `nxt` is the only reason the loop could carry on after a link was flipped.',
  },
  watch: {
    title: 'Now step through it',
    notice: 'Watch the labelled pointers `prev`, `cur` and `next` sitting above the nodes, except `next`, which sits below (the picture writes `next` where the code says `nxt`). The orange node is `cur`, the one being rewired. Nodes marked "Already reversed" in the legend are finished, and the arrow just flipped is highlighted. Then try the Merge and Remove techniques: a dashed dummy node `D` appears in both.',
  },
}
