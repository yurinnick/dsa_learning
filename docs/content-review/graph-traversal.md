# graph-traversal: Graph Traversal: BFS, DFS, Grids

Reviewed: 2026-11-29 · Commit: 5594ad0 · Sources used (cited): Bullinaria DSA notes 11.5 Traversals p104-105 (`scratchpad/refs/dsa.txt`); Wikipedia Breadth-first search https://en.wikipedia.org/wiki/Breadth-first_search ; Wikipedia Depth-first search https://en.wikipedia.org/wiki/Depth-first_search ; cp-algorithms https://cp-algorithms.com/graph/breadth-first-search.html ; `docs/content-review/lc-snapshot.json` (identity, premium, tags) ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/gt/chk.py`, `chk2.py`, `chk3.py`, and a throwaway vitest dump of the real model, `.../gt/dump.json`, test file deleted). Fetched, not cited: https://algs4.cs.princeton.edu/41graph/ (loaded, no sentence extracted that supports a claim), https://cp-algorithms.com/graph/search-for-connected-components.html (loaded, not needed). Not read: LeetCode statements and editorials (fit judged from `lc-snapshot.json` tags and standard solutions); Bullinaria 11.1-11.2 (the lesson makes no claim about terminology or representations).

## Scope contract
Concepts the title names: Graph Traversal, BFS, DFS, Grids. No subtitle shown. Curriculum `when` (undisplayed): connected components, flood fill, reachability, shortest path in an unweighted graph, grid problems. `core` (undisplayed): DFS stack or recursion, BFS layers, first arrival is shortest unweighted distance, mark visited on push, multi-source BFS. Chip: "O(V+E)."

Per-technique coverage table:
| Aspect | BFS | DFS | Grids (implicit graphs, 4 moves) | Connected components / multi-source |
|---|---|---|---|---|
| Definition | `how.body[0]` queue, "spreading out like a ripple" | `how.body[1]` stack, "follow one corridor as deep as it goes" | **absent** (the word "grid" appears nowhere in the lesson; the only graph is a fixed 8-node graph A..H) | **absent** (`when` in curriculum only) |
| Build / process | BFS tab, panel, example | DFS tab, panel; no example | none | none |
| Shortest path | `when.body`, `why`, pitfall 3, dist labels | "DFS order is not shortest" (pitfall 3) | none | none |
| Visit order | queue order, neighbours alphabetical (trace) | alphabetical via panel; the described stack variant gives a different order (F3) | none | none |
| Visited set | analogy, pitfalls 1-2, `dist` in panel | pitfall 2, `seen` in panel | none | none |
| Cost | `extra.body` O(V + E); no space cost | same; panel is not O(V + E) (F4); no space cost | O(rows*cols) never stated | none |
| Directed vs undirected | never stated (graph is undirected and connected) | never stated | n/a | n/a |
| Recursive vs explicit stack | n/a | `limits.body` "maps naturally onto recursion"; panel is an explicit stack | none | none |
Taught: BFS and DFS on one fixed undirected connected graph with three start nodes. Missing: grids as implicit graphs (named in the title), connected components (the PDF's own point, p105), multi-source BFS, directed graphs, space cost, reverse-order stack DFS.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 3 |
| C2 Matches title | fail | 0 | 1 | 0 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | fail | 0 | 2 | 0 |

Tier 0 row `graph-traversal [bfs] | deque | missing import`: triaged, see F7 (Minor). I ran both panels exactly as shown in a fresh namespace (`exec(src, {})`): both definitions load; `bfs(adj, 'A')` raises `NameError: name 'deque' is not defined` at the first call. The DFS panel has no undefined names.

## Findings

### F1 (primary C2; Major) "Grids" is in the title but the lesson never teaches a grid, connected components or multi-source BFS
- Where: `curriculum.ts` title "Graph Traversal: BFS, DFS, Grids"; `explain.ts` (no grid sentence anywhere); `model.ts` (one fixed graph A..H, 10 edges, starts A/E/H); `curriculum.ts` rows.
- Lesson says: title "Graph Traversal: BFS, DFS, Grids"; `limits.body` "count islands, detect a cycle, find any path, backtrack".
- Problem: a learner meets "Grids" in the title, then sees no grid, no row/column neighbour generation (the four moves, bounds check, visited matrix), no flood fill, no component count, no multi-source start. Seven of the eleven LeetCode rows (200, 695, 417, 994, 286, 130, 1091) are grid problems and two (994, 286) need multi-source BFS. `grep -ci grid` over all five files in `src/lessons/graph-traversal/` returns 0 for each. The word "islands" appears once (`limits.body`), with no explanation.
- Evidence: `src/lessons/graph-traversal/*` read in full; coverage table above. Bullinaria 11.5 p105: "the only vertices that will be listed are those in the same connected component as A. If we have to ensure that all vertices are visited, we may need to start the traversal process with a number of different starting vertices" (components are part of even the PDF's traversal section).
- Proposed fix: add a third variant "Grid BFS/DFS" (a 5x5 grid, `#` walls, 4 directions, shown as an implicit graph where `adj[(r,c)]` is computed on the fly) with a panel such as `for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)): nr, nc = r+dr, c+dc; if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1 and (nr, nc) not in seen: ...`, cost O(rows*cols), plus a one-paragraph `extra` on "connected components: launch a fresh traversal from every unvisited node and count launches" and one sentence on multi-source BFS ("start with all sources in the queue at distance 0"). If a grid is out of scope, change the title to "Graph Traversal: BFS and DFS" and move the grid rows to a later lesson.
- Status: open

### F2 (primary C5, also C1; Major) The analogy's loop marks a room when it is taken out, but the BFS code, the trace and pitfall 1 mark it when it is added
- Where: `explain.ts` `analogy.body[1]`; `copy.tsx` `pitfalls[0]`; `model.ts` bfs code lines 6-8.
- Lesson says: analogy: "take a room from the to-do list, skip it if visited, mark it, then add its unvisited neighbours to the to-do list." pitfall 1: "Mark a node seen when you add it to the queue, not when you take it out. Otherwise it can be added twice."
- Problem: the analogy describes mark-at-dequeue (with a skip on take), pitfall 1 forbids it, and the code (`if v not in dist: dist[v] = ...; q.append(v)`) never has a skip step. Both sentences are on the page. The by-hand example agrees with the code ("NEW (ADDED)": D is added once), so a learner has to guess which rule is meant. The consequence is not explained either: with mark-at-dequeue the 4-room example's queue becomes `[D, D]` (D added from B and from C); distances stay correct but the queue grows and each duplicate does work. For BFS distances you must also record dist at enqueue time, otherwise `dist[v] = dist[u]+1` is set late.
- Evidence: `chk3.py` (mark at dequeue on the lesson's four-room graph): queue states `[['B','C'],['C','D'],['D','D'],['D']]`, total pushes 5 vs 4 with mark-at-enqueue. Bullinaria 11.5 p104: "we only add a vertex j to the queue if done[j] is false. Then we mark it as done by setting done[j] = true" (mark at add for BFS).
- Proposed fix: analogy body[1]: "Every traversal is the same loop: take a room from the to-do list, then for each of its doors, if the room behind it is new, mark it seen right now and add it to the to-do list. Stop when the list is empty." Extend pitfall 1: "...Otherwise it can be added twice (in the four-room example, D would sit in the queue twice)."
- Status: open

### F3 (primary C5; Major) The prose describes a push-all-neighbours stack DFS, but the panel and trace run a different algorithm (peek one neighbour at a time), so the visit orders differ and the reverse-order trap is never mentioned
- Where: `explain.ts` `how.body[1]`, `watch.notice`, `analogy.body[1]`; `model.ts` dfs `code` lines 3-9; `index.ts` variant label "DFS: stack, deep first".
- Lesson says: "**Stack, last in first out.** Take the room you just spotted." and "DFS takes from the top." and (analogy) "add its unvisited neighbours to the to-do list".
- Problem: the panel never pops to visit and never pushes all neighbours: it peeks `u = stack[-1]`, finds the first unseen neighbour, marks and pushes only that one, and pops only on a dead end. So (a) the stack holds the current path, not "rooms spotted but not entered", so the analogy's to-do list and "blue are waiting" do not describe it; (b) the standard stack DFS a learner would write from the prose (pop, mark, push every unseen neighbour) visits neighbours in reverse order: from A on the lesson graph it gives A C F H G E B D, while the trace and panel give A B D G E C F H (recursive DFS gives the same as the panel). The lesson says nothing about this, although the PDF says the order depends on the implementation.
- Evidence: `chk3.py`: `push-all stack DFS from A ['A','C','F','H','G','E','B','D']`, `recursive/panel from A ['A','B','D','G','E','C','F','H']`; `chk.py` confirms the panel equals recursive DFS on the 3 presets and 3000 random graphs. Bullinaria 11.5 p104-105: "put it on a stack ... look up its neighbours one after the other, and put them onto the stack ... Note that with both breadth first and depth first, the order of the vertices depends on the implementation."
- Proposed fix: in `how.body[1]` add: "The code on screen keeps the path on the stack and tries one unvisited neighbour at a time, which gives the same order as recursion. A simpler version pushes all neighbours at once and pops the newest, which visits neighbours in the reverse order and so gives a different (equally valid) DFS order." Change the watch note to "DFS looks at the top and pushes the first unvisited neighbour." Rename the lane hint for the DFS tab to "the current path".
- Status: open

### F4 (primary C1, also C5; Major) "Both ... O(V + E)" is true for the algorithm, but the DFS panel on screen is not O(V + E): it rescans the adjacency list from the start every time it peeks
- Where: `explain.ts` `extra.body`; `model.ts` dfs `code` line 5: `nxt = next((v for v in adj[u] if v not in seen), None)`; curriculum chip "O(V+E)."
- Lesson says: "Both visit each node once and look at each edge a fixed number of times, so the work is O(V + E)".
- Problem: each time `u` is back on top, the generator restarts at `adj[u][0]` and skips all the already-seen neighbours again, so a node with degree d costs about d^2/2 checks. On a star (centre plus n leaves, n edges) the panel does n^2/2 checks. A learner copying the panel gets a quadratic worst case on high-degree graphs, contradicting the stated bound. The BFS panel is fine (each edge looked at once per direction).
- Evidence: `chk2.py` counts neighbour checks of the panel logic: star with 10 leaves: 75; 100 leaves: 5,250; 1000 leaves (1000 edges): 502,500 (quadratic). Wikipedia Depth-first search: time O(|V| + |E|) for explicit graphs traversed without repetition.
- Proposed fix: keep an iterator per node: `it = {start: iter(adj[start])}` ... `nxt = next((v for v in it[u] if v not in seen), None)`, and `it[nxt] = iter(adj[nxt])` when pushing (the trace is unchanged; add one line to the panel and shift the line indices), or switch the panel to the recursive form `def dfs(u): for v in adj[u]: if v not in seen: ...`. Alternatively, add a code comment "(rescans adj[u] each time; fine here, see note)" and a limits sentence, but the real fix is better.
- Status: open

### F5 (primary C1; Minor) The unweighted-only precondition for BFS shortest paths is implied ("equal-cost edges"), never stated as a limit; directed vs undirected is never stated
- Where: `explain.ts` `when.body`, `analogy`, `example`; `copy.tsx` `why`; `index.ts` label "BFS: queue, shortest paths".
- Lesson says: when: "shortest path with equal-cost edges"; why: "the first visit to a node is its shortest path in edges (BFS)"; tab label "BFS: queue, shortest paths".
- Problem: the claim is correct and qualified ("in edges", "equal-cost"), but nowhere says that with different edge weights the first arrival is not the cheapest (use Dijkstra, a later lesson). The tab label alone says "shortest paths". The rooms/doors analogy and the fixed graph are undirected (every door opens both ways); `adj` built from directed edges would work the same code but give different reachability, and this is not mentioned.
- Evidence: Wikipedia Breadth-first search: "finds the shortest path from a given root vertex to all other vertices" (unweighted); cp-algorithms BFS page: finding "the path that contains the smallest number of edges in unweighted" graphs.
- Proposed fix: add to `when.body`: "Only when every edge costs the same. With different weights the first arrival can be the more expensive route; use Dijkstra." and one phrase in `idea.intro`: "(here every door opens both ways; for one-way links, follow edges only in their direction)". Rename the tab "BFS: queue, fewest edges".
- Status: open

### F6 (primary C1; Minor) Space cost is never stated, and "uses less memory on wide graphs" is one-sided
- Where: `explain.ts` `limits.body`, `extra.body`; curriculum chip "O(V+E)."
- Lesson says: "It [DFS] uses less memory on wide graphs and maps naturally onto recursion."
- Problem: true for wide, shallow graphs (the BFS queue holds a whole level), but DFS holds the whole path, which is O(V) on a long chain, and on a grid a recursive DFS can pass Python's default recursion limit (1000) on a 40x40 open grid. Neither stack nor queue size cost is given; the chip lists only time. The stats show QUEUE SIZE and STACK DEPTH, so the lesson could use them.
- Evidence: Wikipedia Breadth-first search infobox: space complexity O(|V|); Depth-first search: stack of vertices on the current path plus the visited set (O(|V|) worst case). `chk2.py` / model: queue size 3 max on the 8-node graph, stack depth up to 8 from A.
- Proposed fix: extra.body add: "Space is O(V): the visited set, plus the queue (up to a whole level) or the stack (up to the longest path). On a long chain DFS is the memory hog; on a wide star BFS is." and in limits "less memory when the graph is wide and shallow".
- Status: open

### F7 (primary C1; Minor) BFS panel uses `deque` without the import (Tier 0 triage)
- Where: `model.ts` bfs `code[1]`: `q = deque([start])`; `curriculum.ts` `template`.
- Problem: the panel run exactly as shown fails with `NameError` at the first call. The name is a standard-library class that the lesson never introduces, and `list.pop(0)` would be O(n).
- Evidence: `python3 -I` run in `chk.py`: `no import run: NameError("name 'deque' is not defined")`. Python docs collections: deque gives O(1) appends and pops from both ends.
- Proposed fix: prepend `from collections import deque` as line 0 (and shift `step.line` by 1), or add the comment `# from collections import deque`.
- Status: open

### F8 (primary C3; Minor) Watch note says orange is "the node being looked at", but no node is orange on BFS TAKE steps, and "Checked, already seen" edges never appear on the DFS tab
- Where: `explain.ts` `watch.notice`; `model.ts` `look` steps (`current` empty in bfs); `LEGEND`.
- Lesson says: "Orange is the node being looked at, blue are waiting, dark are finished." Legend: "Checked, already seen" (dashed orange edge).
- Problem: BFS "look" (TAKE) steps set `current: ''`, so the front node is blue until the next EXPAND step, where it turns orange but has already left the lane. The lane chip carries the "next out" caption instead. DFS steps never set `examined`, so the "Checked, already seen" legend entry is never drawn on that tab (the DFS panel skips seen neighbours inside the generator without a visible check). The colour claims are otherwise right: CSS `.gv-node--current` orange, `.gv-node--waiting` blue-soft, `.gv-node--done` ink; `.gv-edge--examined` orange dashed; `.gv-edge--tree` blue.
- Evidence: `chk2.py` output `look cur {''}` for all three BFS presets; `GraphView.css` lines 9, 29-31; `Visual.tsx` passes `examined` through for BFS only (DFS steps `examined: []`).
- Proposed fix: set `current: u` on the BFS look step, so the front node is orange while it is in the lane; hide legend entries that a tab never shows or note "BFS only".
- Status: open

### F9 (primary C4; Minor) List order and coverage: no Easy, a Hard (127) before two Mediums, and no easy bridge problem
- Where: `curriculum.ts` rows: 200 M, 695 M, 133 M, 417 M, 994 M, 286 M (premium), 130 M, 785 M, 127 H, 1091 M, 261 M.
- Problem: all Medium except one Hard placed ninth, followed by two Mediums (1091, 261). No Easy gets a learner started (for example 733 Flood Fill or 1971 Find if Path Exists in Graph, not in the snapshot but standard). 1091 (plain 8-direction BFS) is the natural step right after 994.
- Proposed fix: order 200, 695, 133, 785, 261, 994, 286, 1091, 417, 130, 127. Add an Easy row such as 733.
- Status: open

### F10 (primary C4; Minor) Several row notes depend on concepts the lesson never teaches
- Where: `curriculum.ts` notes for 994, 286 ("Multi-source BFS"), 785 ("2-coloring; a conflict means an odd cycle"), 261 ("no cycle via DFS or DSU"), 417 ("Reverse thinking"), 200 ("count the launches").
- Problem: each note is true and specific, but "multi-source BFS", "2-coloring" and "launches" are not defined in the lesson (see F1). 994's note omits what to return: the answer is levels processed (minutes), and -1 if a fresh orange is left unreached.
- Evidence: `lc-snapshot.json` tags: 994 [Array, Breadth-First Search, Matrix]; 286 [Array, Breadth-First Search, Matrix] (premium, statement unavailable: fit rated from title and tags, **Unverified**); 785 [DFS, BFS, Union-Find, Graph Theory, Graph Coloring, Bipartite Graph]; 261 [DFS, BFS, Union-Find, Graph Theory].
- Proposed fix: add the multi-source sentence from F1; 994 note: "Multi-source BFS: queue every rotten orange at time 0; the answer is the last level reached, or -1 if a fresh orange is left."
- Status: open

### F11 (Info) By-hand example, `why`, pitfalls 2-3 and the cost statement are correct
See Verified OK.

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| By-hand rows: A takes B,C queue [B,C]; B adds D, queue [C,D]; C adds nothing, [D]; D adds nothing, [] | `chk3.py` / `chk.py`-style BFS on rooms A-B, A-C, B-D, C-D, neighbours sorted: queue states B,C / C,D / D / empty | OK; last row is the finished state; neighbour lists in the table match |
| "B and C were found one door from A and D two doors away" | BFS dist on the four-room graph: B=1, C=1, D=2 | OK |
| BFS panel and DFS panel equal an independent BFS/DFS on all 3 presets | `chk.py`: `panel==model True indep True` for A, E, H in both tabs | OK (results BFS A: A0 B1 C1 D2 E2 F2 G3 H3; DFS A: A1 B2 D3 G4 E5 C6 F7 H8) |
| Panel equals brute force on random graphs | `chk.py`: 3000 random graphs (1-9 nodes, 0-14 edges, disconnected included): BFS panel equals edge-relaxation distances, DFS panel equals recursive DFS order | OK, 0 mismatches |
| Verify line "Matches brute force: all 8 distances agree" | `verify.ok` true for all 6 builds; the brute force is an independent relaxation | OK |
| Trace queue lane at every step (init, TAKE, EXPAND) | `chk2.py` step-by-step independent queue simulation for A, E, H | OK, 18 steps each, containers and dist labels equal the simulation |
| "The first time you arrive is the shortest way" (unweighted, mark at enqueue) | Wikipedia BFS pseudocode "shortest path from a given root vertex"; relaxation brute force above | OK |
| "BFS finds shortest paths by edge count; DFS order is not shortest" (pitfall 3) | `chk.py` presets: from H, BFS gives D distance 2, but the DFS visit order is H F C A B D G E, reaching D through the 5-edge tree path H-F-C-A-B-D | OK |
| "Try starting from H and compare the two trees" | H is a preset; BFS tree edges from H differ from DFS tree edges (`dump.json` `tree`) | OK |
| "Keep a visited set ... or the walk never ends" | Bullinaria 11.5 p104: "there is no reason why this basic algorithm should ever terminate ... we would run into an infinite loop" | OK |
| "O(V + E)" for BFS | Wikipedia Breadth-first search infobox: time O(|V| + |E|); cp-algorithms: O(n + m) | OK (BFS panel); DFS panel see F4 |
| Step-to-line mapping, BFS (init 2, look 3, expand 6/7, done 9) and DFS (init 2, look 4, go 9, back 7, done 10) | `chk.py` asserts every `step.line` is in range; lines read against `code[]` | OK (the DFS look step points at `u = stack[-1]` while the choice is on the next line, Info) |
| Colour claims: orange current, blue waiting, dark finished, blue tree edge | `src/components/visuals/GraphView.css` lines 8, 29-31 | OK (F8 for the BFS look step) |
| LC identity, premium (286, 261) | `lc-snapshot.json`; curriculum `premium: true` on both | OK |
| No LC number is quoted in lesson text or variant labels | `grep -n "LC [0-9]" src/lessons/graph-traversal/*` empty | OK |

## Features checked
- Variants: BFS and DFS tabs exist, each with 3 presets named by start node (A, E, H). Input label "START" with a preset selector: present. No grid tab, no recursion tab, no components view, no toggle for mark-at-enqueue vs dequeue, no directed-graph option (none promised except the title's "Grids").
- Predict prompts exist on BFS TAKE steps (when the queue has more than one node) and on DFS LOOK steps with several unvisited neighbours.
- Stats NODES SEEN, QUEUE SIZE / STACK DEPTH exist and match the container length at each step (`dump.json`). The Verify banner and its note ("Checked against repeated edge relaxation on every run") exist.
- The aria-label says "ten edges": true (10 edges in `EDGES`).

## Data hygiene (fields the learner does not see)
- `curriculum.ts` `when` lists connected components, flood fill, grid problems; `core` lists multi-source BFS; `visualization` promises "grid or graph with frontier coloring" and "BFS rings expanding": the lesson has a graph only (this is the same gap as F1 and becomes displayed text if the lesson is changed to teach them).
- `template` has no `from collections import deque` and its `dist[v] = dist[u] + 1; q.append(v)` on one line is fine.
- `core`: "Mark visited on push" agrees with the code but contradicts the displayed analogy (F2).

## C3 by-hand table recomputation
Ran BFS with sorted neighbours on rooms A, B, C, D (A-B, A-C, B-D, C-D):
| TAKE | neighbours | new | queue after | lesson |
|---|---|---|---|---|
| A | B, C | B, C | [B, C] | same |
| B | A, D | D | [C, D] | same |
| C | A, D | none | [D] | same |
| D | B, C | none | [] | same |
No row differs. The by-hand graph is not one of the presets (a 4-cycle, not the 8-node graph); the example does not show the distance table, so the outro's distances are checked separately (B=1, C=1, D=2, correct). The example needs BFS specifically (queue order shown), not DFS. The example hides the "mark at add" subtlety: the visited set column is not shown (F2).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 200 | Number of Islands | good (tags DFS, BFS, Union-Find, Matrix) | grid flood fill, needs F1 |
| 695 | Max Area of Island | good | component size |
| 133 | Clone Graph | good | DFS/BFS with a map, cycles handled by the map as visited set |
| 417 | Pacific Atlantic Water Flow | good | multi-source from borders, climbing inward; note accurate |
| 994 | Rotting Oranges | good | multi-source BFS; note omits the -1 case (F10) |
| 286 | Walls and Gates (premium) | good (rated from title and tags: **Unverified**) | premium flag correct |
| 130 | Surrounded Regions | good | flood from border |
| 785 | Is Graph Bipartite? | good | 2-colouring; note correct (odd cycle) |
| 127 | Word Ladder | good | BFS shortest path in an implicit word graph; Hard |
| 1091 | Shortest Path in Binary Matrix | good | 8-direction BFS, a good "BFS gives shortest" demonstration |
| 261 | Graph Valid Tree (premium) | good (**Unverified**) | note correct (n-1 edges and connected); DSU option belongs to another lesson |
No duplicates with other topics (each number appears only in graph-traversal). Order and Easy gap: F9.

## C5 consistency notes
Analogy mapping:
| Analogy element | Concept element | Note |
|---|---|---|
| maze of rooms with doors | graph with nodes and edges | maps; "doors" are undirected |
| list of rooms already visited | visited set / `dist` / `seen` | maps |
| to-do list of rooms spotted but not entered | queue (BFS) / stack (DFS) | BFS: maps. DFS: the panel's stack is the path, not spotted rooms (F3) |
| "skip it if visited, mark it" on take | nothing in the code | contradicts code and pitfall 1 (F2) |
| "You finish everything one door away, then two" | BFS levels | maps |
| "follow one corridor as deep as it goes" | DFS deepening | maps |
Step-to-code mapping: `how` has no numbered steps; the two loops are described in prose and the example only covers BFS. A learner can predict the first two BFS rows (take A, add B C; take B, add D). For DFS there is no example and the prose order (reverse) does not predict the trace (F3).
Contradictions: F2 (when to mark), F3 (what the stack holds, order), F4 (cost vs panel).

## Unverified claims
- LC 286 and LC 261 (premium): statements not available; fit judged from title and tags.
- "DFS ... uses less memory on wide graphs": true for balanced wide graphs, no source fetched that states it as a rule; marked as F6 (one-sided).

## Resolution
- F1: fixed (retitled "Graph Traversal: BFS and DFS"; when/core/visualization updated; grid tab, components, multi-source go to `fixes/graph-traversal.todo.md`; rows 994, 286, 417, 130 removed, 200/695/1091 kept with a cells-are-nodes note).
- F2: fixed (analogy now marks a room when it is added; pitfall 1 notes D would be queued twice).
- F3: fixed (`how` says the stack holds the current path, one unvisited neighbour at a time, plus the reverse-order sentence; watch note and legend/lane hint say path/top).
- F4: fixed (DFS panel keeps `it = {node: iter(adj[node])}`; O(V+E); panel lines shifted, hints and step.line updated; visit order unchanged on all presets).
- F5: fixed (equal-cost-only plus Dijkstra in `when`; undirected stated in idea intro; tab renamed "BFS: queue, fewest edges").
- F6: fixed (space cost in `extra` and chip; DFS memory claim made two-sided).
- F7: fixed (`preamble: ['from collections import deque']`).
- F8: fixed (BFS look step sets current to the front node; legend per tab, "Checked" only on BFS; orange wording says front/top).
- F9: fixed (order Easy, Medium, Hard; added LC 1971 Easy).
- F10: fixed (untaught-concept notes rewritten; 994/286/417/130 removed to TODO).
- F11: not an issue (info only).
