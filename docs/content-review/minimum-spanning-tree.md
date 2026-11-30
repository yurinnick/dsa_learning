# minimum-spanning-tree: Minimum Spanning Tree (Kruskal / Prim)

Reviewed: 2026-11-29 · Commit: dc7a025 · Sources used (cited):
- Bullinaria, *Lecture Notes for Data Structures and Algorithms*, 11.8 Minimal spanning trees, printed pages 113-117 (footers).
- cp-algorithms, Kruskal: https://cp-algorithms.com/graph/mst_kruskal.html (200)
- cp-algorithms, Prim: https://cp-algorithms.com/graph/mst_prim.html (200)
- Princeton algs4 4.3: https://algs4.cs.princeton.edu/43mst/ (200)
- Wikipedia, Minimum spanning tree: https://en.wikipedia.org/wiki/Minimum_spanning_tree (200)
- `docs/content-review/lc-snapshot.json` (LeetCode tags for 1584, 1135, 1489, 1168)
- Code I ran: Python (independent Kruskal with path halving, independent heap Prim, brute force over all (n-1)-edge subsets; the lesson's two code panels run verbatim via `exec`), and a throwaway vitest on the real `model.ts` (deleted).

Fetched, not cited: none.

## Scope contract
Concepts the title and subtitle name: minimum spanning tree, Kruskal, Prim. From `curriculum.ts` `when`/`core`: connect all nodes at minimum cost, Kruskal sorts edges + DSU, Prim grows from a node with a min-heap of crossing edges.

| Concept | Status |
|---|---|
| definition: spanning tree, no loops, n-1 edges, minimum total weight | taught (idea.intro); "of a connected graph" is only in `limits` |
| spanning forest for a disconnected graph | not named; two-components preset ends with "no spanning tree exists" and a non-zero total (F5) |
| greedy / cut property as the reason | taught in `why` (cut property); cycle property not named; precondition of the cut argument omitted (F4) |
| uniqueness only when weights are distinct | "Equal weights allow several trees" is stated; the converse is not, and nothing implies "always unique" (Info F10) |
| Kruskal: sort, union-find, skip same-root, stop at n-1 | taught (how 1-4, tab, code). Panel's find has no compression or rank (F1) |
| Prim: one tree, min-heap of crossing edges, stale entries | taught (how 5-6, tab, code, pitfall) |
| costs: Kruskal O(E log E), Prim O(E log V) | one chip "O(E log E)" and "extra" say both are E log E; true for the heap version, Prim O(V^2) not taught (F6) |
| when to prefer which (dense vs sparse) | only a weak "plain list vs neighbour lists" remark (F6); PDF p116-117 makes dense/sparse the deciding factor |
| by-hand example | Kruskal only; Prim has no hand-worked table (Info) |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 2 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | fail | 0 | 1 | 2 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 1 |

Both models, both panels, and the by-hand table are numerically correct. 400 random weighted graphs (n 2-9, up to 13 edges, weights 1-6, 208 of them disconnected): both models' total, edge count and `verify.ok` equal an independent Kruskal, an independent Prim and brute force. 3000 random graphs (n 1-9, 731 disconnected): both code panels (Prim with only the two heapq imports supplied) equal the reference, including `-1` on disconnected graphs. The defects are the panel's hidden cost, a legend swatch, and omissions.

## Findings

### F1 (primary C1, also C5; Major) Kruskal panel's `find` has no path compression or union by rank, so the stated O(E log E) does not hold for the code shown
- Where: `model.ts` `KRUSKAL_CODE` lines 2-4 and 10; `explain.ts` `extra.body`; curriculum `complexity`
- Lesson says: "With E edges, both run in time proportional to E times the log of E" and chip "O(E log E)."; panel: `while parent[x] != x: x = parent[x]` and `parent[ra] = rb`
- Problem: with a plain parent walk and arbitrary linking, one `find` can walk O(V) links, so the loop is O(E*V) in the worst case. The sort is E log E, the union-find is not near-constant. The how-steps never mention compression or rank, so the learner cannot know the cost needs them. Worst case: chain edges (i,i+1) weight 1, then many edges (0,j) weight 2, then one heavy closing edge so the `break` never fires early.
- Evidence: I counted parent hops in the panel's `find`: n=200, E=396: 58,312 hops; n=400, E=796: 236,612; n=800, E=1,596: 953,212 (quadrupling when n doubles, i.e. Theta(n^2)). Algs4: "a union-find data structure to identify those that create cycles" with time "proportional to E log E"; cp-algorithms Kruskal: the simplest version "having O(M log M + N^2) time complexity", and the O(M log N) version needs DSU. PDF p116: "implementations of that which can be achieved with overall time complexity O(e log2 e)".
- Proposed fix: make the panel's `find` halve paths (`parent[x] = parent[parent[x]]` inside the loop) and link by size, or add a comment "# add path halving + union by size for near-constant find; this plain version is O(V) per find in the worst case", and link to the union-find topic.
- Status: open

### F2 (primary C3; Major) Legend swatch "Kept edge (dark blue)" is drawn in the lighter blue, which the Prim tab uses for non-kept heap edges
- Where: `model.ts` `LEGEND_KRUSKAL` and `LEGEND_PRIM` (`kind: 'line'`); `TraceLesson.tsx` `LEGEND_CLASS.line = 'line'`; `styles.css` `.legend i.line { background: var(--blue) }`; `GraphView.css`
- Lesson says: legend "Kept edge (dark blue)"; `explain.ts` watch.notice "a kept edge turns dark blue"
- Problem: the swatch is `--blue` = #1D4ED8. Kept edges are drawn with `.gv-edge--mst` = `--blue-dark` = #1E3A8A. In the Prim tab, edges waiting in the heap use state `tree` (`.gv-edge--tree`, stroke `--blue`, width 4), the same colour as the swatch, and no legend entry names them. So the swatch labelled "kept" matches the candidate edges, not the kept ones.
- Evidence: CSS values above; `Visual.tsx` `graphEdges` returns `'mst'` for accepted and `'tree'` for `heapEdges`.
- Proposed fix: add a legend kind whose swatch uses `--blue-dark` for "Kept edge", and add "Edge waiting in the heap (blue)" to the Prim legend. At minimum drop "(dark blue)" and add the candidate entry.
- Status: open

### F3 (primary C1; Minor) Kruskal's skip message says "the cheaper edges already connect these nodes", false when weights tie
- Where: `model.ts` `kruskalModel` skip step
- Lesson says: "Skip B-D: adding it would close a cycle, and the cheaper edges already connect these nodes."
- Problem: in the "Equal weights" preset, B-D (2) is skipped because A-B, A-D, B-C (all weight 2) connect B and D. Those are equal, not cheaper. Same wording on "Two components" is fine only because those edges really are cheaper.
- Evidence: dumped step messages for Kruskal / Equal weights.
- Proposed fix: "...and edges no heavier than this one already connect these nodes."
- Status: open

### F4 (primary C1; Minor) The cut-property statement omits the condition the greedy argument needs, and the "idea" sentence describes only Kruskal
- Where: `copy.tsx` `why`; `explain.ts` `idea.intro`
- Lesson says: "split the nodes into any two groups, and the cheapest edge crossing the split belongs to some minimum spanning tree" and "build it by repeatedly taking the cheapest edge that does not make a loop"
- Problem: the statement alone is true, but greedy needs it applied to a cut that none of the already chosen edges cross (otherwise "belongs to some MST" says nothing about the tree built so far); "the cheapest" should be "a cheapest" when weights tie. The cycle property (the heaviest edge of a cycle is never needed), which is what makes Kruskal's skip safe, is not named. The idea sentence "the cheapest edge that does not make a loop" is Kruskal; Prim picks the cheapest edge leaving the tree.
- Evidence: algs4 43mst: "Cut property: Given any cut in an edge-weighted graph (with all edge weights distinct), the crossing edge of minimum weight is in the MST"; Wikipedia: cycle property "if the weight of an edge e of C is larger than any of the individual weights of all other edges of C, then this edge cannot belong to an MST". PDF p115 proves Prim by exchange (X1 with f replaced by e).
- Proposed fix: "...and the cheapest edge crossing the split belongs to some minimum spanning tree, as long as no edge you already chose crosses that split. Kruskal's cut is a set versus the rest; Prim's is the tree versus the rest. Skipping an edge that closes a loop is safe for the mirror reason: the heaviest edge on a loop is never needed."
- Status: open

### F5 (primary C2, also C1; Minor) Disconnected graphs: no mention of a spanning forest, and the two tabs show different non-zero totals
- Where: `explain.ts` `limits.body`; `model.ts` stats, `Two components` preset
- Lesson says: "If it is not connected, no spanning tree exists"; the final message "Only 4 of the 5 edges needed were found"
- Problem: true, but the Total weight stat ends at 8 in the Kruskal tab and 3 in the Prim tab for the same graph. Kruskal has built a minimum spanning forest (weight 8, both components); Prim has only reached A's component. Neither is explained, so the learner sees two "totals" and no result.
- Evidence: model dump: Kruskal "Tree edges 4 / 5", total 8, "Sets left 2"; Prim "Tree nodes 3 / 6", total 3. cp-algorithms Kruskal: "If the graph is disconnected, the same procedure produces a minimum spanning forest instead"; Wikipedia: "A minimum spanning forest ... is a union of the minimum spanning trees for its connected components".
- Proposed fix: in `limits`, add "A disconnected graph has a minimum spanning forest instead, one tree per component: Kruskal builds all of it, Prim from one start only builds the start's component." Optionally say so in the final message.
- Status: open

### F6 (primary C2; Minor) No dense-versus-sparse guidance; Prim O(V^2) not taught; chip covers only one cost
- Where: `explain.ts` `extra.body`; curriculum `complexity`
- Lesson says: "Kruskal ... is handy when you already have a plain list of edges. Prim ... suits graphs stored as neighbour lists. With E edges, both run in time proportional to E times the log of E"
- Problem: true for the lazy-heap Prim shown, but the textbook decision between the two is edge density, and the array Prim in O(V^2) beats both on dense graphs (LeetCode 1584 is exactly that case). The learner is told they are equivalent. The single chip "O(E log E)" does not mention Prim's O(E log V).
- Evidence: PDF p116: "the choice between Prim's algorithm and Kruskal's algorithm depends on the connectivity of the particular graph"; p117: "if the graph is highly connected ... O(n^2 log2 n) and be slower than the optimal O(n^2) versions of Prim's algorithm". cp-algorithms Prim: "Dense graphs: O(n^2)", "Sparse graphs: O(m log n)".
- Proposed fix: add one sentence to `extra`: "On a graph with about V^2 edges, Prim without a heap (keep the cheapest known edge to each outside node, scan for the smallest) takes O(V^2) and beats sorting all E edges; on sparse graphs both are about E log E." Chip: "Kruskal O(E log E); Prim O(E log V) with a heap".
- Status: open

### F7 (primary C5; Minor) Prim panel does not run as shown, and its input shape is not stated
- Where: `model.ts` `PRIM_CODE`
- Lesson says: line 5 `heappush(heap, (w, u, v))`, line 9 `heappop(heap)`
- Problem: neither is imported. The panel also never says that `adj[u]` is a list of `(neighbour, weight)` pairs and that `start` is any node.
- Evidence: `exec` in a fresh namespace then calling `prim(...)`: `NameError: name 'heappush' is not defined`. With only `heappush`/`heappop` supplied it matches the reference on all 3000 random graphs. Matches `tier0-code-panels.md`.
- Proposed fix: first line `from heapq import heappush, heappop`; comment `# adj[u] = [(v, w), ...]`.
- Status: open

### F8 (primary C3; Minor) Legends omit two colours the picture uses
- Where: `model.ts` `LEGEND_KRUSKAL`; `Visual.tsx` `graphNodes`
- Problem: in the Kruskal tab, the two end nodes of the tested edge turn orange (`current`, `.gv-node--current`) and are not in the legend; the only orange entry is "Edge being tested". Prim's heap-edge colour is covered in F2.
- Evidence: `Visual.tsx`: `state = ... cur.a === i || cur.b === i ? 'current'`; `GraphView.css` `.gv-node--current { fill: var(--orange) }`.
- Proposed fix: add `{ label: 'Ends of the tested edge', kind: 'current' }`.
- Status: open

### F9 (primary C4; Minor) The list is thin and the 1584 note relies on an algorithm the lesson does not teach
- Where: `curriculum.ts` rows 1584, 1135, 1489, 1168
- Lesson says: 1584 "Complete graph with Manhattan weights; Prim O(n²) or Kruskal."
- Problem: only two of the four rows are free (1584, 1489) and the other two are premium; there is no Easy. The 1584 note names Prim O(n^2), which is the array version the lesson never shows (the heap version on a complete graph is O(n^2 log n), the same as Kruskal). Nothing in the list asks for Prim specifically. Fit itself is good (see table).
- Evidence: snapshot tags; I ran a Kruskal and an O(n^2) array Prim on 300 random Manhattan point sets: equal totals on all.
- Proposed fix: reword 1584: "Every pair of points is an edge with weight |dx|+|dy|, so E is about n^2/2: build the edges and run Kruskal, or use array Prim in O(n^2) (cheapest known distance to the tree for each point)." Note in the topic text that only 1584 and 1489 are free.
- Status: open

### F10 (Info) Uniqueness
- Lesson: "Equal weights allow several trees, all with the same total." Correct (PDF p114: "there will not necessarily be a unique minimal spanning tree"; Wikipedia: with distinct weights "there will be only one, unique minimum spanning tree"). Nothing says the MST is always unique. The converse (distinct weights give exactly one tree) is not stated, and in the "Equal weights" preset both tabs pick the same tree, so the learner never sees two different ones. No change required; a one-line addition would help.

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "a spanning tree ... connects every node with no loops, so it always uses exactly one edge fewer than there are nodes" | PDF p113-114: "a connected graph without circles is a tree"; "a subgraph that is a tree which connects all the vertices" | OK (for a connected graph) |
| "the minimum spanning tree is the one whose weights add up to the least" | PDF p114 "total weight less than or equal to the total weight of every other spanning tree" | OK |
| Kruskal how 1-4 (sort, own sets, roots, `parent[ra] = rb`, stop at n-1) | panel verbatim vs reference, 3000 random graphs | OK |
| Prim how 5-6 and pitfall "Prim pushes edges lazily ... Re-check `v in seen`" | PDF p114 (Prim); model dump shows stale pops (Classic: 5 skipped) | OK |
| "The graph must be connected and the edges must be undirected." | Wikipedia (undirected graph); cp-algorithms | OK |
| "A minimum spanning tree is not a set of shortest routes" | by definition; PDF p113 minimises total length | OK |
| "roughly E times 10 for a thousand edges" | log2(1000) = 9.97 | OK |
| Both tabs' totals for all presets (Classic 39, Equal weights 9, Single edge 4, Two components -1) | models, panels and brute force agree | OK |
| 400 random graphs: total, edge count, `verify.ok` | independent Kruskal, Prim, brute force | 0 mismatches |
| Step-to-line mapping (Kruskal init 1, sort 5, consider 7, find 8, skip 9, union 10, add 11, break 12, done 13; Prim init 1, expand 6, pop 9, skip 10, add 11, push 12, done 13) | compared with 0-based `code` indices | all point at the matching panel line |
| Stats shown: Kruskal "Edges looked at / Tree edges / Sets left / Total weight"; Prim "Tree nodes / Heap size / Stale edges skipped / Total weight" | dump, last step of every preset | consistent with the traces |
| Prim invariant "the heap holds every edge leaving it [the tree]" | edge (x,y) is pushed when x joins while y is outside and stays until popped | OK (plus stale entries) |
| watch.notice: merged nodes labelled with their set, heap edge nodes show cheapest cost, tree nodes `done`, rejected chip fades | `Visual.tsx`, `minimum-spanning-tree.css`, `GraphView.css` | OK (except the "dark blue" swatch, F2) |

## Features checked
- Variants: Kruskal and Prim tabs exist; four presets (Classic, Equal weights, Two components, Single edge), shared by both tabs. No custom graph input is promised and none exists (`inputLabel: 'GRAPH'` with presets only).
- "The lesson has a tab for each so you can compare": true. The two tabs use different counters ("Edges looked at" vs "Tree nodes"), so the stats are not directly comparable; the Total weight is the comparable one.
- Predict prompts (`decision` steps): Kruskal asks "Add or skip", Prim "which edge leaves the heap first"; both have answers computed from the model.
- No LeetCode numbers appear in lesson text or variant labels.

## Data hygiene (fields the learner does not see)
- `curriculum.ts` `visualization`: "accepted edges turn green, rejected (cycle) edges turn red". The lesson draws accepted edges dark blue and rejected ones as faded dashed grey. Fix: "accepted edges turn dark blue, rejected (cycle) edges fade to dashed grey". Counted Minor (C3).
- `template`: `if union(a, b)` assumes a `union` that returns False when already joined; fine as a sketch.
- `core` and `when`: correct.

## C3 by-hand table recomputation
Input is its own graph (A-B 4, A-C 1, B-C 2, B-D 5, C-D 8), not a preset. Recomputed with the lesson's own algorithm (`parent[ra] = rb`, plain `find`):

| Edge | Roots | Decision | Total | Lesson |
|---|---|---|---|---|
| A-C 1 | A, C | keep | 1 | same |
| B-C 2 | B, C | keep | 3 | same |
| A-B 4 | C, C | skip | 3 | same |
| B-D 5 | C, D | keep, 3 edges, stop | 8 | same |
| C-D 8 | D, D (would be skipped) | not reached | 8 | "never even looked at": correct, the loop breaks at 3 edges |

Brute force over all 3-edge subsets: 8 of the 10 subsets are spanning trees, totals 8, 10, 11, 11, 13, 14, 14, 17; the minimum is 8, so "nothing cheaper" is correct. No row differs. The example needs Kruskal's skip rule (row 3 is the skip). It shows Kruskal only; no Prim table.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 1584 | Min Cost to Connect All Points | good | Tags Union-Find, MST, Prim, Kruskal. Intended solution is MST on the complete Manhattan graph (verified Kruskal = array Prim on 300 random sets). Also in union-find: justified, it is the standard Kruskal-plus-DSU problem and belongs here first. Note mentions Prim O(n^2), not taught (F9) |
| 1135 | Connecting Cities With Minimum Cost | good (Unverified, premium) | Premium, flagged `premium: true`. Tags MST, Union-Find, Heap. "Direct Kruskal; fail if components > 1" matches the panel's `-1` return. Statement not available |
| 1489 | Find Critical and Pseudo-Critical Edges in MST | good (Hard) | Tags MST, Union-Find, Kruskal, Prim. Standard solution is exactly "re-run Kruskal excluding or forcing each edge". Needs the tie behaviour the lesson only mentions in passing |
| 1168 | Optimize Water Distribution in a Village | good (Unverified, premium) | Premium. Virtual node 0 joined to each house with the well cost, then MST: the standard solution (tags MST, Prim, Kruskal) |

Order is Medium, Medium, Hard, Hard; there is no Easy MST problem in the snapshot. All four problems with the Minimum Spanning Tree tag in the snapshot are listed. Only 1584 and 1489 are free, so the list is thin for teaching both algorithms; nothing exercises Prim specifically.

## C5 consistency notes
- Analogy mapping: villages = nodes, routes = edges, price = weight, "wasted if already linked through other cables" = cycle/same set. Kruskal's list-by-price and Prim's "start from one village" map to the two tabs. The min-heap and the union-find set have no analogy element; they are defined in the how steps.
- Idea, how, why and pitfalls use the same terms (set, root, seen, stale). Idea's "cheapest edge that does not make a loop" fits Kruskal only (F4).
- A newcomer can predict the first two Kruskal rows after idea and how. For Prim the first rows follow from how step 5-6.
- Step-to-line mapping verified (Verified OK table). The `how` steps cover every panel line except `find`'s internals; the cost of that loop is the gap in F1.

## Unverified claims
- 1135 and 1168 statements (premium, not available); fit rated from title and tags.
- Whether the live site ships exactly this CSS; I judged colours from the repository files, not a screenshot.

## Resolution
- F1: fixed. Kruskal panel now has path halving in `find` and union by size (new `size` array, one added line); the model does the same, `step.line` and hints shifted (union 11, add 12, break 13, done 14); explainer and chip say O(E log E) holds with these.
- F2: fixed. Kept-edge swatch uses `dark`; Prim legend gains "Edge waiting in the heap (blue)".
- F3: fixed. Skip message now says "edges no heavier than this one".
- F4: fixed. Cut property states no chosen edge crosses the cut and "a cheapest edge"; cycle property named; idea sentence covers both algorithms.
- F5: fixed. `limits` explains the spanning forest and why Total weight ends at 8 (Kruskal) vs 3 (Prim) on Two components; final Kruskal message says the kept edges form a spanning forest.
- F6: fixed. `extra` adds dense vs sparse guidance and array Prim O(V^2); chip lists both costs.
- F7: fixed. Prim `preamble` imports `heappush`/`heappop` and states the `adj` shape; Kruskal preamble states the `edges` shape.
- F8: fixed. Kruskal legend gains "Ends of the tested edge".
- F9: fixed. 1584 note reworded; notes for 1135, 1489, 1168 made specific (premium flags kept); no verified Easy/Medium row fits, so none added (todo for a Prim-specific exercise).
- F10: fixed in passing: `limits` now says distinct weights give exactly one tree.
- Hygiene (`visualization`): fixed in curriculum JSON.
