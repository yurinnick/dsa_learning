# union-find: Union-Find (Disjoint Set Union)

Reviewed: 2026-11-29 · Commit: fa11f5f · Sources used:
- cp-algorithms, Disjoint Set Union: https://cp-algorithms.com/data_structures/disjoint_set_union.html (loaded, HTTP 200)
- Princeton algs4 section 1.5 union-find (index and exercises): https://algs4.cs.princeton.edu/15uf/ (loaded, 200)
- Wikipedia, Disjoint-set data structure: https://en.wikipedia.org/wiki/Disjoint-set_data_structure (loaded, 200)
- LeetCode GraphQL statements and tags for 684, 547, 323, 128, 305, 721, 990, 1584, 1971, 1319, 947, 1202, 399, 261, 685 (fetched via the endpoint the README names)
- Code I ran: Python (independent union-find, lesson code panel verbatim, random cross-check) and Node 22 `--experimental-strip-types` on a copy of the lesson's real `model.ts` (scratchpad `uf/run.mts`, `uf.py`)
- Not used: Bullinaria PDF (no union-find coverage). MIT OCW 6.006 Spring 2020 course page loaded (200) but contains no union-find/disjoint-set text (grep count 0), so it is not cited as support. A CMU lecture PDF was downloaded but not read, so it is not cited.

## Scope contract
Concepts the title and subtitle name: union-find, disjoint set union (DSU), `find`, `union`, set representative (root), parent array / forest. From `curriculum.ts` `when`/`core`: dynamic connectivity, grouping, cycle detection in undirected graphs, Kruskal's MST, path compression, union by rank or size, near-O(1) amortized operations, O(alpha(n)).

| Concept | Status in lesson |
|---|---|
| find / union / root / parent array | taught (idea, how, code) |
| connectivity, component counting | taught (count variant, LC 323) |
| cycle detection (undirected) | taught (redundant variant, LC 684), but "undirected" never stated (F2) |
| union by rank | taught (how step 4, but rank increment missing, F6) |
| path compression | taught only as path halving, never named "path compression"; "path halving" appears only in `copy.tsx` (F4) |
| "Disjoint Set Union" / DSU | in title only; never defined or used in the text (F4) |
| amortized cost, O(alpha(n)), inverse Ackermann | not in the explainer; only "almost a constant handful of steps". The chip in curriculum.ts says O(alpha(n)) (F1) |
| union by size | scoped out silently (core says "rank or size") |
| Kruskal's MST | not in this lesson; handled in minimum-spanning-tree (LC 1584 row points to "§19", which is correct) |
| limits: no deletions | stated; no directed graphs: not stated (F2) |
| compression/rank on-off comparison | the lesson has no such toggle; variants are only count vs redundant (F5) |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 2 | 3 |
| C2 Matches title | warn | 0 | 0 | 2 |
| C3 Example matches topic | warn | 0 | 0 | 3 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | fail | 0 | 1 | 3 |

Every number in the lesson's by-hand table, all 8 preset answers, and the Hops/Shortcuts/Sets/Edges counters were reproduced by independent runs. The algorithm itself is correct; the problems are in the curriculum template/complexity claim, a missing limit, and an incomplete "how".

## Findings

### F1 (C1, Major) The complexity chip and core claim O(alpha(n)) but the reference template has no union by rank
- Where: `curriculum.ts` union-find entry: `template`, `complexity`, `core`
- Lesson says: template `p[ra] = rb; return True` (no rank), `"complexity": "about O(α(n)) per op."`, `"core": "... find with path compression and union by rank or size give near-O(1) amortized operations."`
- Problem: O(alpha(n)) amortized needs both heuristics. The shown template has path halving only and links `p[ra] = rb` blindly, so it does not meet the stated bound (compression alone is O(log n) amortized). The chip also omits "amortized", and the bound is for m operations, not a worst-case single op. The lesson's own code panel (with rank) is fine; the template is inconsistent with the core and the code panel.
- Evidence: cp-algorithms: "This simple modification of the operation already achieves the time complexity O(log n) per call on average" (path compression alone); "if we combine both optimizations - path compression with union by size / rank - ... the final amortized time complexity is O(alpha(n))". Wikipedia: "the total time required is O(m alpha(n))" for m operations. Ran: chain built with `p[ra]=rb` in order (i,i+1) gives height 999 for n=1000 (see C3 section); with rank, height 1.
- Proposed fix: make the template link by rank (copy lines 5-14 of the code panel) or by size, and change the chip to "amortized O(alpha(n)) per operation with path compression and union by rank or size (O(log n) with only one of them); alpha(n) < 5 in practice". Also say "path halving" in `core` if that is what the lesson uses.
- Status: open

### F2 (C1, Major) Cycle detection is presented without the precondition "undirected"; directed graphs are not listed as a limit
- Where: `explain.ts` `limits.body`, `how.steps[4]`, variant "Redundant connection"
- Lesson says: "which link closes a loop"; "It only works if Links are only ever added." (limits never mention direction)
- Problem: the "roots already match means a cycle" test is valid only for undirected graphs. In a directed graph it gives false positives. Ran: DAG edges (0,1),(1,2),(0,2) has no directed cycle, but union-find flags (0,2) as "cycle". The curriculum `when` says "undirected graphs", the lesson text drops that. LeetCode itself has the directed trap as a separate problem (685 Redundant Connection II, Hard).
- Evidence: command output `(0, 2) flagged as cycle`. Wikipedia: "Disjoint-set data structures model the partitioning of a set, for example to keep track of the connected components of an undirected graph ... whether adding an edge between them would result in a cycle."
- Proposed fix: in `limits.body` add "It treats every link as two-way, so it detects loops in undirected graphs only. A directed cycle needs a DFS with colours or a topological sort."
- Status: open

### F3 (C1, Minor) "no way to split one apart" is an overstatement
- Where: `explain.ts` `limits.body`
- Lesson says: "Union-find merges sets cheaply but has no way to split one apart, so a problem that deletes edges needs another tool."
- Problem: the standard structure does not support efficient deletion or splitting, but rollback DSU (no compression, union by rank) can undo the latest merges, and offline deletions can be handled by processing time in reverse. "No way" is too absolute.
- Evidence: Wikipedia "Deletion and splitting": "Standard disjoint-set forests do not efficiently support the deletion of individual elements or the splitting of an existing set... Variants such as rollback disjoint-set data structures can support undoing certain operations".
- Proposed fix: "The standard structure cannot split a set or delete an edge efficiently, so a problem that deletes edges needs another tool (or an offline trick such as adding the edges back in reverse)."
- Status: open

### F4 (C1, Minor) Path halving described as touching "each node it passes"; terminology differs between lesson and curriculum
- Where: `explain.ts` `how.steps[1]`, `copy.tsx` `why`, `curriculum.ts` `core`
- Lesson says: "On the way it points each node it passes at its grandparent"; `why`: "Path halving then shortens every path the find walks"; `core`: "path compression".
- Problem: halving updates only every other node on the path (the node it stands on; after `x = p[x]` it jumps to the grandparent, so the skipped node is not changed). Verified in run: for find(3) on `p=[0,0,0,2,4,4]` exactly one pointer changes (`p[3]=0`) and it stops at root 0. Path splitting changes every node, full compression points all nodes at the root; the lesson does not tell these apart. The reader sees "path compression" (curriculum) and "path halving" (copy) and "shortcuts" (explainer, tile) for one thing without a definition.
- Evidence: algs4 exercises: "path halving ... makes every other node on the find path link to its grandparent"; "Path splitting ... makes every node on the find path link to its grandparent". Wikipedia: "Path halving works similarly but replaces only every other parent pointer".
- Proposed fix: step 2: "On the way up, every other node it stands on is pointed at its grandparent (this is called path halving, a cheap form of path compression)." Use the same words in `core`.
- Status: open

### F5 (C1 or C2, Minor) Compression and rank are claimed to matter, but nothing in the lesson shows the difference
- Where: `index.ts` variants (only `count` and `redundant`); `explain.ts` `extra`
- Lesson says: "Without care, a tree could become a long chain of 1000 nodes, and every `find` would walk 1000 steps." and "In practice each `find` costs almost a constant handful of steps."
- Problem: there is no with/without toggle. The claims are true (see below) but unsupported on screen. The presets are so small (max depth 2) that the shortcut counter is 0 or 1 or 2 in every preset, so the "Shortcuts made" tile never shows compression doing anything convincing.
- Evidence: ran n=1000, unions (i,i+1): none/none height 999 and 499,500 hops for n finds; halving only: 2,452 hops; rank only: height 1, 999 hops; both: 999 hops. n=4000: none 7,998,000 hops vs halving 9,875. Binomial merges with rank only reach height log2 n exactly (n=4096 gives height 12). The 1000-node chain claim is correct for naive linking; "a million nodes need only about 20 levels" is correct (floor(log2 10^6)=19 edges).
- Proposed fix: add a preset ("Chain without rank", a long chain of unions) or a toggle, or soften the sentences to "can become" and point to the counters. Also state "amortized" in `extra`.
- Status: open

### F6 (C5, Major) The numbered "how" does not reproduce the algorithm: the rank update is missing
- Where: `explain.ts` `how.steps[3]`
- Lesson says: "Call the root with the larger rank `ra` (on a tie, keep `ra`), then set `p[rb] = ra`."
- Problem: code lines 12-13 (`if rank[ra] == rank[rb]: rank[ra] += 1`) and the model's "rank[0] becomes 1" steps are never described in the steps. A newcomer who follows the steps keeps every rank at 0 and cannot predict table row 3 ("equal ranks" is only true because both ranks were raised to 1 in rows 1 and 2) or row 5 ("rank 2 beats rank 1"). Step 1 also never says rank starts at 0 (it says only parent init).
- Evidence: ran the by-hand recomputation (C3 section): ranks after each edge are [1,0,0,0,0,0], [1,0,1,0,0,0], [2,0,1,0,0,0], [2,0,1,0,1,0]; the lesson's rank claims in rows 3 and 5 hold only with the increment rule.
- Proposed fix: step 1 add "and every rank is 0"; step 4 append "If the two ranks were equal, the merged tree is one level taller, so add 1 to `rank[ra]`."
- Status: open

### F7 (C2, Minor) Title word "Disjoint Set Union" is never explained
- Where: `explain.ts` (all blocks), title in `curriculum.ts`
- Lesson says: title "Union-Find (Disjoint Set Union)"; the text uses "set", "root", "union-find", never "disjoint" or "DSU".
- Problem: the subtitle is the scope contract and the alias learners meet on LeetCode tags (curriculum row 1584 itself says "Kruskal using DSU"). Mentioning that "disjoint" means no node is in two sets would close this.
- Evidence: grep for `disjoint|DSU` in `src/lessons/union-find/*` returns nothing.
- Proposed fix: in `idea.intro`: "...keep every group of connected nodes as a **set** (the sets never overlap, which is why this is also called a **disjoint set union**, or DSU)."
- Status: open

### F8 (C2, Minor) Amortized O(alpha(n)) and "union by size" from `core` are not taught
- Where: `explain.ts` `extra`; `curriculum.ts` `core`
- Lesson says: only "almost a constant handful of steps"; `core` promises "rank or size ... near-O(1) amortized".
- Problem: no mention of "amortized", alpha(n), or that size is an equivalent alternative to rank. Not wrong, but under-covers the scope contract.
- Evidence: cp-algorithms: "the final amortized time complexity is O(alpha(n)), where alpha(n) is the inverse Ackermann function ... doesn't exceed 4 for all reasonable n"; union by size/rank listed as alternatives.
- Proposed fix: one sentence in `extra`: "With both tricks, a long run of operations costs about alpha(n) per operation on average, where alpha is the inverse Ackermann function and stays below 5 for any input you could store. Linking by size (node count) works the same as rank."
- Status: open

### F9 (C3, Minor) By-hand table hides the one compression event and never shows the cycle case
- Where: `explain.ts` `example.rows[4]`
- Lesson says: "(3, 5) | 0 and 4 | Different, rank 2 beats rank 1: `p[4] = 0`"
- Problem: finding the root of 3 on this row performs the only path halving in the whole example (`p[3]` changes from 2 to 0, the "Shortcuts made = 1" tile at the end), but the table says nothing, and the final line "Every node leads to 0" is true only because of it plus `p[5]=4, p[4]=0`. The by-hand example also has no skipped edge, so the "cycle closes" case (the point of LC 684) appears only in the outro as a sentence. The chosen graph is a perfectly good union example but does not exercise find's shortcut or the redundant case.
- Evidence: recomputation below; Node run of the real model for preset 1 reports `Hops climbed=4 Shortcuts made=1`.
- Proposed fix: add a sixth edge `(0, 5)` (roots both 0, skipped) or note in row 5 "finding 3 also sets `p[3] = 0`".
- Status: open

### F10 (C3, Minor) Several presets are not valid inputs for the LeetCode problem named in the variant label
- Where: `index.ts` variant labels, `model.ts` `REDUNDANT_SCENARIOS`, `COUNT_SCENARIOS`
- Lesson says: "Redundant connection, LC 684" with presets "Parallel edge" `[[0,1],[1,0]]` and "No cycle (a forest)"; "Connected components, LC 323" with "Repeated edges" `[[0,1],[1,0],[0,1],[2,3]]`.
- Problem: LC 684 guarantees `a_i < b_i`, "There are no repeated edges" and "The given graph is connected", and nodes are 1..n; LC 323 also forbids repeated edges. The presets are 0-indexed, include repeated and reversed edges, and a forest (answer `[]` is outside 684's contract). These are good teaching edge cases but the label implies they are LeetCode inputs.
- Evidence: LeetCode statement for 684 (GraphQL): "1 <= a_i < b_i <= edges.length ... There are no repeated edges. The given graph is connected."
- Proposed fix: label the variants "Connected components (like LC 323)" / "Redundant connection (like LC 684)", or add one sentence that the presets include inputs LeetCode would not give.
- Status: open

### F11 (C3, Minor) Watch notice omits two legend entries and the orange colour has two meanings
- Where: `explain.ts` `watch.notice` vs `model.ts` `LEGEND`, `Visual.tsx` `nodeStates`
- Lesson says: "The orange node is where `find` is standing, nodes it has passed are light blue, and a root is solid blue."
- Problem: the legend has a fourth entry "Pointer just changed" that the notice does not explain, and the node whose pointer changed is also drawn orange (`out[id(st.changed)] = 'current'`), so orange means both "find is here" and "pointer just changed" on link steps. The colours themselves match (`Tree.css`: current orange, visited `--blue-soft`, answer solid `--blue`). "Shortcuts made" matches the model (counts only changes where grandparent differs; verified 0/1/2 in presets).
- Evidence: `Tree.css` lines 20-24; independent run: shortcuts 1,1,0,0 (count) and 0,0,2,0 (redundant), identical to Python.
- Proposed fix: add to the notice: "A node whose pointer just changed is also orange for that step."
- Status: open

### F12 (C4, Minor) LC 128 is a weak fit; it duplicates arrays-hashing
- Where: `curriculum.ts` union-find `problems` row 128
- Lesson says: "Alternative: union x with x+1 and track component size."
- Problem: the statement demands O(n) time, and the standard solution is a hash set scan. Union-find is a legitimate but non-standard alternative (needs a value-to-index map, runs in near-linear time, not the stated O(n)). The row is honest ("Alternative") but it is the only row that is not a natural DSU problem, and it is also listed in arrays-hashing. Tag check: LeetCode lists Union-Find as a tag, but a tag is not the intended solution.
- Evidence: LeetCode statement: "You must write an algorithm that runs in O(n) time."; tags `['Array','Hash Table','Union-Find']`.
- Proposed fix: replace with 1971 Find if Path Exists in Graph (Easy, plain connectivity) or 1319 Number of Operations to Make Network Connected (uses component count plus spare edges).
- Status: open

### F13 (C4, Minor) The list does not rise easy to hard, and misses DSU variants
- Where: `curriculum.ts` union-find `problems`
- Problem: order is Med, Med, Med, Med, Med, Med, Hard (305), Med (1584). There is no Easy. 305 (online unions on a grid) is a good capstone but sits before a Medium. Missing variants that a union-find lesson usually covers: Easy plain connectivity (1971), component size or edge counting (1319, 947), grouping then sorting within group (1202), weighted DSU (399 is placed in advanced-graphs instead, where the row itself says "weighted union-find"), and the directed-graph contrast (685).
- Evidence: LeetCode snapshot tags (all carry `Union-Find`): 1971 Easy, 1319 Medium, 947 Medium, 1202 Medium, 399 Medium, 685 Hard. 261 Graph Valid Tree (premium) is listed in graph-traversal instead.
- Proposed fix: put 1971 first, move 305 last, add 1319 or 947 and 1202; consider moving 399 here or cross-linking it.
- Status: open

### F14 (C4, Minor) LC 1584 is a standard MST problem listed in two topics; 547 and 323 have equally standard non-DSU solutions
- Where: `curriculum.ts` union-find row 1584 and minimum-spanning-tree row 1584; rows 547 and 323
- Problem: 1584's best-known solution is Prim O(n^2) or Kruskal (Kruskal uses DSU, so the row is fair and it carries "see section 19"), but the second listing in MST has a different "how" (Prim or Kruskal), so the two rows disagree on the intended solution. 547 and 323 are fine DSU uses but DFS/BFS are equally standard (tags list DFS, BFS and Union-Find); the lesson should say once that DSU shines when edges arrive one at a time, not for a static graph.
- Evidence: LeetCode tags for 1584: `Union-Find, Graph Theory, Minimum Spanning Tree, Prim's, Kruskal's, Boruvka's`; 547 and 323 tags `Depth-First Search, Breadth-First Search, Union-Find`.
- Proposed fix: keep, but reword the 1584 `how` here to "Kruskal: sort all pairs by distance, union until one set remains." and add to 547's `how` "(DFS also works; union-find wins when links arrive one at a time)".
- Status: open

### F15 (C5, Minor) The code panel is not runnable as shown; step 1 maps to no code line
- Where: `model.ts` `SHARED_CODE`, `CODE`
- Lesson says: code starts at `def find(x):` and uses `p` and `rank`.
- Problem: `p = list(range(n))` and `rank = [0] * n` never appear, so how-step 1 ("Every node starts as its own set") has no code line, and the panel throws NameError if pasted. The redundant tail has `return [a, b]` at module level (pseudo-code, acceptable inside a function wrapper, but not shown as such). I had to add the initialisation to run it.
- Evidence: ran the panel inside a wrapper with the two init lines: count presets -> `[1, 3, 2, 1]`, redundant presets -> `[[4, 0], [1, 0], [0, 5], []]`, identical to the model results and the unit-test expectations. Without the init lines the code cannot execute.
- Proposed fix: add `p = list(range(n))` and `rank = [0] * n` as the first two lines (and shift the `TAIL` indices).
- Status: open

### F16 (C5, Minor) Analogy leaves rank and shortcuts unmapped
- Where: `explain.ts` `analogy.body`
- Problem: mapping table in the C5 section. "one president steps down to report to the other" does not say which one (the rank rule has no analogy element), and path halving has none. Not contradictory, only incomplete.
- Proposed fix: "the president of the bigger club stays; the other one reports to them" and "when you ask up the chain, people quietly start reporting to their boss's boss".
- Status: open

### F17 (C5, Minor) "Why" pitfall wording: halving shortens "every path"
- Where: `copy.tsx` `why`
- Lesson says: "Path halving then shortens every path the find walks, so the work spent climbing is paid back on later finds."
- Problem: it shortens the path it walked (by about half), which is the one it walked, not "every path"; and "paid back" is an informal version of amortization. Compatible with F4.
- Status: open

## C3 by-hand table recomputation
Independent Python (`uf.py`, own implementation: path halving + union by rank, then reproduced with the lesson's rule "larger rank is ra, tie keep ra"):

```
(0, 1) roots 0 1 ranks (0, 0) p [0, 0, 2, 3, 4, 5] rank [1, 0, 0, 0, 0, 0] sets 5
(2, 3) roots 2 3 ranks (0, 0) p [0, 0, 2, 2, 4, 5] rank [1, 0, 1, 0, 0, 0] sets 4
(1, 3) roots 0 2 ranks (1, 1) p [0, 0, 0, 2, 4, 5] rank [2, 0, 1, 0, 0, 0] sets 3
(4, 5) roots 4 5 ranks (0, 0) p [0, 0, 0, 2, 4, 4] rank [2, 0, 1, 0, 1, 0] sets 2
(3, 5) roots 0 4 ranks (2, 1) p [0, 0, 0, 0, 0, 4] rank [2, 0, 1, 0, 1, 0] sets 1
```

| Lesson row | Recomputed | Match |
|---|---|---|
| (0,1): 0 and 1, p[1]=0, 5 | same | yes |
| (2,3): 2 and 3, p[3]=2, 4 | same | yes |
| (1,3): 0 and 2, equal ranks, p[2]=0, 3 | roots 0,2; ranks 1,1; p[2]=0 | yes |
| (4,5): 4 and 5, p[5]=4, 2 | same | yes |
| (3,5): 0 and 4, rank 2 beats 1, p[4]=0, 1 | roots 0,4; ranks 2,1; p[4]=0 | yes (find(3) also sets p[3]=0, not shown, F9) |
| last row: every node leads to 0, answer 1 | 5->4->0, others direct; 1 component | yes |

No row differs. Model agreement: Node run of the lesson's real `model.ts` (copied to scratchpad with import paths fixed, `node --experimental-strip-types run.mts`):

```
count     One tree             1      verify=true  Edges processed=5 Sets=1 Hops climbed=4 Shortcuts made=1
count     Groups + loner       3      verify=true  Edges processed=6 Sets=3 Hops climbed=4 Shortcuts made=1
count     Repeated edges       2      verify=true  Edges processed=4 Sets=2 Hops climbed=2 Shortcuts made=0
count     One node, no edges   1      verify=true  Edges processed=0 Sets=1 Hops climbed=0 Shortcuts made=0
redundant Cycle closes late    [4,0]  verify=true  Edges processed=5 Sets=2 Hops climbed=4 Shortcuts made=0
redundant Parallel edge        [1,0]  verify=true  Edges processed=2 Sets=1 Hops climbed=1 Shortcuts made=0
redundant Merged pairs         [0,5]  verify=true  Edges processed=7 Sets=1 Hops climbed=6 Shortcuts made=2
redundant No cycle (a forest)  null   verify=true  Edges processed=4 Sets=2 Hops climbed=2 Shortcuts made=0
```

Independent Python (halving + rank) gave the same results and the same hops/shortcuts for all eight presets (e.g. `count 6 ... -> 1 hops 4 short 1`, `red 7 ... -> [0, 5] hops 6 short 2 sets 1`). The lesson's code panel, executed verbatim inside a wrapper, returned `[1, 3, 2, 1]` and `[[4, 0], [1, 0], [0, 5], []]`, matching the stated answers (also the unit-test expectations). Random cross-check against a DFS component counter: 3000 random graphs x {no compression, halving, splitting, full compression} x {no rank, rank, size}: 0 mismatches.

Does the table need union-find? Yes in the sense of the topic (sets, roots, rank), but a 6-node, 5-edge example could be solved by eye; it is adequate.

Complexity experiments (same script): n=1000, unions (i,i+1), then find every node:

| Variant | Height after unions | Hops for n finds |
|---|---|---|
| naive link `p[ra]=rb`, no compression | 999 | 499,500 |
| halving only | 999 | 2,452 |
| rank only | 1 | 999 |
| halving + rank | 1 | 999 |
| full compression only | 999 | 1,997 |

(The order of arguments matters: with `union(i+1, i)` the naive link gives height 1, so the "chain" claim holds only for an adversarial order.) Rank-only binomial merge reaches height exactly log2 n (n=4096 -> 12). A random check of "rank r root owns at least 2^r nodes and height <= log2 n" passed, with and without halving, so the lesson's `extra` and `why` claims are correct.

## C4 LeetCode table
Identity is already verified by the snapshot. Statements and tags were refetched for fit.

| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 547 | Number of Provinces | good | Classic first DSU use; DFS/BFS equally standard. "Union friends; count roots" is true (matrix input, n up to 200). |
| 684 | Redundant Connection | good | Canonical. "first edge whose endpoints already share a root" is correct under the statement (tree plus one edge, answer last in input). The lesson's `redundant` code is exactly this. |
| 323 | Number of Connected Components in an Undirected Graph | good | "Components = n - successful unions" is exactly the lesson's count code. Premium (marked true in data). It is the headline variant label of a free lesson, so a free equivalent (547) is easier to try. |
| 721 | Accounts Merge | good | Union by email index, group by root; needs email-to-account map, as "how" says. |
| 990 | Satisfiability of Equality Equations | good | Union all `==`, then check each `!=`. True, and the two-pass order matters. Only 26 nodes. |
| 128 | Longest Consecutive Sequence | weak | Statement requires O(n); hash-set scan is the standard answer. Also in arrays-hashing (F12). |
| 305 | Number of Islands II | good | The strongest "edges arrive online" fit. Hard, premium (marked true). Listed before 1584 (ordering, F13). |
| 1584 | Min Cost to Connect All Points | good (shared) | Kruskal needs DSU, Prim O(n^2) is equally standard. Also listed in minimum-spanning-tree with a different "how" (F14). |

Duplicates inside the topic: none. Cross-topic: 128 (arrays-hashing), 1584 (minimum-spanning-tree). Premium rows 323 and 305 are marked premium. No Easy row; order not easy to hard (F13).
LC numbers quoted in lesson text and variant labels: "LC 323" and "LC 684" in `index.ts`; both are correct (323 counts components, 684 is the cycle-closing edge). No other `LC n` text in the lesson.

## C5 consistency notes
Analogy mapping (clubs and presidents):

| Analogy element | Concept element | Mapped? |
|---|---|---|
| student | node | yes |
| club | set | yes |
| president | root | yes |
| asking up the chain of command | `find` | yes |
| merging clubs | `union` | yes |
| a president steps down to report to the other | `p[rb] = ra` | yes, but which one steps down (rank rule) has no analogy |
| (nothing) | rank | unmapped |
| (nothing) | path halving / shortcuts | unmapped |
| "ask each one who the president is and compare" | compare roots | yes |

Step-to-code mapping:

| Step | Code lines (0-based, as in `model.ts`) | Note |
|---|---|---|
| 1 init | none | missing (F15) |
| 2 find | 0-4 | `while p[x] != x`, halving line 2, `x = p[x]` line 3: matches |
| 3 same roots | 6-8 | matches |
| 4 link by rank | 9-11 | rank increment lines 12-13 are not in the steps (F6) |
| 5 count / redundant | tail lines | matches |

Running steps on the by-hand example reproduces rows 1-5 exactly, except that the rank increment must be added from the code to explain rows 3 and 5. A newcomer can predict row 1 and row 2 from idea, analogy and how. Row 3 needs the rank-increment rule that is not stated.

Contradictions: none between `when`, `limits`, `idea`, `why`, `pitfalls`. Terminology drifts (shortcut / path halving / path compression, F4). Pitfall 3 ("Rank is an upper bound on height, not the height. Path halving can shrink a tree without lowering the root's rank") is correct and agrees with `extra` and the unit test. Pitfall 4 (decrement per successful union versus counting roots) is correct. Pitfall 2 ("Pointing a non-root node somewhere new tears it, and its whole subtree, out of its set") is correct: `p[b] = a` on a non-root detaches b's subtree from its old root.

## Unverified claims
- "A million nodes need only about 20 levels": arithmetic checked (floor(log2 10^6)=19 edges, 20 levels), but I did not run a million-node build; it follows from the verified invariant (rank r root owns at least 2^r nodes), which I did test up to n=64 random plus binomial n=4096.
- That compression alone gives O(log n) amortized (F1): taken from cp-algorithms ("without proof") and Wikipedia's attribution to Tarjan and van Leeuwen. I ran no experiment that reaches the log n bound; my test chain gave about 2 hops per find.
- MIT OCW 6.006: the course page loaded but has no union-find content; I could not find a second lecture-notes source beyond cp-algorithms, algs4 and Wikipedia (the CMU PDF was fetched but I did not read it). Cost claims therefore rest on three sources, which are independent enough for alpha(n), but I have no MIT/CLRS section citation for it (CLRS ch. 19 "Data Structures for Disjoint Sets" is from memory, unfetched).
- How the page renders in the browser (https://dsa.yurinnick.dev/topics/union-find): not loaded; the colour claims were checked against `Tree.css` source only.
- Whether the `template` and `complexity` fields are shown to learners on the page: assumed from the README ("Title, topic facts (`when`, `core`, `complexity`...), template") and not checked in the UI.

## Resolution
- F1 fixed: curriculum template now links by rank; complexity chip says amortized O(alpha(n)) and that it needs compression AND rank (compression alone O(log n)); core names halving.
- F2 fixed: `limits` says two-way links, undirected only, directed graphs can give false loops; how-step 5 and the 684 row say undirected.
- F3 fixed: `limits` now says the standard structure cannot split or delete efficiently, offline reverse trick.
- F4 fixed: how-step 2 defines path halving as a form of path compression touching every other node; `core` uses the same words.
- F5 todo: no toggle exists; `extra` reworded to match (demo always uses both); TODO item holds the n=1000 numbers.
- F6 fixed: how-step 1 says ranks start at 0; step 4 adds the rank increment on a tie.
- F7 fixed: intro defines disjoint set union / DSU.
- F8 fixed: `extra` states amortized alpha(n), inverse Ackermann, and size as an alternative.
- F9 fixed in part: row 5 notes `p[3] = 0`; the extra skipped-edge row is todo.
- F10 fixed: variants labelled "like LC 323/684"; invalid presets labelled "(not an LC input)".
- F11 fixed: watch notice says a changed pointer is also orange.
- F12 fixed: LC 128 removed (todo item); LC 1971 added as the Easy row.
- F13 fixed: rows ordered Easy, Medium, Hard (305 last); extra variants 1319/947/1202/399/685 are todo (not added, not verified).
- F14 fixed: 1584 how matches the MST lesson (Kruskal, Prim also works); 547 how notes DFS and the online advantage.
- F15 fixed: `preamble` defines `solve(n, edges)`, `p` and `rank`; code body is indented, line numbers unchanged.
- F16 fixed: analogy says the bigger club's president stays and that people re-report to their boss's boss.
- F17 fixed: `why` says halving shortens the walked path and the cost is amortized.
