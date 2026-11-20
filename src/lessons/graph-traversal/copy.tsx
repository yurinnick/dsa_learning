import { ExplainCard, ExplainHead } from '../../components/Explain'

export const why = (
  <p>Both walk every node you can reach. The only difference is what holds the nodes waiting their turn. A queue releases them in arrival order, so the first visit to a node is its shortest path in edges (BFS). A stack releases the newest first, so the walk follows one path to a dead end and backs up (DFS).</p>
)

export const pitfalls = [
  <>Mark a node seen when you add it to the queue, not when you take it out. Otherwise it can be added twice.</>,
  <>Keep a visited set on a graph with cycles, or the walk never ends.</>,
  <>BFS finds shortest paths by edge count; DFS order is not shortest. Try starting from H and compare the two trees.</>,
]

export const before = (
  <>
    <section aria-label="Understand the idea" className="explain">
      <ExplainHead eyebrow="1 · THE IDEA" title="A graph is things and the links between them">
        Cities and roads, people and friendships, web pages and links: all graphs. Each thing is a node. Each link is an edge. Two nodes joined by an edge are neighbours. Many interview problems boil down to one question: starting here, what can I reach, and how far away is it?
      </ExplainHead>
      <div className="explain-grid">
        <ExplainCard title="The problem: don't walk in circles">
          <p>Picture exploring a maze of rooms with doors. If you just keep walking through doors, you will loop back to rooms you already saw and may never stop. So you carry two things: a list of rooms already visited, and a to-do list of rooms you have spotted but not yet entered.</p>
          <p>Every traversal is the same loop: take a room from the to-do list, skip it if visited, mark it, then add its unvisited neighbours to the to-do list. Stop when the list is empty.</p>
        </ExplainCard>
        <ExplainCard title="The only choice: which room next?">
          <p><strong>Queue, first in first out.</strong> Take the room that has waited longest. You finish everything one door away, then everything two doors away, spreading out like a ripple. This is BFS, breadth-first search.</p>
          <p><strong>Stack, last in first out.</strong> Take the room you just spotted. You follow one corridor as deep as it goes, and only back up when you hit a dead end. This is DFS, depth-first search.</p>
        </ExplainCard>
      </div>
      <div className="explain-grid">
        <ExplainCard tone="tint" title="Reach for BFS when">
          <p>You need the fewest steps between two nodes, or anything level by level: shortest path with equal-cost edges, nearest exit, minimum moves. The ripple reaches closer nodes first, so the first time you arrive is the shortest way.</p>
        </ExplainCard>
        <ExplainCard tone="warn" title="Reach for DFS when">
          <p>You need to explore everything in a region or try every path: count islands, detect a cycle, find any path, backtrack. It uses less memory on wide graphs and maps naturally onto recursion.</p>
        </ExplainCard>
      </div>
      <ExplainCard wide title="Cost">
        <p>Both visit each node once and look at each edge a fixed number of times, so the work is O(V + E), where V is the node count and E the edge count. The visited set is what guarantees this: without it the same node could be added again and again.</p>
      </ExplainCard>
    </section>

    <ExplainHead eyebrow="2 · WATCH IT RUN" title="Same graph, two different orders">
      Run BFS, then switch to DFS from the same start. Watch the lane under the graph: it is the to-do list. BFS takes from the front, DFS takes from the top. Orange is the node being looked at, blue are waiting, dark are finished.
    </ExplainHead>
  </>
)
