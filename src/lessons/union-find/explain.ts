import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Track who belongs together by naming each group',
    intro: "Some problems give you points (**nodes**) joined by links (**edges**) and keep asking: are these two nodes already connected? You could search the whole network every time, which is slow. Instead, keep every group of connected nodes as a **set** (sets never overlap, so this is also called a **disjoint set union**, or **DSU**) and give each set one **root**, a single node that stands for the group. Two nodes are connected exactly when they have the same root, so each question becomes \"find both roots and compare\". This structure is called **union-find**.",
  },
  analogy: {
    title: 'Think of clubs and their presidents',
    body: [
      "Picture a school where everyone starts in a club of one, and each club has a president. When two students become friends, you do not make them shake hands with everybody. You just ask each one \"who is your club's president?\" and compare the answers.",
      "Same president means they are already in one club. Different presidents means the clubs merge: the president of the bigger club stays, and the other reports to them. When you ask up the chain, people quietly start reporting to their boss's boss. The mapping: a student is a node, a club is a set, the president is the root, \"asking up the chain of command\" is `find`, and merging the clubs is `union`. Each club is drawn as a tree, with the president at the top.",
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Every node starts as its own set. Its parent `p[x]` points to itself, so every node is a root, and every `rank` starts at 0.',
      '`find(x)` follows parent pointers upward until it reaches a node that is its own parent. That node is the root, the name of the set. On the way up, every other node it stands on is pointed at its grandparent (the parent of its parent). This is called path halving, a cheap form of path compression, and it shortens later climbs.',
      'For an edge `(a, b)`, call `find` on both ends. If the roots `ra` and `rb` are equal, the two nodes were already connected and nothing changes.',
      'If the roots differ, join the sets. Compare the two `rank` values, a rough measure of how tall each tree is. Call the root with the larger rank `ra` (on a tie, keep `ra`), then set `p[rb] = ra`. The shorter tree hangs under the taller one, so trees stay shallow. If the two ranks were equal, the merged tree is one level taller, so add 1 to `rank[ra]`.',
      'In the count version, each successful join lowers `count` by one. In the redundant-connection version (find the edge that closes a loop in an undirected graph), the first edge whose roots already match is the answer.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem adds links one at a time and asks whether two items are connected, how many groups exist, or which link closes a loop. Words like "connected components", "same group", "merge accounts" or "redundant connection" are the signal.',
  },
  limits: {
    title: 'It only works if',
    body: 'Links are only ever added and are two-way. The standard structure cannot split a set or delete an edge efficiently, so deletions need another tool (or adding edges back in reverse). It detects loops in undirected graphs only: in a directed graph it can flag a loop that is not there. It also gives no path, only connected or not.',
  },
  extra: {
    title: 'Why the climbs stay short',
    body: [
      'Without care (linking blindly), a tree can become a long chain of 1000 nodes, and every `find` would walk 1000 steps. Hanging the shorter tree under the taller one keeps the height tiny: a tree of rank r holds at least 2 to the power r nodes, so a million nodes need only about 20 levels. Halving flattens it further.',
      'With both tricks, a long run of operations costs about alpha(n) per operation on average (amortized), where alpha is the inverse Ackermann function and stays below 5 for any input you could store. Linking by size works like rank. This demo always uses both, so it does not show the difference.',
    ],
  },
  example: {
    title: 'Count the groups among 6 nodes',
    intro: 'There are 6 nodes, 0 to 5, and the edges arrive in this order: (0,1), (2,3), (1,3), (4,5), (3,5). We start with 6 sets. The table shows the roots each edge finds and what the union does.',
    columns: ['EDGE', 'ROOTS OF THE ENDS', 'WHAT HAPPENS', 'SETS LEFT'],
    rows: [
      ['(0, 1)', '0 and 1', 'Different, equal ranks: `p[1] = 0`', '5'],
      ['(2, 3)', '2 and 3', 'Different, equal ranks: `p[3] = 2`', '4'],
      ['(1, 3)', '0 and 2', 'Different, equal ranks: `p[2] = 0`', '3'],
      ['(4, 5)', '4 and 5', 'Different, equal ranks: `p[5] = 4`', '2'],
      ['(3, 5)', '0 and 4', 'Different, rank 2 beats rank 1: `p[4] = 0` (finding 3 also sets `p[3] = 0`)', '1'],
      ['All edges used', 'Every node leads to 0', 'No edge was skipped', '**1**'],
    ],
    outro: 'Every edge joined two different sets, so each one lowered the count by one: 6 minus 5 is 1. A repeated edge would find equal roots and change nothing.',
  },
  watch: {
    title: 'Now step through it yourself',
    notice: 'The picture shows the sets as trees. The orange node is where `find` is standing, nodes it has passed are light blue, and a root is solid blue. Below the trees, the parent array `p` marks each root with a "root" tag, and the rank array sits underneath. A node whose pointer just changed is also orange for that step. Watch the "Shortcuts made" tile: it counts the times path halving pointed a node at its grandparent.',
  },
}
