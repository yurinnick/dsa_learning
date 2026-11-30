# advanced-graphs: Advanced Graph Algorithms (SCC, Bridges, Euler Paths)

Reviewed: 2026-11-29 · Commit: dc7a025 · Sources used (cited): cp-algorithms bridges https://cp-algorithms.com/graph/bridge-searching.html ; cp-algorithms Euler path https://cp-algorithms.com/graph/euler_path.html ; cp-algorithms SCC https://cp-algorithms.com/graph/strongly-connected-components.html ; Princeton algs4 https://algs4.cs.princeton.edu/42digraph/ ; Wikipedia Bridge (graph theory), Eulerian path, Tarjan's strongly connected components algorithm, Hierholzer's algorithm (https://en.wikipedia.org/wiki/ + those titles) ; `docs/content-review/lc-snapshot.json` (tags, premium) ; code I ran (scratchpad `.../scratchpad/ag/t.py`, dump of the real model `.../ag/dump.json` from a throwaway vitest file, now deleted). Fetched, not cited: none (Wikipedia "Strongly connected component" loaded, used only as background). Not read: Bullinaria (does not cover these algorithms). LeetCode statements: GraphQL fetch was denied by the sandbox in this run, so constraint statements (for example "no repeated connections" in 1192, start "JFK" in 332) are Unverified, from memory.

## Scope contract
Concepts the title names: **SCC, Bridges, Euler Paths**. Curriculum `when` (undisplayed): "critical links and articulation points, strongly connected components, using every edge exactly once". `core`: Tarjan low-link bridges, Hierholzer. Chip: "O(V+E)." Two variant tabs: "Tarjan bridges, LC 1192" and "Hierholzer, LC 332".

| Technique (title) | Tab | Definition | Algorithm shown | Existence / precondition | Cost | Panel | Status |
|---|---|---|---|---|---|---|---|
| Bridges | yes | idea.intro: "Such a link is called a bridge" | disc, low, `low[v] > disc[u]`, parent skip | undirected, parallel edges, components (limits) | only "work grows in step with the size of the graph" + chip | `BRIDGE_CODE` | taught, strong |
| Euler paths | yes (directed tickets, LC 332 only) | extra.body: "use every ticket exactly once" (never defines Euler path/circuit) | Hierholzer, post-order append, reverse (extra, why, pitfall 4) | none: no degree conditions, no connectivity, no start-vertex rule, no undirected case | extra: "a thousand tickets means about a thousand steps, plus the sort" | `EULER_CODE` | taught thinly |
| SCC | **no** | absent | absent (no Tarjan stack/root test, no Kosaraju, no transpose, no condensation DAG) | absent | absent | none | **not taught, not scoped out** |

Missing or only touched: SCC entirely (the word never appears in `explain.ts`, `copy.tsx`, `index.ts` or `model.ts`; the only SCC mentions are the undisplayed curriculum `when` and row-802 note "basis for SCC thinking"); Euler existence conditions (0 or 2 odd vertices, in/out degree, start vertex), undirected Euler; articulation points; condensation DAG; recursion depth.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 3 |
| C2 Matches title | fail | 0 | 2 | 0 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | fail | 0 | 1 | 2 |
| C5 Idea and how make sense | fail | 0 | 1 | 3 |

What passes: the by-hand table is correct row by row; every bridge preset (4) and Euler preset (4) matches independent implementations; 3000 random graphs agree for bridges; 3000 random ticket multigraphs agree with the panel on "a valid path from A exists" and 1274 of them on "equals the lexicographically smallest path".

## Findings

### F1 (primary C2; Major) SCC is named in the title and never taught
- Where: title and curriculum `when`; no mention in `explain.ts`, `copy.tsx`, `index.ts` variants.
- Lesson says: title "Advanced Graph Algorithms (SCC, Bridges, Euler Paths)". The explainer is about bridges (idea, analogy, how, when, limits, example, watch) with Hierholzer in `extra`.
- Problem: one of the three named techniques has no tab, step, panel, definition ("strongly connected" is never defined), preset, or scoped-out statement. There is also no SCC row in the LeetCode table (802 is tagged Kosaraju and Tarjan SCC in the snapshot, but its note is cycle detection).
- Evidence: coverage table above. cp-algorithms SCC: "all vertices are reachable from each other"; Kosaraju: two DFS passes, second on the transposed graph in decreasing exit time; Tarjan: lowlink with a stack, a vertex is a component root when `lowlink == index`; condensation graph is a DAG. Princeton: "KosarajuSharirSCC ... compute the reverse postorder of its reverse, G^R. Run standard DFS on G, but consider the unmarked vertices in the order just computed". Wikipedia (Tarjan SCC): "v must be left on the stack if v.lowlink < v.index, whereas v must be removed as the root of a strongly connected component if v.lowlink == v.index"; "runs in linear time".
- Proposed fix: either add a third variant "Tarjan SCC" (reuse the disc/low trace; add a stack lane; root test `low == disc` pops a component; show condensation as a note), or change the title/subtitle to "Bridges and Euler Paths" and add one `limits` sentence "Strongly connected components (Tarjan or Kosaraju) are not covered here". The first also lets 802 and a new SCC row fit.
- Status: open

### F2 (primary C2, also C1/C5; Major) Euler paths: no existence conditions or start-vertex rule, and the panel silently returns a wrong route when no path exists or the start is not A
- Where: `explain.ts` `extra.body` (only Euler text), `model.ts` `EULER_CODE` line `visit("A")`, presets `EULER_GRAPHS`.
- Lesson says: "you hold flight tickets ... starting at A and always preferring the alphabetically smallest destination"; why: "a stuck node can only be the end of the walk".
- Problem: an Euler path exists only under degree and connectivity conditions (undirected: 0 or 2 odd vertices and all edges in one component; directed: out-in = 1 at one vertex, in-out = 1 at another, others equal, or all equal for a circuit). The lesson states none, never says the start must be chosen (LC 2097, a listed row, needs "start where out minus in = 1", which no tab shows), and every preset has a valid path from A. Run exactly as the learner would adapt it, the panel does not detect failure: `[('A','B'),('C','D')]` returns `['A','B']` (2 nodes for 2 tickets); `[('A','B'),('A','C')]` returns `['A','C','B']` (uses a ticket that does not exist as a hop C to B); `[('B','A'),('B','C'),('A','B')]` (valid only from B) returns `['A','B','C','A']`, invalid. The UI's "Matches brute force" check cannot catch this because all presets are valid.
- Evidence: `t.py`: `euler(...)` outputs above, validity check `Counter(zip(path, path[1:])) == Counter(tickets)` is False for all three. cp-algorithms: "an Eulerian path exists if and only if the number of vertices with odd degrees is two (or zero, in the case of the existence of an Eulerian cycle). In addition ... if you remove all isolated vertices from it, you should get a connected graph". Wikipedia (Eulerian path): "zero or two vertices have an odd degree ... If there are exactly two vertices of odd degree, all Eulerian trails start at one of them". Note cp-algorithms' page treats the undirected multigraph and notes a directed version separately; I did not find a directed-degree sentence to quote, so the directed condition is stated from the standard result and is Unverified by a fetched sentence (checked by brute force instead, below).
- Proposed fix: add to `limits` (or a second `limits` paragraph for the Euler tab): "A route that uses every ticket exists only if the tickets form one connected piece and the in and out counts line up: for a path, exactly one city has one more ticket out than in (the start) and one has one more in than out (the end), or all counts are equal (a circuit, any city can start). LC 332 promises a valid itinerary starting at JFK; without that promise, check these counts first, or compare the route length to tickets + 1." Add a preset that violates it ("No route") whose final message says the route has fewer than tickets + 1 nodes.
- Status: open

### F3 (primary C5, also C1; Major) The bridge panel cannot run as shown; five names are never set and `next(timer)` is unexplained
- Where: `model.ts` `BRIDGE_CODE` (all lines), tier-0 row "adj, bridges, disc, low, timer".
- Lesson says: how step 1 "Give it the next time number and set both `disc` and `low` to it"; panel `disc[u] = low[u] = next(timer)`.
- Problem: triage of the tier-0 hits: `adj`, `disc`, `low`, `bridges` are the usual nested-closure shorthand (the panel is the body of `dfs` inside an LC solution, and the trace shows what they hold in the "DISC AND LOW" table and hints). `timer` is not obvious: `next(timer)` needs `timer = itertools.count(1)`; with `count()` the first time is 0 and the trace (first time 1) would disagree with the panel. The panel also starts the DFS with the literal node `"A"`, and nothing shows how `adj` is built (undirected: append both directions). Exactly as shown in a fresh interpreter: `NameError: name 'timer' is not defined`. Wrapped as a function with `adj` (both directions, sorted), `disc={}`, `low={}`, `bridges=[]`, `timer=itertools.count(1)` supplied, it reproduces every preset and the by-hand example (below).
- Evidence: `exec(BR, {})` raised NameError; with the five names supplied, outputs: example `[('C','D')]`, Two triangles `[('F','G'),('C','D')]`, Ring `[]`, Path `D-E, C-D, B-C, A-B`, One edge `[('A','B')]`, all equal to the model `result` strings and to brute force.
- Proposed fix: add a header of comments or lines in the panel (shifts `step.line`): `adj = {u: [...]}  # undirected: each edge stored both ways`, `disc, low, bridges = {}, {}, []`, `timer = itertools.count(1)  # 1, 2, 3, ...`, then `def dfs(u, parent): ...`.
- Status: open

### F4 (primary C5; Minor) Euler panel misses `from collections import defaultdict`, hard-codes `"A"`, and the label says LC 332 whose start is "JFK"
- Where: `model.ts` `EULER_CODE` lines 1 and 8; variant label "Hierholzer, LC 332".
- Problem: `exec` of the panel defines the function but calling it raises `NameError: name 'defaultdict' is not defined` (tier-0 hit confirmed). With the import supplied it is a faithful LC 332 solution: it returns the correct itinerary for both LeetCode examples when `"A"` is replaced by `"JFK"` (`JFK MUC LHR SFO SJC`; `JFK ATL JFK SFO ATL SFO`). Output shape (list of airport strings) matches LC 332.
- Evidence: `t.py` output; 1274 random multigraphs with a valid path from A: panel equals the independent backtracking "smallest path" every time.
- Proposed fix: first line `from collections import defaultdict`; change `visit("A")` to `visit("JFK")` or `visit(start)` with a `start` parameter.
- Status: open

### F5 (primary C1; Minor) Recursion depth is never mentioned and both panels hit Python's limit on long chains
- Where: `limits` (silent), `BRIDGE_CODE`, `EULER_CODE`.
- Problem: both panels are recursive. With the default limit (1000): a path graph of 500 nodes works, 2000 nodes raises `RecursionError`; the same for a 2000-ticket chain in the Euler panel. LC 1192 allows many more nodes (from memory, up to 10^5: Unverified), so the shown code fails there unless the limit is raised or the DFS is made iterative.
- Evidence: `t.py`: `path 2000 RecursionError`, `euler chain 2000 RecursionError`.
- Proposed fix: add to `limits`: "The walk is recursive. A very long chain of nodes needs `sys.setrecursionlimit` (or an iterative version) in Python."
- Status: open

### F6 (primary C1; Minor) Pitfall 3 omits the root exception for articulation points
- Where: `copy.tsx` pitfalls[2].
- Lesson says: "Using `>=` finds articulation points (nodes), not edges."
- Problem: `low[v] >= disc[u]` finds an articulation point at `u` only for non-root `u`; the root is an articulation point only if it has two or more DFS children. Applying `>=` as stated to every node, the root of path A-B-C is wrongly reported (`{'A','B'}` versus the correct `{'B'}`).
- Evidence: my test: path A-B-C, with the root rule `{'B'}`, `>=` applied to the root too `{'A','B'}`. I did not fetch a page with the articulation rule (the cp-algorithms cut-vertex page is not in the verified list): standard result, marked Unverified by source, verified by this run.
- Proposed fix: "Using `>=` gives the test for articulation points (nodes), but the root needs its own rule (two or more DFS children)."
- Status: open

### F7 (primary C1; Minor) The O(V+E) chip is not the cost of the Euler tab, and no cost sentence names V and E
- Where: curriculum `complexity` "O(V+E)." (displayed); `explain.ts` example.outro and `extra.body`.
- Lesson says: "the work grows in step with the size of the graph"; "a thousand tickets means about a thousand steps, plus the sort".
- Problem: the Euler panel sorts the tickets, so it is O(E log E), then O(E) for the walk (lesson admits "plus the sort"; the chip does not). Hierholzer without sorting is O(E) (Wikipedia: "performed in constant time each, so the overall algorithm takes linear time, O(|E|)"). Bridges and Tarjan SCC are O(V+E) (cp-algorithms; Wikipedia: "runs in linear time"). Space (recursion stack, `disc`, `low`) is not stated.
- Proposed fix: chip "Bridges and SCC: O(V+E). Hierholzer: O(E), or O(E log E) with the sort for smallest-first order."
- Status: open

### F8 (primary C5; Minor) `limits` says to start a new walk in each piece but the panel does not
- Where: `explain.ts` `limits.body`, `BRIDGE_CODE` line 11 (`dfs("A", None)`).
- Lesson says: "If the graph has several separate pieces, start a new walk in each one."
- Problem: the panel runs a single `dfs("A", None)`. On two components A-B and C-D it reports only `A-B` (verified), missing `C-D`. No preset is disconnected, so the UI never shows the loop. The statement is correct; the panel does not implement it.
- Evidence: `t.py`: `disconnected A-B, C-D: [('A','B')]`.
- Proposed fix: replace the last panel line with `for s in adj:` / `    if s not in disc: dfs(s, None)`; this changes the final step lines.
- Status: open

### F9 (primary C3; Minor) Legend: "Ticket in use" and "Ticket finished (thick line)" share one swatch; the picture draws two styles
- Where: `model.ts` Euler `legend`, `LEGEND_CLASS` in `TraceLesson.tsx`, `src/styles/styles.css` `.legend i.line`, `GraphView.css`.
- Problem: both entries use kind `line`, which draws a 22x5 px `--blue` bar. In the picture, in-use tickets are `.gv-edge--tree` (blue, 4 px) and finished ones `.gv-edge--mst` (`--blue-dark`, 5 px), so the two legend rows look identical and a learner cannot tell what "thick" means. The bridge-tab legend is fine: "Tree edge" (blue line) matches `.gv-edge--tree`; "Back edge" swatch is a solid orange 3 px bar and the edge is orange dashed 3 px (close); "Bridge (dotted orange)" swatch is a solid orange square while the edge is `--orange-dark` dotted 5 px (swatch shows the hue family, not the dots). `watch.notice` says "a bridge turn into a dotted orange line": the CSS agrees (dotted, `--orange-dark`).
- Proposed fix: give "Ticket finished" its own swatch (for example kind `answer` or a new dark `line`), or drop the parenthesis.
- Status: open

### F10 (primary C4; Major) Two of six rows use none of the title's techniques and no row is an SCC problem
- Where: `curriculum.ts` rows 399 and 886, plus 802.
- Lesson says: 399 "Weighted graph or weighted union-find; path product is the answer." 886 "Bipartite check (2-coloring)." 802 "Directed cycle detection with 3-color DFS (basis for SCC thinking)."
- Problem: 399 (DFS/BFS path product or weighted union-find; snapshot tags: Union-Find, Shortest Path, Bellman-Ford, Floyd-Warshall) and 886 (graph colouring; tags Graph Coloring, Bipartite Graph, Union-Find) are not bridge, SCC or Euler problems; the notes say so honestly but they do not exercise the lesson. 802 (tags include Topological Sort, Kosaraju's Algorithm, Tarjan's SCC Algorithm) is solved by reverse-graph Kahn or 3-colour DFS; SCC is a valid but non-standard route and the lesson does not teach it, so the note's "basis for SCC thinking" has nothing to refer to. 802 is also listed under topological-sort. Net: 3 rows for Bridges/Euler (1192, 332, 2097) and none for SCC.
- Evidence: `lc-snapshot.json` tags above. Intended solutions: 1192 Tarjan bridges (tag Bridge (Graph)); 332 and 2097 Hierholzer (tags Eulerian Path/Circuit).
- Proposed fix: replace 399 and 886 with SCC-flavoured problems if an SCC variant is added (for example 1489 Find Critical and Pseudo-Critical Edges in MST uses bridge/MST ideas; for SCC, 1557 Minimum Number of Vertices to Reach All Nodes (Medium) is a source-count problem related to the condensation DAG; both from memory, not in the snapshot, Unverified), or move 399 to union-find and 886 to graph-traversal if those lessons do not list them. Otherwise keep 802 only as the "cycle detection" bridge to SCC and say so.
- Status: open

### F11 (primary C4; Minor) Row order: three Hards first, no Easy, 332 before the cheaper entries
- Where: `curriculum.ts` problems order 1192, 332, 2097, 802, 399, 886.
- Problem: rises Hard, Hard, Hard, Med, Med, Med (the reverse of easy to hard). No Easy exists for these techniques (no Easy is tagged Eulerian or Bridge in the snapshot), so the list should at least run Medium (802) first, then 1192/332/2097. None is premium (snapshot `paid: false` for all six).
- Proposed fix: order 802, 886, 399, 1192, 332, 2097 (or after F10, 802 then the Hards).
- Status: open

### F12 (primary C4; Minor) Row notes for 2097, 332 and 1192 omit input and output mapping
- Where: `curriculum.ts` rows 1192, 332, 2097.
- Problem: 2097 note "Euler path in a directed graph; start where out - in = 1" is correct, but this exact step (choosing the start, and the circuit fallback when every out = in) is not taught by the Hierholzer tab, which always starts at the first node; 2097 also returns the ordered list of `[start, end]` pairs, not a list of nodes (convert consecutive nodes `route[i], route[i+1]` into pairs, and the nodes are integers, with possible repeated pairs). 332 note "Hierholzer on lexicographically sorted adjacency" is right and matches the tab. 1192 note "Tarjan bridge-finding." is thin: input is `n` plus pairs, output a list of pairs in any order, and (Unverified, from memory) no repeated connections, so skip-by-vertex is safe.
- Proposed fix: 2097: "Out-degree minus in-degree = 1 marks the start (any node if all equal); run Hierholzer from it and return consecutive pairs of the reversed route." 1192: "Build adj both ways, DFS with disc/low from node 0, return each (u, v) with low[v] > disc[u]."
- Status: open

### F13 (primary C5; Minor) The Euler tab has no how-steps, example, analogy mapping or steps tied to the panel
- Where: `explain.ts`: `idea`, `analogy`, `how`, `when`, `example`, `limits` are all about bridges; Euler appears only in `extra` (two paragraphs), pitfall 4 and `why`'s last sentence.
- Problem: a learner who selects the Hierholzer tab reads "how it works" steps that describe `disc` and `low`; the "when" signals ("critical connection", "cut") do not include the Euler signal ("use every ticket/edge exactly once, itinerary"); the tickets are a good analogy but it is only in `extra`. Step messages and panel lines map correctly (lines 2, 3, 5, 6, 7, 8, 9 of `EULER_CODE` are the lines the trace uses), so the mechanism can be followed from the trace.
- Proposed fix: add a numbered list to `extra`: "1. Sort the tickets so pop() gives the smallest destination. 2. visit(u): while u has an unused ticket, spend the smallest and visit its destination. 3. When u has none, append u to the route. 4. Reverse the route." and add "using every edge exactly once, or an itinerary" to `when`.
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "stamp every node with the time you first reached it" / disc and low definitions | cp-algorithms bridges; `t.py` | correct |
| bridge test `low[v] > disc[u]` for tree edge (u,v) | cp-algorithms bridge-searching (`low[to] > tin[v]`); 3000 random graphs vs remove-edge-and-count brute force: 0 mismatches | correct |
| "Skip the one you just came from" (parent) | cp-algorithms: "we need to be careful when ignoring the edge from the parent ... parent_skipped" | correct |
| "Two parallel streets ... never bridges, but this lesson skips the parent by node, so it assumes no repeated edges" | `t.py`: `bridges([('A','B'),('A','B')])` returns `[('A','B')]` (false positive), brute force gives none; cp-algorithms parent_skipped sentence | correct as stated (the LC 1192 "as in" part is Unverified) |
| pitfall 1 "neither is a bridge, so skip the parent by edge id instead" | cp-algorithms: "Alternatively, it's possible to pass to dfs the index of the edge used to enter the vertex" | correct |
| "The graph must be undirected" (bridges) | Wikipedia Bridge (graph theory): bridges are defined for undirected graphs | correct |
| Pitfall 2 "Compare with `disc[v]` on a back edge but with `low[v]` after returning" | code panel lines 5 and 8; both orders give the same bridges only on simple graphs; mixing gives wrong low for deeper graphs | plausible, mechanism correct |
| Tarjan's bridge algorithm is linear, 1974 | Wikipedia Bridge: "The first linear time algorithm ... was described by Robert Tarjan in 1974" | correct (not stated in lesson) |
| why: "A DFS tree edge u-v can only be bypassed by a back edge that starts in v's subtree and lands on u or above" | standard; matches step message line 9 | correct |
| Hierholzer: stuck node appended, route reversed | `t.py`; Wikipedia Hierholzer: linear, O(|E|); cp-algorithms Euler page | correct |
| pitfall 4 example "A→B, A→C, C→A", "B appended first, ends up last" | model preset "Dead end first": `A C A B` | correct |
| "always preferring the alphabetically smallest destination" yields the lexicographically smallest valid itinerary | 1274 random multigraphs: 0 mismatches vs backtracking smallest | correct |
| Every preset result and `verify.ok` | dump.json: Two triangles `F-G, C-D`, Ring `none`, Path 4 edges, One edge `A-B`; Euler `A C A B`, `A B A C B C`, `A B C A`, `A`; all `ok: true` | correct |
| Stats row on first and last step (VISITED, BRIDGES FOUND, DFS DEPTH; TICKETS USED, CALL DEPTH, ROUTE LENGTH) | dump.json stats0/statsN: 0 of n to n of n, depth 0 at both ends, route length edges+1 | consistent |
| Step messages' arithmetic (low[F] = min(4, low[G] = 7) = 4, and so on) | read all 39 messages of Two triangles against `t.py` disc/low | consistent |
| Step-to-code lines (bridges 1,3,4,7,8,9,10,11; Euler 2,3,5,6,7,8,9; 0-based) | read `snap` calls against `BRIDGE_CODE`/`EULER_CODE` | consistent (back-edge snap uses line 4, the `if v in disc` test, while the update is line 5; acceptable) |
| Panel wrapped with state supplied equals the model | `t.py` | identical on every preset |

## Features checked
- Variants: two exist (`bridges`, `euler`). Presets: 4 + 4. No custom graph input and no SCC tab.
- "Predict" prompts exist on bridge tests and on Euler multi-ticket choices (`decision`, `options`); not promised in prose.
- Stats chips, "DISC AND LOW" / "TICKETS LEFT" table title, DFS path lane and ITINERARY lane exist and match the watch text: "ROUTE, BUILT BACKWARDS" and "the last step reverses the list" (lane title changes to ITINERARY when reversed). The watch text names "On the DFS path", "Finished" and "dotted orange line": all appear in the legend or CSS. "Current" highlight: `.gv-node--current` orange, ok.
- Features promised but absent: none beyond the title's SCC (F1).

## Data hygiene (fields the learner does not see)
- `template` is the bridge DFS only (`if v in disc`, `bridges.append`); it uses `next(timer)` the same way (same shorthand as F3) and has no SCC or Euler template. Minor.
- `core` names Tarjan low-link and Hierholzer; no SCC. `when` names "articulation points" and "strongly connected components", neither taught. Minor each (undisplayed), but both contradict the displayed title (see F1).
- `visualization`: "DFS tree with back-edges drawn; show disc and low numbers and highlight bridges in red." Back edges are drawn dashed orange, bridges dotted dark orange (not red). Minor.

## C3 by-hand table recomputation
Graph A, B, C, D, edges A-B, A-C, B-C, C-D (undirected), DFS from A, neighbours in sorted order. Code: `bridges([('A','B'),('A','C'),('B','C'),('C','D')], 'A')` (panel wrapped with `adj`, `disc`, `low`, `bridges`, `timer=itertools.count(1)`) returns `[('C','D')]`. Hand trace with the panel's rules:

| Row (lesson) | Recomputed | Match |
|---|---|---|
| D from C: disc 4, low 4; 4 > 3 true; bridge C-D | disc[D]=4, low[D]=4, disc[C]=3 | yes |
| C from B: disc 3, low 1 (edge back to A); 1 > 2 false | A is visited and is not C's parent B, so low[C]=1; disc[B]=2 | yes |
| B from A: disc 2, low 1; 1 > 1 false | low[B]=min(2, low[C]=1)=1, disc[A]=1 | yes |
| Result: only C-D | `[('C','D')]` | yes |

Intro "The walk from A visits A, B, C, D with times 1, 2, 3, 4" matches. Last row is the answer. The example graph is not a preset (presets are "Two triangles", "Ring of 6", "Path of 5", "One edge"); the lesson does not claim it is. The table needs bridge-finding (a brute force would not produce disc/low), so it fits the topic. All variant labels and preset names refer to bridges or tickets. There is no by-hand example for the Euler tab. The `watch.notice` words (d, l, "On the DFS path", "Finished", "ROUTE, BUILT BACKWARDS") exist in the model.

Also run: the bridges panel on 3000 random connected simple graphs (2-9 nodes) vs remove-edge-and-check-connectivity: 0 mismatches. Euler: 3000 random ticket multigraphs on up to 5 nodes (loops and repeats allowed): the panel's output is a valid path exactly when a valid path from A exists (0 mismatches), and equals the lexicographically smallest valid path in all 1274 cases that have one. I did not write an SCC check since no SCC panel exists.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 1192 | Critical Connections in a Network (Hard) | good | Intended solution is Tarjan bridges; tags Biconnected Component, Bridge (Graph). Matches the Tarjan tab; recursion depth caveat (F5); thin note (F12). |
| 332 | Reconstruct Itinerary (Hard) | good | Hierholzer with smallest-first adjacency; tags Eulerian Path, Eulerian Circuit. Matches the Hierholzer tab; panel start "A" vs "JFK" (F4). |
| 2097 | Valid Arrangement of Pairs (Hard) | good, partly taught | Euler path, start where out - in = 1; the tab never shows start selection or the pairs output (F2, F12). |
| 802 | Find Eventual Safe States (Med) | weak | Tagged Tarjan SCC/Kosaraju/Topological Sort, but standard solution is 3-colour DFS or reversed-graph Kahn; also listed in topological-sort. Not SCC as taught. |
| 399 | Evaluate Division (Med) | weak | Weighted graph path product or weighted union-find; none of bridge, SCC, Euler. |
| 886 | Possible Bipartition (Med) | weak | 2-colouring; none of the three techniques. |

None premium (snapshot). Order Hard-first (F11). No duplicate within the topic; 802 appears in two topics (justification is only that SCC and topological sort are related; see F10).

## C5 consistency notes
Analogy mapping (town and notebook):
| Analogy element | Concept element |
|---|---|
| junction | node |
| street | edge |
| notebook number | `disc` |
| smallest number the far side can get back to without this street | `low` |
| "walk back the way you came only when every street is used up" | DFS backtracking / recursion return |
| "a street whose far side can only get back through that same street" | bridge |
Unmapped: "explore ... leave by an unexplored street if there is one" (DFS choice order, sorted in the model, not said). The analogy covers bridges only; tickets in `extra` map: ticket = directed edge, city = node, "stuck" = no unused out-edge, "built backwards" = post-order list. Not analogised for SCC (absent).

How-steps vs panel (bridges): step 1 = lines 1; step 2 = lines 2-3; step 3 = lines 4-5; step 4 = lines 6-8; step 5 = lines 9-10. In order and complete (step 1's `timer`/`disc`/`low` are set outside the panel: F3). Running the how-steps on the by-hand example reproduces the four table rows exactly. A newcomer can predict the first two rows (D and C): yes, with the notebook analogy.

Consistency: `limits`, `idea`, `how`, `why` and pitfalls agree on parent skipping; pitfall 1 and `limits` agree on parallel edges; `idea.intro` says "Testing each link by deleting it ... is slow", which matches the brute-force check in the model (that check is the verify, O(E(V+E)); correct). The idea sentence "A link with no way around it shows up in that single walk" is accurate. Contradictions: title promises SCC (F1); `watch.notice` and `extra` describe both tabs but `how`/`example` describe only one (F13); `limits` promises a per-component loop that the panel lacks (F8).

## Unverified claims
- LC 1192 constraint "no repeated connections" and n up to 10^5, LC 332 start "JFK" and "at least one valid itinerary", LC 2097 output as list of pairs: LeetCode GraphQL request was blocked in this run; stated from memory.
- The directed Euler existence conditions (out-in = 1 start, in-out = 1 end): the fetched cp-algorithms page covers undirected degrees; the directed rule was verified by brute force on 3000 random ticket multigraphs (panel validity equals existence) but not by a quoted sentence.
- Articulation-point rule with root exception (F6): not quoted from a fetched page; reproduced by code.
- Suggested replacement rows 1489 and 1557 (F10): not in the snapshot.

## Resolution
- F1: fixed (retitled to "Advanced Graph Algorithms (Bridges, Euler Paths)"; chip, `when`, `core`, `visualization` updated; SCC tab recorded in `fixes/advanced-graphs.todo.md`).
- F2: fixed (Euler panel and model check out-in counts and the final route length and return `[]` with a "No route" step; two new presets "No route (counts)" and "No route (split)"; existence conditions and start rule added as a third `extra` paragraph because `limits` is capped at 420 characters; start-selection tab in TODO).
- F3: fixed (bridges panel `preamble` defines import, `adj`, `disc`, `low`, `bridges`, `timer`).
- F4: fixed (Euler preamble imports `Counter`, `defaultdict`; tab relabelled "Hierholzer (related to LC 332)"; panel keeps start "A", stated in the text).
- F5: fixed (recursion-limit sentence in `limits`).
- F6: fixed (pitfall 3 now names the root rule).
- F7: fixed (chip: Bridges O(V+E); Hierholzer O(E), or O(E log E) with the sort).
- F8: fixed (panel ends with `for s in adj: if s not in disc: dfs(s, None)`; step lines adjusted).
- F9: fixed ("Ticket finished" now uses the `dark` swatch).
- F10: fixed (rows 802, 399, 886 removed; listed in TODO).
- F11: fixed (remaining rows are Hard only, in taught order; no Easy exists, noted in TODO).
- F12: fixed (rewrote notes for 1192, 332, 2097).
- F13: todo (only a `when` sentence for the Euler signal added; how-steps, analogy and example in TODO).
