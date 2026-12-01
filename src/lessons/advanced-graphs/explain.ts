import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'One walk can find every fragile link',
    intro: "In a network, some links are fragile: cut one and the network falls into two separate pieces. Such a link is called a **bridge**. Testing each link by deleting it and re-checking the whole network is slow. Instead you walk through the network once, stamping every node with the time you first reached it, and note how far back in time each part of the walk can climb. A link with no way around it shows up in that single walk.",
  },
  analogy: {
    title: 'Think of exploring a town with a notebook',
    body: [
      'You explore a town with a notebook. Every junction you reach for the first time gets the next number: 1, 2, 3 and so on. That number is its **disc**, short for discovery time. You always leave by an unexplored street if there is one, and walk back the way you came only when every street from a junction is used up.',
      'Now ask, for a street you just walked down: "Can the junctions beyond it get back to where I started this street, or earlier, without using this street?" The smallest number they can get back to is their **low**. The streets are the edges, the junctions are the nodes, and a street whose far side can only get back through that same street is a bridge.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'Start at the first node. Give it the next time number and set both `disc` and `low` to it, because so far it can only reach itself.',
      'Look at each neighbour `v` of the current node `u`. Skip the one you just came from, otherwise `u` would "climb back" through the very edge you are testing.',
      'If `v` was already visited, that edge loops back. Lower `low[u]` to `disc[v]` if that is smaller.',
      'If `v` is new, walk into it and repeat. When you return, lower `low[u]` to `low[v]` if that is smaller, since anything `v` can reach, `u` can reach too.',
      'Then test the edge: if `low[v]` is greater than `disc[u]`, nothing beyond `v` gets back to `u` or earlier, so `u-v` is a bridge.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks which links or connections are critical, whose removal disconnects the network, or which single failure splits the servers. The words "critical connection" or "cut" are the signal. "Use every ticket or edge exactly once" or "itinerary" points to the Hierholzer technique.',
  },
  limits: {
    title: 'It needs care with',
    body: 'The graph must be undirected. Two parallel streets between the same pair of junctions are never bridges, but this lesson skips the parent by node, so it assumes no repeated edges (as in LC 1192); with repeats, skip the parent by edge. For several separate pieces, start a new walk in each. The walk is recursive: a very long chain needs `sys.setrecursionlimit` or an iterative DFS.',
  },
  extra: {
    title: 'The second technique: using every ticket exactly once',
    body: [
      'The Hierholzer technique solves a different puzzle: you hold flight tickets, each one a directed edge, and must use every ticket exactly once, starting at A and always preferring the alphabetically smallest destination. The walk goes ticket by ticket until it gets stuck.',
      'A stuck node has no tickets left, so it must come last among the stops still being worked out. It is written into a route list the moment it is stuck, so the list is built from the end of the trip backwards, and it is reversed at the end. The walk does only a bit of work per ticket, so a thousand tickets means about a thousand steps, plus the sort.',
      'A route that uses every ticket exists only if the tickets form one connected piece and the counts line up: every city has as many tickets out as in (start anywhere), or the start has one more out than in and one city has one more in than out. The panel checks the counts and the final length, and returns an empty list when no route exists. Here the start is always A.',
    ],
  },
  example: {
    title: 'Which street is the bridge?',
    intro: 'The graph has nodes A, B, C, D and edges A-B, A-C, B-C and C-D: a triangle with a tail. The walk from A visits A, B, C, D with times 1, 2, 3, 4. Each row is a node v, in the order the walk returns from it, and u is the node it was reached from.',
    columns: ['NODE v', 'DISC AND LOW OF v', 'TEST low[v] > disc[u]', 'IS u-v A BRIDGE?'],
    rows: [
      ['D, reached from C', 'disc 4, low 4', '4 > 3, true', 'Yes, C-D'],
      ['C, reached from B', 'disc 3, low 1 (edge back to A)', '1 > 2, false', 'No, B-C is on the triangle'],
      ['B, reached from A', 'disc 2, low 1', '1 > 1, false', 'No, A-B is on the triangle'],
      ['Result', 'All four nodes visited once', 'Three tests', '**Only C-D is a bridge**'],
    ],
    outro: 'D has no way back except through C, so cutting C-D strands it. The triangle edges each have a way around. The walk visited every node once and looked at each edge from both ends, so the work grows in step with the size of the graph.',
  },
  watch: {
    title: 'Now step through a bigger network',
    notice: 'Each node shows `d` and `l`, its disc and low. The current node is highlighted, nodes "On the DFS path" are still waiting for the walk to return, and "Finished" nodes are done. Watch `l` drop when a back edge is found, and a bridge turn into a dotted orange line. On the Hierholzer technique, watch ROUTE, BUILT BACKWARDS: a node lands there only when it has no unused tickets, and the last step reverses the list.',
  },
}
