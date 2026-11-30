# shortest-paths: Shortest Paths (Dijkstra, Bellman-Ford, Floyd–Warshall, 0-1 BFS)

Reviewed: 2026-11-29 · Commit: dc7a025 · Sources used (cited): Bullinaria DSA notes (`scratchpad/refs/dsa.txt`) 11.6 Dijkstra p105-110 (Version 1 O(n²) p107, Version 2 heap p109-110) and 11.7 Floyd p111-112 (printed footers); cp-algorithms https://cp-algorithms.com/graph/dijkstra.html , https://cp-algorithms.com/graph/bellman_ford.html , https://cp-algorithms.com/graph/01_bfs.html ; Wikipedia https://en.wikipedia.org/wiki/Bellman%E2%80%93Ford_algorithm ; Princeton https://algs4.cs.princeton.edu/44sp/ ; `docs/content-review/lc-snapshot.json` (identity, premium, tags); code I ran in `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/sp/` (`chk.py`, `x.py`, `y.py`, `dump.json`; the throwaway `src/__scratch.test.ts` was deleted). Fetched, not cited: none. Not read: LeetCode statements and editorials (fit judged from tags and the standard solution, with reference solutions for 787 and 1334 run).

## Scope contract
Concepts the title names: Dijkstra, Bellman-Ford, Floyd–Warshall, 0-1 BFS. No subtitle. Curriculum `when` (undisplayed): weighted graphs, minimum cost, at most K edges, all-pairs on small graphs. `core` (undisplayed): Dijkstra with min-heap (non-negative), Bellman-Ford V-1 rounds (negatives, "at most K stops" by limiting rounds), Floyd–Warshall DP O(V³), 0-1 BFS deque. Chip (displayed): "Dijkstra O((V+E) log V); Bellman-Ford O(VE); Floyd O(V³)." Tabs: Dijkstra, heap (LC 743); Bellman-Ford, rounds; 0-1 BFS, deque (LC 1368).

| Technique | Definition / idea | How-steps | Code panel | Trace tab | By-hand example | Precondition and failure | Cost stated | LeetCode row |
|---|---|---|---|---|---|---|---|---|
| Dijkstra | idea, analogy | 5 numbered steps ("How Dijkstra works") | yes | yes, 4 presets | yes (4 nodes, 5 pops) | "no road has a negative cost"; limits; no counterexample | chip only; no O(V²) array form | 743, 1631, 778, 1514, 505 |
| Bellman-Ford | one paragraph in `extra`, "Switch the tab" in `watch` | none (one paragraph) | yes | yes, 4 presets (bad order, early exit, neg. cycle, unreachable cycle) | none | negative cycle only (limits, pitfall 3) | chip "O(VE)" only | 787 (note says "copy dist each round"; panel does not copy) |
| Floyd–Warshall | NONE | none | none | none | none | none | chip "O(V³)" only | 1334 only; also named as the checker in the Bellman `verify.note` |
| 0-1 BFS | one paragraph in `extra`, pitfall 4 | none | yes | yes, 4 presets | none | "every cost is 0 or 1" (idea) | none (not even in the chip) | 1368 |

Taught: Dijkstra (full), Bellman-Ford and 0-1 BFS (variant plus one paragraph each). Missing: Floyd–Warshall entirely (title, chip and one LeetCode row only), O(V²) array Dijkstra, decrease-key versus lazy deletion as a named choice, k-edge-limited Bellman-Ford (copy of previous round), 0-1 BFS cost.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 2 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | fail | 0 | 3 | 3 |

Tier 0 (`tier0-code-panels.md`): dijkstra (`heappop`, `heappush`, `inf`), bellman (`inf`), zeroone (`deque`, `inf`) are all missing imports. Run as shown in a fresh interpreter: `NameError: name 'heappop' is not defined`, `name 'inf' is not defined`, `name 'deque' is not defined`. With only imports supplied (`heappop, heappush, inf, deque`) all three panels are correct on every preset and on 4500 random graphs (see C3). Triaged in F11: three Minors; no how-step depends on a name the panel never sets.

## Findings

### F1 (primary C2; Major) Floyd–Warshall is in the title and the chip but is not taught anywhere
- Where: curriculum `title` and `complexity` (both displayed); `explain.ts` (no mention); `model.ts` (only `bruteFloyd`, used as the Bellman test oracle and named in `verify.note`); `index.ts` (no variant).
- Lesson says: title "Shortest Paths (Dijkstra, Bellman-Ford, Floyd–Warshall, 0-1 BFS)"; chip "Floyd O(V³)."; idea.intro ends "This lesson also shows **Bellman-Ford** ... and **0-1 BFS**".
- Problem: a learner who opens the page for Floyd–Warshall finds no tab, no how-step, no code, no by-hand table and no explanation of the loop order. `grep -i floyd src/lessons/shortest-paths/{explain.ts,copy.tsx,index.ts}` has no hit; the intro lists only Dijkstra, Bellman-Ford and 0-1 BFS, so the page itself contradicts its title. The one place Floyd–Warshall appears in the trace UI is the self-check note "Checked against Floyd-Warshall over all pairs" (Bellman tab), with no explanation. The essential facts are absent: it answers all pairs, `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`, `k` must be the outermost loop (the DP stage "paths whose intermediate nodes are among the first k"), O(V³) time and O(V²) space, handles negative edges, negative cycle shows as `dist[i][i] < 0`. I ran the k-innermost ordering against the correct one on 2000 random weighted digraphs: wrong on 103 (smallest: n=4, edges 3→1 (1), 2→3 (5), 0→2 (9)); so the loop order is exactly what learners get wrong.
- Evidence: Bullinaria 11.7 p111: "This maintains a square matrix 'distance' ... for ( each vertex u ) { for ( each vertex s ) { for ( each vertex z )" (shortcut vertex u outermost) and "The time complexity here is clearly O(n3), since it involves three nested for loops"; p112 compares with n runs of Dijkstra. Command: `python3 y.py` -> `k-innermost wrong on 103 of 2000 (4, [(3, 1, 1), (2, 3, 5), (0, 2, 9)])`.
- Proposed fix: either (a) add a fourth variant "Floyd–Warshall, all pairs (LC 1334)" with a 4-node distance matrix trace, panel `for k in range(n): for i in range(n): for j in range(n): d[i][j] = min(d[i][j], d[i][k] + d[k][j])`, a how-step "k is the outer loop: after round k every pair already uses the best route through nodes 0..k", and a stat for the matrix; or (b) at minimum add to idea.intro "Floyd–Warshall (all pairs at once, O(V³), outer loop over the middle node k) is not animated here" plus a short `extra` paragraph with the loop order and the O(V³) / O(V²) costs, and make 1334's row note point to it. If neither is done, drop it from the title.
- Status: open

### F2 (primary C5, also C1; Major) "Dijkstra breaks on a negative weight" has no counterexample and contradicts the panel shown
- Where: `explain.ts` `limits.body`, idea.intro; `copy.tsx` `pitfalls[0]`; step message "no weight is negative, so no later route can beat d".
- Lesson says: limits: "A negative cost breaks the promise that a settled node is final, because a later road could undercut it. Use Bellman-Ford then."; pitfall 1: "Dijkstra breaks on a negative weight: a node finalized early can later be undercut. ... check the negative-cycle preset."
- Problem: no preset has a negative edge in the Dijkstra tab, so the learner never sees the failure; the only negative presets are on the Bellman tab, which does not fail. The statement is also not true for the panel on screen: with `if d > dist[u]: continue` plus re-push on every improvement, a node "finalized early" is simply popped again with the smaller key. I ran that exact panel on 2565 random graphs with edge weights -3..6 and no negative cycle: 0 wrong answers (on `A→B 2, A→C 3, C→B -2` it returns B = 1, correct). The real consequences are: the "final" flag is false (B is expanded twice), the cost bound O((V+E) log V) is lost (more pops), and with a reachable negative cycle it never terminates (`A→B 1, B→C -3, C→B 1`: no termination after 100000 pops). The failure that does produce a wrong answer is the textbook settled-set version (skip any node already settled), where the same graph gives B = 2 instead of 1. A learner who tests the claim on the panel concludes it is false.
- Evidence: Bullinaria 11.6 p105: "we do need to restrict the edge weights to be non-negative numbers, because if there are negative numbers and cycles, we can have increasingly long paths with lower and lower costs, and no path with minimal cost." Princeton algs4 44sp: Dijkstra's "time proportional to E log V (in the worst case)" for "nonnegative weights", and "it may yield incorrect results when there are edges with negative weights". Commands: `python3 chk.py` -> `dijkstra with neg weights wrong on 0 of 2565 None`; `python3 x.py` -> `classic {'A': 0, 'B': 2, 'C': 3}`, `lesson panel {'A': 0, 'B': 1, 'C': 3}`, `neg cycle: no termination after 100000 pops`.
- Proposed fix: add the counterexample to limits: "Example: A→B 2, A→C 3, C→B -2. B is popped first at 2 and declared final, yet A→C→B costs 1. Dijkstra only promises 'final' when no weight is negative." and say precisely what the panel does: "This panel re-pushes B and recovers, but the 'final' claim is gone, the running time is no longer bounded, and a negative cycle loops forever. Use Bellman-Ford." Optionally add a "Negative edge" preset on the Dijkstra tab showing B settled at 2 then improved to 1.
- Status: open

### F3 (primary C5, also C4; Major) Bellman-Ford panel relaxes in place, so "round k" is not "paths of at most k edges"; the k-limited variant of the LC 787 row is not taught or possible with this panel
- Where: `model.ts` `BELLMAN_CODE`; `explain.ts` `extra.body[0]`; step message of each round; `status.invariant`; curriculum row 787 note.
- Lesson says: "Round k is enough to find every cheapest route that uses at most k roads."; message "Round k makes sure every cheapest path of at most k edges is found."; row 787: "Bellman-Ford limited to K+1 rounds (copy dist each round), or BFS with (node, stops) state."
- Problem: the statement is a lower bound and true, but the panel (`dist[v] = dist[u] + w` straight into `dist`) lets one round travel many edges when the edge list is in a lucky order, so the number of rounds does not bound the number of edges used. A learner who reuses the panel with `range(k + 1)` for LC 787 gets wrong answers: I compared 3000 random flight graphs (K 0..3) with an exhaustive search: in-place panel wrong on 51, copy-the-previous-round version wrong on 0. Concrete: edges 0→1, 1→2, 2→3 all cost 1 in that order, one round: in-place `dist[3] = 3` (true answer with one edge allowed: -1). The "Early exit" preset itself shows `B 2, C 1, D 3` after round 1, i.e. three-edge paths in round 1. The copy (`nd = dist[:]`, relax from `dist`, write to `nd`) appears only in the undisplayed-from-the-lesson row note and nowhere in the explainer or panel.
- Evidence: `python3 y.py` -> `787 copy wrong 0 in-place (as in lesson panel) wrong 51 of 3000`; `concrete 3 -1`. cp-algorithms bellman_ford: "n-1 phases of the algorithm are sufficient to correctly calculate the lengths of all shortest paths"; Wikipedia Bellman–Ford: "if the edges are processed in the best order, from left to right, the algorithm converges in a single iteration" (so rounds do not count edges).
- Proposed fix: in `extra`: "Within one round the panel updates `dist` as it goes, so a round can use several edges in a row. After round k the distances are at most the best path with k edges, never worse. When a problem limits the number of edges (LC 787, K stops), relax from a copy of the previous round: `nd = dist[:]; for u, v, w in edges: nd[v] = min(nd[v], dist[u] + w); dist = nd`, and run K + 1 rounds." Reword the message to "After round k every cheapest path of at most k edges is found (some longer ones may be too)."
- Status: open

### F4 (primary C5, also C2; Major) Bellman-Ford and 0-1 BFS have no how-steps, no by-hand example and no analogy; the explainer is Dijkstra-only
- Where: `explain.ts` `how.title` "How Dijkstra works", `analogy`, `example`, `limits`, `when`; Bellman tab code lines `changed = False`, `if not changed: return dist`, the second loop.
- Lesson says: how.title "How Dijkstra works"; example "Cheapest cost from A, by hand" (heap rows only); `extra` has the only description of the other two, three sentences each.
- Problem: judged per tab, the idea, analogy, how-steps, by-hand rows and limits fit the Dijkstra tab only. On the Bellman tab the learner has no numbered steps mapping to the code: nothing says "set dist[s] = 0", "for n - 1 rounds, relax every edge in the listed order", "stop early when a round changes nothing" (code lines 3 and 7, the `changed` flag, never explained in text; "Early exit" is only a preset name), or "one extra pass; an edge that still improves means a negative cycle, return None". The reachable-only negative cycle rule is in pitfall 3 but the reason (inf + w stays inf) is not given. On the 0-1 BFS tab: "keeps the queue sorted without a heap" is true (verified: keys sorted and spread <= 1 at every step of all four presets) but never explains why the invariant holds (all keys in the deque are d or d + 1), when it applies (only costs 0 and 1; two distinct small integers generalise to Dial) or its O(V + E) cost. The courier analogy has no mapping for rounds or a deque.
- Evidence: step messages of the presets (`dump.json`) do explain each action, but the explainer does not; cp-algorithms bellman_ford: "if any phase, nothing changed, the algorithm can be stopped" and negative cycle: "if you do not limit the number of phases to n-1, the algorithm will run indefinitely"; cp-algorithms 01_bfs: "pushing to the front for weight 0 and to the back for weight 1" and "If no edge has weight 0, the algorithm degenerates into an ordinary BFS". Bullinaria has neither algorithm.
- Proposed fix: make `how` per variant (`how.byVariant` if the type allows, otherwise three short lists under one title). Bellman-Ford: 1. dist[s] = 0, the rest inf. 2. Repeat n - 1 times: look at every edge u→v (cost w) in the same order; if dist[u] + w < dist[v], lower dist[v]. 3. If a whole round lowers nothing, stop. 4. One more pass: if any edge still lowers a distance there is a negative cycle reachable from the start; return None. 0-1 BFS: 1. Pop from the front. 2. A cost-0 edge puts the neighbour at the front (same distance), a cost-1 edge at the back (one more), so the deque holds only distances d and d + 1, in order. 3. Skip stale entries as in Dijkstra. Cost O(V + E).
- Status: open

### F5 (primary C2; Minor) Costs are scattered, partly missing, and use undefined letters
- Where: curriculum `complexity` chip (displayed); `explain.ts` (uses "n" for nodes); `copy.tsx`.
- Lesson says: chip "Dijkstra O((V+E) log V); Bellman-Ford O(VE); Floyd O(V³)." and extra "for n - 1 rounds, where n is the number of nodes".
- Problem: V and E are never defined while the text uses n; 0-1 BFS (O(V + E)) is missing from the chip; the array version of Dijkstra, O(V²) (best for dense graphs, and the form the PDF teaches first) is never mentioned; the heap-size and cost consequence of lazy deletion is not said: with re-push the heap can hold up to E entries, so the bound is O(E log E) = O(E log V), which equals the chip because log E <= 2 log V. The "HEAP SIZE" stat shows the growth but the text never connects it.
- Evidence: Bullinaria 11.6 p107: "The time complexity of this algorithm is clearly O(n2) where n is the number of vertices"; p110: "the cost of maintaining the queue and updating D is O((e + n)log2 n)" and "Using a Fibonacci heap ... O(e + nlog2 n)", "In a fully connected graph ... the time complexity of this algorithm is actually greater than or equal to the previous simpler O(n2) algorithm"; algs4 44sp: "time proportional to E log V (in the worst case)"; Bullinaria 11.7 p111 for O(n³).
- Proposed fix: chip "Dijkstra O((V+E) log V) with a heap (O(V²) with an array); Bellman-Ford O(VE); Floyd–Warshall O(V³); 0-1 BFS O(V+E). V = nodes, E = roads." and use V and E (or n and e) consistently in `extra`.
- Status: open

### F6 (primary C5; Minor) Lazy deletion versus decrease-key is used but never named or explained
- Where: `explain.ts` how.steps[1] and [3]; `copy.tsx` `pitfalls[1]`.
- Lesson says: "The older entry for `v` stays in the heap and will turn stale."; pitfall: "Re-pushing instead of decreasing a key leaves stale entries, and processing them wastes work".
- Problem: the textbook algorithm changes the priority of z in the queue (decrease-key); `heapq` has no such operation, so the panel pushes a duplicate and skips old entries when popped (lazy deletion). The lesson uses both phrases without saying that this is the trade-off, so "decreasing a key" is an undefined term for the learner. The pitfall's claim is itself correct and cheap: removing the check never changes the answer for non-negative weights (0 wrong in 3000 random graphs) but re-scans neighbours, more work on 1155 of them. It should say "wastes work, not correctness" so the check is not mistaken for a correctness condition.
- Evidence: Bullinaria 11.6 p110: "Change the priority of vertex z in queue to D[z]"; command (inline run) `answers differ without check: 0  graphs where it scans more: 1155`.
- Proposed fix: add to how-step 4: "A textbook heap would lower the key of v in place (decrease-key). Python's heapq cannot, so we push a second entry and skip the old one when it comes out. That is called lazy deletion." Pitfall: "Without the `d > dist[u]` check the answer stays right but old entries are expanded again, which costs time."
- Status: open

### F7 (primary C3; Minor) The source ring has no legend entry
- Where: `Visual.tsx` `role: id === source ? 'source' : undefined`; `model.ts` `LEGEND_FRONTIER`; `GraphView.tsx` line 116 draws `gv-ring--source`; `GraphView.css` `.gv-ring--source { stroke: var(--blue-dark) }`.
- Lesson says: legend lists "Not reached, Has a distance, Current, Final, Best known way in, Edge being checked".
- Problem: node A is drawn with an extra ring (and `.gv-node--source` rules) that the legend does not explain; the other legend swatches do match: "Has a distance" (`round soft` = blue-soft with blue border = `.gv-node--waiting`), "Current" (`round hot` = orange = `.gv-node--current`), "Final" (`round done` = ink = `.gv-node--done`), "Best known way in" (`line` blue = `.gv-edge--tree`), "Edge being checked" (`line-hot` orange; the edge is orange dashed when only checked and thick solid when it improves). The notice's colour claims (dark = final, blue edges = best way in) are correct.
- Evidence: `src/styles/styles.css` lines 306-314; `src/components/visuals/GraphView.css` lines 8-10, 29-37.
- Proposed fix: add `{ label: 'Start node (ring)', kind: 'node' }`-style entry, or one sentence in `watch.notice`: "The ring marks the start node."
- Status: open

### F8 (primary C5; Minor) Tab labels "LC 743" and "LC 1368" name problems the panels do not solve as shown
- Where: `index.ts` labels "Dijkstra, heap (LC 743)", "0-1 BFS, deque (LC 1368)"; `DIJKSTRA_CODE`, `ZERO_ONE_CODE`, `BELLMAN_CODE`.
- Problem: LC 743 takes `times = [[u, v, w], ...]`, `n`, `k` (1-based nodes) and returns an int: `max(dist.values())` if all n nodes are reached, else -1. The panel takes a ready adjacency map `adj`, a source `s` and returns the `dist` dict; the conversion and the final line are not shown. LC 1368 is a grid of arrows where each cell is a node and each move to a neighbour costs 0 if it follows the arrow, else 1; the panel is the generic graph form and the presets are letter graphs, no grid. Both tabs are the technique the problems use (tags: 743 "Dijkstra's Algorithm"; 1368 "0-1 BFS"), so the label is fair, but output shape and input shape differ. The Bellman panel (`n, edges` as integer triples) also differs from the letter graph on screen, with no mapping.
- Evidence: `docs/content-review/lc-snapshot.json`: 743 tags `['Depth-First Search', 'Breadth-First Search', 'Graph Theory', 'Heap (Priority Queue)', 'Shortest Path', "Dijkstra's Algorithm"]`; 1368 tags include `'0-1 BFS'`.
- Proposed fix: label "Dijkstra, heap (technique for LC 743)" or add the last two lines to the panel: `return max(dist.values()) if len(dist) == n else -1`; mention in a how-step that LC 1368 builds `adj` from grid cells (cost 0 along the arrow, 1 otherwise) and reads `dist[(m-1, n-1)]`.
- Status: open

### F9 (primary C4; Minor) Row order and coverage
- Where: curriculum `problems` for `shortest-paths`.
- Problem: order is Med, Med, Med, Hard (778), Med, Med, Med (premium), Hard (1368): a Hard before four Mediums and no Easy. Four rows (1631, 778, 1514, 505) are Dijkstra with a changed relaxation (max of edge differences, max cell, product, roll to the wall), but the lesson only teaches `d + w`; none of the displayed text says that the algorithm generalises to any monotone cost. No row exercises negative weights or negative-cycle detection with Bellman-Ford; 787 is the only Bellman-Ford row. 743's note omits the unreachable case ("-1 if some node is unreachable"). Fit of each row is good (see C4 table).
- Evidence: `lc-snapshot.json` difficulties and tags listed below; reference runs for 787 and 1334 in C4.
- Proposed fix: move 778 after 1334 or 1514; add one sentence to `when` or the 1631 note: "The same loop works when the cost of a path is the maximum edge instead of the sum, because it still never decreases along a path." Consider an Easy-ish row if one exists for the topic, otherwise leave; add "-1 if some node is unreachable" to 743.
- Status: open

### F10 (primary C5; Minor) Analogy covers only Dijkstra and leaves the stale stamp unmapped
- Where: `explain.ts` `analogy.body`.
- Lesson says: "Notebook entry = `dist`, the to-do pile = the heap ... and the town you pick = the node being settled".
- Problem: mapping table in C5 notes; the stamp that stays in the pile after a cheaper one is added (the stale entry) has no analogy element ("add a new stamp" never says what happens to the old one); nothing maps to rounds (Bellman-Ford) or to a two-ended pile (0-1 BFS).
- Proposed fix: add "A cheaper stamp for the same town does not remove the old one; when the old stamp comes up you notice the notebook already shows a lower number and throw it away." and one line each for the other two variants.
- Status: open

### F11 (primary C1; Minor) Code panels need imports (and the `inf` name is the lesson's "infinity")
- Where: `DIJKSTRA_CODE`, `ZERO_ONE_CODE`, `BELLMAN_CODE`.
- Problem: as shown, each panel raises NameError in a fresh interpreter: dijkstra needs `from heapq import heappop, heappush` and `from math import inf`, bellman needs `from math import inf`, zeroone needs `from collections import deque` and `from math import inf`. Explainer says unknown is "infinity" without linking it to `inf`. With only these imports the panels match Floyd–Warshall and the model on all presets and 4500 random graphs.
- Evidence: `python3 chk.py` -> `dijkstra as shown -> NameError name 'heappop' is not defined`, `bellman as shown -> NameError name 'inf' is not defined`, `zeroone as shown -> NameError name 'deque' is not defined`.
- Proposed fix: add the import line as the first panel line (shifts every `line` index by one in `model.ts`), or a comment line `# from heapq import heappop, heappush; from math import inf`.
- Status: open

### F12 (primary C1; Minor) Heap bound and the "no later route can beat d" message hold only with a caveat the text does not give
- Where: `model.ts` settle message; `explain.ts` how-step 3 "Otherwise `u` is final."
- Problem: "u is final" and "Nothing left in the heap is smaller and no weight is negative, so no later route can beat d" are correct for non-negative weights including zero weights (checked on the "Ties and a zero edge" preset and 1500 random graphs) but the idea paragraph gives the reason only as one sentence ("no other route can reach it more cheaply"): the one-line proof (any other route leaves the settled set through an entry at least d, and adding non-negative weights cannot make it smaller) is missing from the lesson, and `why` repeats the claim rather than proving it. A newcomer cannot see why zero-weight edges are fine but negative ones are not.
- Evidence: Bullinaria 11.6 p107: "if an entry D[u] of the array D has the minimal value among all the values recorded in D, then the overestimate D[u] must actually be tight, because the improvement algorithm discussed above cannot possibly find a shortcut."
- Proposed fix: add to `why`: "Any other route to u must first leave the settled set through an entry that is at least d. Adding non-negative costs cannot lower it, so nothing can beat d. A negative road is exactly the case where that argument breaks."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| By-hand table: pops (0,A),(1,C),(3,B),(4,B) stale,(4,D); heap after each; "A 0, B 3, C 1, D 4"; "Done after 5 pops" | `chk.py` inline heapq replay | All 5 rows and the result match exactly |
| Dijkstra variant matches Floyd–Warshall on all 4 presets | `chk.py` | match, model `result` and `verify.ok` agree |
| Bellman variant on 4 presets (incl. negative cycle -> None, unreachable cycle ignored) | `chk.py` vs independent Floyd with reachable-negative-cycle test | match |
| 0-1 BFS on 4 presets | `chk.py` | match |
| 4500 random graphs (1500 per variant, 2-8 nodes, up to 14 edges, Bellman weights -3..6 with 284 negative-cycle cases, 0-1 BFS weights {0,1}) | `chk.py` model result, panel result and `verify.ok` vs independent Floyd | 0 mismatches for all three variants |
| "repeats this for n - 1 rounds"; extra pass proves a negative cycle; early exit | cp-algorithms bellman_ford: "n-1 phases ... are sufficient", "if any phase, nothing changed, the algorithm can be stopped"; Wikipedia: "relaxes all the edges, and does this \|V\| − 1 times" | OK; message says "after n-1 full rounds", extra pass at round n |
| "A negative cycle only matters if reachable" (pitfall 3, "Cycle out of reach") | `chk.py` -> `{'A': 0, 'B': 3}`; Python `inf + -2 < inf` is False | OK |
| 0-1 BFS: "front for 0, back for 1"; "keeps the queue sorted" | cp-algorithms 01_bfs: "pushing to the front for weight 0 and to the back for weight 1"; `x.py`: deque keys sorted with spread <= 1 at every step of all 4 presets | OK |
| Pitfall 4: "A plain queue would pop a farther node first." | cp-algorithms 01_bfs (ordering needed) | OK |
| Step-to-code lines (init 1/2, pop 4, stale/settle 5, check 7, relax 8 (Dijkstra) or 9/10 (0-1), done 9/11; Bellman round 2, check 5, relax 6, early exit 7, extra pass 8-9, return 10) | read `model.ts` against `*_CODE` indices | all in order, per variant |
| Pop prompts and tie-breaking `(key, id)` | same order as `heapq` tuple comparison | OK |
| Legend and notice colours (dark = final, blue edges = best known way in, orange edge = checked, light blue = has a distance) | `GraphView.css`, `styles.css` lines 306-314 | OK (source ring missing: F7) |
| Stale entries shown with caption "stale" in the heap lane; "watch the stale tile in the first preset" | `Visual.tsx` caption, `dump.json`: "Detour wins" has 3 stale pops | OK |
| LC 1334 via Floyd–Warshall; 1334 via Dijkstra per node | `y.py` 1000 random graphs | 0 mismatches |
| LC 787 "K+1 rounds (copy dist each round)" | `y.py` vs exhaustive search | 0 wrong of 3000 (in-place variant wrong: F3) |
| Messages contain no `undefined`, `NaN`, `Infinity` | regex on all 12 presets' messages | none |
| First operation per preset (empty heap, single node, unreachable nodes, early exit) | read message dumps | all true on first step; "Single node" ends "heap is empty, so every reachable node is final" |
| Complexity chips "Dijkstra O((V+E) log V); Bellman-Ford O(VE); Floyd O(V³)" | Bullinaria 11.6 p110, 11.7 p111; algs4 44sp; cp-algorithms | OK (omissions in F5) |

## Features checked
Variants: Dijkstra, Bellman-Ford, 0-1 BFS (3 tabs) exist; no Floyd–Warshall tab (F1). Presets exist as named (4 per tab). `inputLabel: 'GRAPH'` with presets only, no custom graph control, and no label claims one. Heap lane with "stale" and "next out" captions, deque lane with FRONT (out) and BACK (in) ends, edge-order lane for Bellman-Ford: all exist. "Predict" decisions exist (pop choice, relax or skip). Counters FINAL, HEAP/DEQUE SIZE, IMPROVEMENTS, STALE SKIPPED, ROUND, REACHED exist. The lesson never promises a toggle that is missing. No negative-weight preset on the Dijkstra tab (F2). No Floyd matrix view (F1). The lesson does not promise "decrease-key" or O(V²) variants.

## Data hygiene (fields the learner does not see)
- `when` ("at most K edges", "all-pairs on small graphs"), `core` ("Bellman-Ford ... handles negatives and 'at most K stops' by limiting rounds", "Floyd–Warshall is DP over intermediate nodes") describe content the lesson body does not teach (named, not demonstrated): Minor, covered under F1 and F3.
- `template` is truncated: "...for v, w in adj[u]:\n    if d + w " ends mid-statement. It also builds `dist = [inf]*n` while the lesson panel uses a dict `{s: 0}`. Data hygiene (Minor).
- `visualization`: "weighted graph with a priority-queue panel and distance labels updating on relaxation" matches the Dijkstra tab only.
- `patterns.ts` Dijkstra row ("O((V + E) log V)", "settle the closest unsettled node") consistent with the lesson; its strip caption "The cheapest unsettled node is settled first" is fine.

## C3 by-hand table recomputation
Ran `heapq` replay of the lesson's own panel on the four-town graph A→B 4, A→C 1, C→B 2, B→D 1 (`chk.py`):
```
pop (0,'A')  heap [(1,'C'),(4,'B')]
pop (1,'C')  heap [(3,'B'),(4,'B')]
pop (3,'B')  heap [(4,'B'),(4,'D')]
pop (4,'B') stale heap [(4,'D')]
pop (4,'D')  heap []
{'A': 0, 'B': 3, 'C': 1, 'D': 4}
```
Every row, every "HEAP AFTER" cell, the pop count (5) and the result agree with the lesson. No row differs. The example uses its own 4-node input, not a preset; the first preset "Detour wins" contains it as a sub-graph (A→B 4, A→C 1, C→B 2, B→D 1) and gives B 3, C 1, D 4, plus E 7, F 8 (verified). The table needs the technique (the stale row shows lazy deletion). Variant labels and preset names refer to shortest-path problems; the words in `watch.notice` (d=, dark, blue edges, stale, heap lane, deque ends) exist in the UI. Bellman edge-order presets: "Bad edge order" needs all n-1 = 4 rounds (changes in round 4) then an extra check pass; "Early exit" stops after round 2 of 3 (verified by message dump).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 743 | Network Delay Time | good | Standard Dijkstra (tags include Dijkstra's Algorithm). Note omits "-1 when unreachable". Tab label LC 743: F8 |
| 787 | Cheapest Flights Within K Stops | good | Bellman-Ford with a copy for K+1 rounds is correct (0 wrong of 3000 vs exhaustive); the lesson panel is in place so does not transfer (F3) |
| 1631 | Path With Minimum Effort | good | Dijkstra with max-edge cost; alternatives binary search + BFS, union-find (tags). Relaxation differs from the taught `d + w` (F9) |
| 778 | Swim in Rising Water | good | Same minimax Dijkstra; Hard before Mediums (F9) |
| 1334 | Find the City ... Threshold Distance | good | Floyd–Warshall is standard (tags: Floyd–Warshall Algorithm); verified against Dijkstra per node, 0 mismatches. Only taught-by-row item for Floyd (F1) |
| 1514 | Path with Maximum Probability | good | Dijkstra on max product (probabilities <= 1 so the value never rises along a path) or Bellman-Ford; tags: Dijkstra, Shortest Path |
| 505 | The Maze II | good (Unverified: premium) | Premium, marked `premium: true` (snapshot `paid: True`). Fit from title and tags (Dijkstra, Heap, Shortest Path) |
| 1368 | Min Cost to Make at Least One Valid Path in a Grid | good | 0-1 BFS intended (tag "0-1 BFS"); only 0-1 BFS row; tab label LC 1368 not grid-shaped (F8) |
Duplicates inside the topic: none. None of the eight numbers appears under another slug in `curriculum.ts` (each `"no"` occurs once). 743 is also cited as the Dijkstra example in `patterns.ts`, which is consistent. Order: no Easy, Hard 778 before Mediums (F9). Variants covered: Dijkstra (5 rows), Bellman-Ford K-limited (787), Floyd (1334), 0-1 BFS (1368); no negative-weight / negative-cycle problem.

## C5 consistency notes
Analogy mapping:
| Analogy element | Concept element |
|---|---|
| Courier company, town | node |
| Roads with costs | weighted edges |
| Notebook entry (cheapest cost so far) | `dist[v]` |
| "Unknown", called infinity | `dist` missing or `inf` |
| To-do pile of stamped towns | heap of `(d, node)` entries |
| Pick the cheapest stamp | `heappop` |
| Town you pick, cost now final | settled node |
| Cheaper stamp added when the notebook improves | `heappush` of a new entry |
| (nothing) | the old entry that stays and turns stale |
| (nothing) | Bellman-Ford rounds, edge list order |
| (nothing) | 0-1 BFS deque, front vs back |

Step-to-code mapping (Dijkstra): how[0] -> lines 1-2 (`dist = {s: 0}`, `h = [(0, s)]`); how[1] -> lines 4-5; how[2] -> line 6 (`for v, w in adj[u]`; "u is final" has no line of its own, it is the fall-through after line 5); how[3] -> lines 7-8; how[4] -> line 3 `while h` and line 9 `return`. In order. Bellman-Ford has no how-steps (F4), so the extra paragraph maps to lines 1-2, 3-6, 8-10 but nothing to lines 3 and 7 (`changed`, early exit). 0-1 BFS has none (F4); lines 9-10 (front/back) are described in the extra paragraph and messages.
Contradictions found: "Dijkstra breaks on a negative weight" versus the panel that does not (F2); "Round k finds paths of at most k edges" versus in-place relaxation and the LC 787 row (F3); idea.intro names three algorithms, title names four (F1); `how` title is Dijkstra-only while the lesson has three tabs (F4). Terms: "settle", "stale", "final" are used consistently; "decrease-key" is used but not defined (F6); n versus V/E mixed (F5).
A newcomer reading idea, analogy and how can predict the first two Dijkstra rows (pop (0,A), then (1,C)), but not the first two Bellman-Ford edge checks in the right order without the preset's edge list and message text; the explainer gives them no steps.

## Unverified claims
- LC 505 (premium): fit judged from title and tags only; statement not available.
- LeetCode statements were not fetched (editorials not required); the 743 note "answer is the max distance" is standard (max over all n nodes, -1 if any unreached) but not re-run on the real tests.
- Worst-case growth of the lesson's re-push Dijkstra panel on graphs with negative edges was not measured; only wrong answers (none), re-expansion, and non-termination on a negative cycle were shown.

## Resolution
- F1 fixed: retitled to "Shortest Paths (Dijkstra, Bellman-Ford, 0-1 BFS)" (curriculum JSON: title, when, core, complexity, template, visualization); idea.intro says Floyd–Warshall is not covered; LC 1334 note says Dijkstra from every node. Floyd–Warshall tab is in the TODO file.
- F2 fixed: pitfall, `limits` and the Dijkstra text now give the A->B 2, A->C 3, C->B -2 counterexample and say the shown panel re-pushes (correct answer, no O((V+E) log V) bound, loops on a negative cycle). Verified: panel returns B = 1.
- F3 fixed: Bellman-Ford text, round message and invariant now say an in-place round may use more edges; the K-stops variant (LC 787) needs a copy of the previous round. Copy-based tab is TODO.
- F4 todo: Bellman-Ford and 0-1 BFS how-steps and by-hand examples (new content); a short analogy line and a paragraph per variant were added now.
- F5 fixed: V and E defined; chip lists Dijkstra heap and array O(V^2), Bellman-Ford O(VE), 0-1 BFS O(V+E); `extra` uses V.
- F6 fixed: how-step explains decrease-key versus lazy deletion; pitfall says the stale check saves work, not correctness.
- F7 fixed: legend entry "Start node (ringed)" added; notice mentions the ring.
- F8 fixed: tabs relabelled "technique for LC 743", "related to LC 787", "technique for LC 1368". Input-shape conversion is TODO.
- F9 fixed (Easy row: todo, none verified): rows ordered Medium then Hard; 743 note mentions -1 for unreachable; 1631/1514/505/778 notes say the cost is monotone.
- F10 fixed: analogy covers the stale stamp, Bellman-Ford rounds and the two-ended pile.
- F11 fixed: `preamble` imports on all three panels; all presets verified against Floyd–Warshall in a fresh namespace.
- F12 fixed: one-line proof of why a popped node is final added to `why`.
