# topological-sort: Topological Sort (DAGs)

Reviewed: 2026-11-29 · Commit: 5594ad0 · Sources used (cited): Wikipedia Topological sorting https://en.wikipedia.org/wiki/Topological_sorting ; cp-algorithms https://cp-algorithms.com/graph/topological-sort.html ; Princeton algs4 https://algs4.cs.princeton.edu/42digraph/ ; `docs/content-review/lc-snapshot.json` (identity, premium, tags) ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/ts/chk.py`, dump of the real model in `.../ts/dump.json` made by a throwaway vitest run, test file deleted). Fetched, not cited: none. Not read: Bullinaria (does not cover topological sort); LeetCode statements and editorials (fit judged from snapshot tags and the standard solutions); USACO Guide (404).

## Scope contract
Concepts the title names: Topological sort, DAGs. Variant tabs name two algorithms: Kahn (peel in-degree 0) and DFS (reverse postorder). Curriculum `when` (undisplayed): dependency ordering, prerequisites, build order, cycle detection in directed graphs. `core`: Kahn, "Or DFS with 3-color states". Chip: "O(V+E)."

Per-technique coverage table:
| Aspect | Kahn tab | DFS tab |
|---|---|---|
| Definition (order, directed graph, edge direction) | idea.intro: "A topological order is a line-up of all the dots where every arrow points forward" | same definition, shared |
| Build / process | how[0..4], example, analogy, watch, panel | `extra.body` (one paragraph: dive, finish, reverse); no how-steps, no example, no analogy; colours white/gray/black are never explained in prose (only in the legend and pitfall 2) |
| Cycle detection | how[4], limits ("ordering fewer than n nodes"), pitfall 1, done message | extra: "an arrow leads back to a node still on the current path"; pitfall 2; step message on back edge |
| Not unique | limits: "Several valid orders often exist, so any one is acceptable." | not mentioned for the tab; the two tabs print different orders for the same graph |
| Cost | outro: "work ... grows in step with nodes plus arrows"; chip O(V+E) | only the chip |
| Not applicable (undirected, cyclic) | limits: no cycle; "undirected" never mentioned | n/a |
Taught: both algorithms have a tab, panel, presets and step messages; the explainer prose (how, example, analogy, limits) is Kahn-only. Missing or only touched: DFS how-steps and cost, why the tabs give different orders, space cost, undirected graphs, recursion depth, LC edge-direction convention.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 1 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | pass | 0 | 0 | 0 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

No Blockers or Majors. Every preset, on both tabs, produces a valid order or `[]` correctly; 3000 random graphs agree with an independent checker.

## Findings

### F1 (primary C5; Minor) Kahn code panel uses `deque` without importing it
- Where: `model.ts` `CODE.kahn` line 4 (`q = deque(...)`).
- Lesson says: `q = deque(i for i in range(n) if indeg[i] == 0)`.
- Problem: run exactly as shown in a fresh namespace the call fails: `NameError: name 'deque' is not defined` (tier 0 lint row agrees). The how-steps do rely on `q`, but the panel sets it; only the import is missing.
- Evidence: `exec("\n".join(code), {})` then `topo_order(2, [[1], []])` raised `NameError("name 'deque' is not defined")`. With `{"deque": deque}` supplied, all presets match the model.
- Proposed fix: add `from collections import deque` as a first panel line (shifts every `step.line` by 1) or add a comment `# needs: from collections import deque`.
- Status: open

### F2 (primary C2, also C5; Minor) The DFS tab has no how-steps, example or definition of the three colours; the idea's "key insight" is Kahn-only
- Where: `explain.ts` `how.title` ("Kahn's method"), `idea.intro` last sentence, `extra.body`.
- Lesson says: "The key insight: a job with no unfinished prerequisites is safe to do right now, so do it, cross it off". extra: "Write nodes down as they finish, then reverse that list ... It spots a cycle when an arrow leads back to a node still on the current path."
- Problem: the extra paragraph states the mechanism correctly, so this is not "not taught", but the DFS tab (half of the title's coverage, 3-colour scheme in `core`) is described only there; "white", "gray", "black" appear in the legend and pitfall 2 but are not introduced in text; the in-degree insight in the intro does not describe it; no cost statement; no how-steps mapped to the panel lines 3 to 12.
- Evidence: panel `CODE.dfs` lines 1-12 vs explainer; Princeton: "Reverse postorder in a DAG is a topological sort."; cp-algorithms: "the list represents the reversed topological order" (exit times).
- Proposed fix: add to `extra.body` three steps: "1. Colour every node white. 2. From each white node run dfs: colour it gray, visit white neighbours, stop with `[]` if a neighbour is gray (back edge = cycle). 3. When all neighbours are done colour it black and append it to `post`. Return `post` reversed." Add "DFS also costs O(V+E): each node is entered once and each edge looked at once."
- Status: open

### F3 (primary C5; Minor) The two tabs print different orders for the same graph and nothing explains it
- Where: `explain.ts` `limits.body`, `extra.body`; model presets.
- Lesson says: "Several valid orders often exist, so any one is acceptable."
- Problem: preset "Build order": Kahn gives 0, 1, 2, 3, 4, 5; DFS gives 1, 0, 2, 4, 3, 5. A learner switching tabs sees a different result and may think one is wrong. Tie-breaking (queue FIFO with ascending neighbours in Kahn; neighbours visited ascending and the finish list reversed in DFS) is never mentioned, and the learner is not told LeetCode accepts any valid order.
- Evidence: `dump.json` and `chk.py` output: `Build order kahn [0,1,2,3,4,5]` / `Build order dfs [1,0,2,4,3,5]`; both pass the edge-by-edge check. cp-algorithms: "Topological order can be non-unique"; Wikipedia: "the solution is not necessarily unique ... the structure S can be simply a set or a queue or a stack."
- Proposed fix: add to limits: "Different tie-breaks give different valid orders; Kahn and DFS usually disagree. Compare the two tabs on Build order, both are correct." 
- Status: open

### F4 (primary C4, also C1; Minor) The LeetCode edge direction is the reverse of the lesson's and is never warned about
- Where: `curriculum.ts` rows 207 and 210; `model.ts` `problem` ("a to b: a comes first").
- Lesson says: "Course Schedule II: Output the Kahn order." Problem line: "6 courses, 6 prerequisites (a to b: a comes first)".
- Problem: LeetCode 207/210 give `prerequisites[i] = [a, b]` meaning take `b` first (edge b to a). Copying the lesson's `adj[a].append(b)` solves the reversed graph, which for 207 is harmless but for 210 returns the reverse order (wrong answer). The lesson's own preset convention ("a to b: a comes first") is correct for the topic, but the row note is thin and does not say how the input maps.
- Evidence: model `GRAPHS` comment "[a, b] means a must come before b" (opposite of LC pair order); LC tags (snapshot) include Topological Sort for both.
- Proposed fix: 207 note: "Build edges b to a for each [a, b]; if Kahn orders fewer than n courses, there is a cycle." 210 note: "Same graph; return the Kahn order (edge b to a for each pair [a, b]); any valid order is accepted."
- Status: open

### F5 (primary C4; Minor) 310 Minimum Height Trees is an undirected tree; "peel" is Kahn-like, not a topological sort, and the lesson never says directed-only
- Where: `curriculum.ts` row 310; `explain.ts` `limits`.
- Lesson says: row note "Peel leaves layer by layer until 1 or 2 nodes remain."
- Problem: no edge direction, no cycle, no order is produced; the technique is Kahn's loop on degree 1 (the same peeling idea) and the answer is the last 1 or 2 nodes. Good as an extension if flagged, but a learner who has just read "directed graph" and "no cycle" gets no bridge. The lesson text never says topological order is defined only for directed graphs (undirected edges cannot point forward).
- Evidence: snapshot tags for 310: Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort (LeetCode's tag, standard solution is leaf trimming, Unverified by statement). Wikipedia: "a topological sort or topological ordering of a directed graph is a linear ordering of its vertices such that for every directed edge uv ..."
- Proposed fix: note: "Undirected tree: repeatedly remove all leaves (degree 1), the Kahn loop with degree 1 as the 'ready' test; the last 1 or 2 nodes are the roots." Add to limits "Edges must have a direction; an undirected edge cannot say who goes first."
- Status: open

### F6 (primary C4; Minor) Short list, Hard before Mediums, two premium rows, 802 duplicated
- Where: `curriculum.ts` problems order 207, 210, 269, 310, 1136, 802.
- Problem: 269 (Hard) sits third, before three Mediums; no Easy exists in this topic so the list cannot start easy, but 269 should be last. 269 and 1136 are premium (flags correct per snapshot), leaving 4 free rows; statements are Unverified. 802 is listed here ("Reverse graph plus Kahn, or DFS coloring.") and in another topic (note "Directed cycle detection with 3-color DFS"); both notes are accurate and 802 is the only row that exercises the DFS tab, so the duplication is justified here. Fit is otherwise good: 207 (cycle detection), 210 (the order), 269 (letters as nodes), 1136 (rounds = longest chain).
- Evidence: snapshot: 269 Hard paid, 1136 Medium paid; tags all include Topological Sort. Premium status of 802 is false.
- Proposed fix: order 207, 210, 802, 310, 1136, 269. Optionally add a free Medium with a clear Kahn fit (for example 2115 Find All Possible Recipes from Given Supplies, from memory, Unverified: not in the snapshot) so that the free list has 5.
- Status: open

### F7 (primary C1; Minor) Cost is shown only as a chip; space and recursion depth are not stated, and the DFS panel hits Python's recursion limit
- Where: curriculum `complexity` chip "O(V+E)."; `explain.ts` `example.outro`; `model.ts` `CODE.dfs`.
- Lesson says: chip "O(V+E)." outro: "the work here is about 4 nodes plus 3 arrows".
- Problem: the claim is true (both algorithms), but V and E are not defined in text, the DFS cost is never argued, extra space (indeg array and queue, or colour array and stack) is not stated, and the DFS panel is recursive: on a chain of 2000 courses it raises `RecursionError`. Wikipedia lists "O(|V|+|E|)" for both.
- Evidence: Wikipedia: "linear time algorithms ... O(|V|+|E|)", Kahn "Θ(n + m)"; I ran the dfs panel on a 2000-node chain: `RecursionError`.
- Proposed fix: add to `extra.body` "Both run in O(V + E): V courses, E prerequisites. Kahn stores the in-degrees and the queue; DFS recurses as deep as the longest path, so for long chains use an explicit stack or raise the recursion limit."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "A topological order is a line-up of all the dots where every arrow points forward" | Wikipedia: "a linear ordering of its vertices such that for every directed edge uv ... u comes before v" | OK |
| limits: "The graph has no cycle ... Several valid orders often exist" | Wikipedia: "possible if and only if the graph has no directed cycles"; cp-algorithms: "Topological order can be non-unique" | OK |
| how[0..4] (in-degree, queue of zeros, subtract on removal, compare with n) | Wikipedia Kahn pseudocode ("if graph has edges then return error (graph has at least one cycle)"); `chk.py` panel vs checker | OK |
| extra: "Write nodes down as they finish, then reverse that list" | Princeton: "Reverse postorder in a DAG is a topological sort."; cp-algorithms exit times | OK |
| pitfall 2: edge to black node is fine, only gray is a cycle | cp-algorithms / DFS three-colour method; run on all presets | OK |
| pitfall 3: "Returning postorder as is gives dependencies after their dependents" | run: Build order post = [5,3,4,2,0,1] (reverse of the order) | OK |
| why: "each of its nodes keeps an incoming edge from another cycle node, so none ever reaches in-degree 0" | brute force on Pure cycle and Cycle behind a start | OK |
| Done message: "each waits on a node that is on a cycle or downstream of one" | Cycle behind a start: stuck 1, 2, 3, 4 where 4 is downstream | OK |
| Both panels (Kahn with `deque` supplied, DFS verbatim) on all 4 presets x 2 tabs equal the model's order | `chk.py` | OK |
| 3000 random graphs (DAGs and graphs with cycles, n 1..8): each panel returns a valid order, or `[]` exactly when a cycle exists (Floyd-Warshall) | `chk.py`: `random 3000 bad 0` | OK |
| model `verify` ("Matches brute force") on every preset and tab | dump: `ok: True` for all 8 | OK |
| Step `line` indices (Kahn 3,4,7,9,10,11; DFS 4,6,7,8,11,12) point at the matching panel lines | read against `CODE` | OK |
| Complexity O(V+E) | Wikipedia: "O(|V|+|E|)" | OK |

## Features checked
- Variants: Kahn and DFS tabs exist (labels "Kahn: peel in-degree 0", "DFS: reverse postorder"); the title implies both and both are present.
- Presets: Build order, Cycle behind a start, Pure cycle, One course. The watch note's "Pure cycle: the queue starts empty and the picture ends stuck with 'Cycle detected'" is true (seed message "No node has in-degree 0", status "Cycle detected").
- Badges "in 2" counting down, "ORDER SO FAR" row: exist (`outTitle`, badges). No colour claim in `watch.notice`, so CSS was not needed.
- No custom-graph input exists and the lesson does not promise one.
- Edge case One course (no edges): both tabs work and the pitfall 4 claim is exercised.
- Prediction prompts (decision steps) exist for queue pop, edge removal and DFS edge colour.

## Data hygiene (fields the learner does not see)
`when`, `core`, `template`, `visualization` are accurate; `template` is the Kahn panel body (also missing the deque import, no consequence since it is not displayed). `core` says "3-color states" which the lesson never explains in text (see F2).

## C3 by-hand table recomputation
The by-hand input (4 courses, edges 0>2, 1>2, 2>3) is not a preset; recomputed independently by running the Kahn loop and printing the queue:
| TAKE | Neighbours | New in queue | Queue after | Lesson |
|---|---|---|---|---|
| 0 | 2: 2 to 1 | none | [1] | same |
| 1 | 2: 1 to 0 | 2 | [2] | same |
| 2 | 3: 1 to 0 | 3 | [3] | same |
| 3 | none | none | [] , order 0,1,2,3 | same |
Initial in-degrees 0,0,2,1: correct. Panel on this input returns `[0, 1, 2, 3]` (Kahn) and `[1, 0, 2, 3]` (DFS), both valid. No row differs. The table needs Kahn's bookkeeping (in-degree) and shows no cycle case (the Pure cycle preset covers it).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 207 | Course Schedule | good | Cycle detection: "can all nodes be popped?" is the standard Kahn solution; add the edge-direction hint (F4). |
| 210 | Course Schedule II | good | Kahn order; note thin, direction trap (F4). |
| 269 | Alien Dictionary (premium) | good (Unverified, premium) | Hard before Mediums (F6); invalid-prefix case is the real trap and is stated. |
| 310 | Minimum Height Trees | weak | Undirected tree, leaf peeling (F5). |
| 1136 | Parallel Courses (premium) | good (Unverified, premium) | Rounds of Kahn = longest path; fits. |
| 802 | Find Eventual Safe States | good | Reverse graph plus Kahn or DFS colouring; only row for the DFS tab; also in another topic with a different note. |
No duplicates within the topic; premium flags 269 and 1136 correct per snapshot; no Easy problem exists for the topic, list otherwise rises only partly (F6).

## C5 consistency notes
Analogy mapping (course catalogue):
| Analogy element | Concept element |
|---|---|
| course | node |
| "A is a prerequisite of B" | edge A to B |
| number of prerequisites still waiting | in-degree |
| courses that can be taken today | in-degree 0 nodes, in the queue |
| taking a course removes its arrows | decrementing neighbours' in-degree |
| stuck with every course waiting | cycle |
Everything maps; "the order you take courses in is the topological order" fits. The analogy has no counterpart for DFS or for "several valid orders" (one student, one choice at a time).

Step-to-code mapping (Kahn): how[0] = panel lines 1-3; how[1] = 4-5; how[2] = 7; how[3] = 8-10; how[4] = 6 and 11. In order, all present. DFS: no how-steps (F2). Running how[0..4] on the by-hand example reproduces the table exactly. A newcomer could predict the first two rows (take 0, then 1) after reading idea, analogy and how. No contradictions between when, limits, idea, how, why and pitfalls; "in-degree" and "queue" are defined in the analogy before use.

## Unverified claims
- LeetCode statements and standard solutions for 269 and 1136 (premium, no statement), and the 2115 suggestion in F6 (from memory, not in the snapshot).
- That 310's standard solution is peeling by degree (from knowledge of the problem; statement not fetched).

## Resolution
- F1: fixed. Kahn model gets `preamble: ['from collections import deque']`; panel lines and `step.line` unchanged.
- F2: fixed. `extra.body` now explains white, gray and black and the cycle rule (full DFS how-steps in the TODO file).
- F3: fixed. `extra.body` explains that Kahn and DFS give different valid orders on "Build order" (0..5 versus 1,0,2,4,3,5).
- F4: fixed. Rows 207 and 210 notes state edge b to a for each pair [a, b] (curriculum JSON); the in-lesson problem line is generated and already says "a to b: a comes first".
- F5: fixed. 310 kept with a note that it is not a topological sort (undirected, degree-1 peeling); `limits` now says edges must be directed.
- F6: fixed. Order 207, 210, 802, 2115, 310, 1136, 269; premium flags kept; 802 kept; added LC 2115 (verified with GraphQL: Medium, free).
- F7: fixed. `extra.body` states O(V+E) time, O(V) extra space and the recursion limit near 2000 chain nodes; complexity chip updated.
