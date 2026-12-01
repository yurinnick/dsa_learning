import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Two pointers at different speeds reveal the shape of a list',
    intro: "A linked list is a chain of nodes where each node only knows the next one. You can't jump to the middle, and you can't tell by looking whether the chain ends or loops back on itself (a loop is also called a **cycle**). The trick is to send two pointers, markers that each stand on one node, down the chain at different speeds: a **slow** one that moves one node per round and a **fast** one that moves two. Where they end up, or whether they bump into each other, answers the question.",
  },
  analogy: {
    title: 'Think of two runners on a track',
    body: [
      'Two runners start together. One jogs, the other sprints at exactly double the speed. If the track is a straight road, the sprinter reaches the end first, and at that moment the jogger has covered exactly half the distance: the jogger is standing at the middle of the road.',
      'Now bend the end of the road back into a loop. The sprinter never finishes, and instead runs laps. Sooner or later the sprinter comes up behind the jogger and catches up, because the gap shrinks every round. The runners are the pointers, the road is the list, and "they meet" means "there is a loop". Then send the jogger back to the start and let both walk at one speed: they meet where the loop begins (in an array, the road is "index to stored value").',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Put both `slow` and `fast` on the first node, the head.',
      'Each round, move `slow` one node forward and `fast` two nodes forward. Before moving, check that `fast` is on a node and has a next node, otherwise the double step would run off the end.',
      'If that check fails, `fast` has reached the end, so the list has no loop. And `slow` is standing at the middle of the list, which is the answer to the "find the middle" problem.',
      'If `slow` and `fast` land on the same node, the list has a loop and you stop racing.',
      'To find where the loop begins, move `slow` back to the head and leave `fast` where they met. Now move both one node per round. The node where they meet again is the start of the loop.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem gives you a linked list and asks whether it loops, where the loop starts, or for the middle node. It also fits any "keep following a pointer" setup with a hidden loop, such as an array where each value tells you the next index to visit.',
  },
  limits: {
    title: 'It only works if',
    body: 'Each step moves along a single path, so a node has just one next. Before every double step check both `fast` and `fast.next`: on odd-length lists `fast.next` is missing, on even-length lists `fast` itself becomes null, and either crashes. With an even count there are two middles, and this loop returns the second. The array version needs n + 1 values in 1..n, so every value is a valid index and a repeat must exist.',
  },
  extra: {
    title: 'Cost in plain terms',
    body: [
      'A loop is also detectable by writing down every node you visit and watching for a repeat. That works, but it needs memory that grows with the list: a million nodes means a million notes. Two pointers need just two variables, whatever the length. The time is still one pass: the pointers meet within about as many rounds as there are nodes, so a list of 1000 nodes needs at most a few thousand moves.',
      "The third technique shows a surprising use. In an array of n + 1 numbers, each between 1 and n, so at least one value repeats, treat each index as a node pointing to the index stored in it. The repeated value is the one node with two arrows pointing at it, which is exactly where the loop starts.",
      'Speed 2 is the convention: any faster speed also meets, but a gap that shrinks by exactly one can never be jumped over, and phase 2 needs the 2:1 ratio. To get the cycle length, keep one pointer still after they meet and step the other until it returns.',
    ],
  },
  example: {
    title: 'Find the loop in a five-node list',
    intro: 'The list is `4 -> 8 -> 15 -> 16 -> 23`, and the last node points back to `15`. Both pointers start on `4`. Each row below is one round of moves (the reset row is just a jump), and the cells show which node each pointer stands on afterwards.',
    columns: ['ROUND', 'SLOW', 'FAST'],
    rows: [
      ['Race 1: slow 1 step, fast 2', '`8`', '`15`'],
      ['Race 2', '`15`', '`23`'],
      ['Race 3: fast wraps around, they meet', '`16`', '`16`'],
      ['Reset: slow goes back to the head', '`4`', '`16`'],
      ['Walk 1: both move one node', '`8`', '`23`'],
      ['Walk 2: they meet, **loop starts at 15**', '`15`', '`15`'],
    ],
    outro: 'The first meeting at `16` only proves a loop exists. The second walk, with both pointers at the same speed, lands exactly on `15`, where the last node loops back.',
  },
  watch: {
    title: 'Now step through the bigger ones',
    notice: 'In the picture, `slow` and `fast` are labels sitting under nodes, and a pointer that just moved is highlighted. In phase 1 (race), watch the gap close until the meeting node is highlighted. In phase 2 (locate), see `slow` jump back to the head and both walk at the same pace until they stop on the green entry node. Try the "Middle" tab to see slow stop halfway when fast hits the end.',
  },
}
