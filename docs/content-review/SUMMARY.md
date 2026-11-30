# Content review summary (all 33 lessons)

## Status: fixes applied

All 362 findings were worked through, lesson by lesson, in one change. Each ledger now ends with a `## Resolution` section listing every finding as fixed, todo or not an issue. Decisions applied: titles that named untaught material were shortened to what is taught (arrays-hashing, advanced-graphs, graph-traversal, shortest-paths, strings, math-matrix, design, dp-intervals-bitmask, dp-knapsack-family, fast-slow-pointers); the missing material is in `docs/TODO-lesson-content.md` (149 items); every code panel is self-contained through a `preamble` (Tier 0 lint: 0 findings in 100 distinct panels, was 27 of 92); legend swatches match what the pictures draw; LeetCode rows are ordered easy to hard, with Easy rows added where a verified fitting problem exists (8 topics still have none); all 293 referenced problems match LeetCode (`scripts/check-leetcode.mjs`).

The sections below describe the findings as they were before the fixes.

Reviewed against `docs/content-review/README.md` (five checks C1 to C5). One ledger per lesson in this folder. Reviewers recorded findings only; **no lesson text has been changed yet.**

## Totals

- 33 lessons reviewed, 362 findings: **0 Blockers, 75 Majors, 278 Minors, 11 Info**.
- Every by-hand example table recomputed independently: all matched the lesson.
- Every preset answer matched an independent implementation or brute force (thousands of random inputs per variant in most lessons). **No lesson's algorithm output was wrong.**
- LeetCode identity: all 267 referenced problems exist; number, difficulty and premium flag match (`scripts/check-leetcode.mjs`, `lc-snapshot.json`). 27 abbreviated titles were corrected earlier.
- The defects are in the *teaching text around correct algorithms*: scope, wording, claims, labels, legends.

| Lesson | Findings | Majors | Minors | Info |
|---|---|---|---|---|
| advanced-graphs | 13 | 4 | 9 | 0 |
| arrays-hashing | 13 | 4 | 9 | 0 |
| bit-manipulation | 8 | 4 | 4 | 0 |
| game-theory | 10 | 4 | 6 | 0 |
| graph-traversal | 11 | 4 | 6 | 1 |
| segment-fenwick | 10 | 4 | 6 | 0 |
| shortest-paths | 12 | 4 | 8 | 0 |
| binary-search | 17 | 3 | 14 | 0 |
| linked-lists | 10 | 3 | 7 | 0 |
| sorting | 12 | 3 | 10 | 0 |
| strings | 10 | 3 | 6 | 1 |
| two-pointers | 12 | 3 | 8 | 1 |
| union-find | 17 | 3 | 14 | 0 |
| dp-1d | 11 | 2 | 8 | 1 |
| dp-2d | 11 | 2 | 9 | 0 |
| dp-intervals-bitmask | 11 | 2 | 9 | 0 |
| dp-knapsack-family | 11 | 2 | 8 | 1 |
| dp-state-machine | 11 | 2 | 9 | 0 |
| heap | 14 | 2 | 11 | 1 |
| intervals | 10 | 2 | 8 | 0 |
| math-matrix | 13 | 2 | 11 | 0 |
| minimum-spanning-tree | 10 | 2 | 7 | 1 |
| sliding-window | 11 | 2 | 9 | 0 |
| stack-monotonic | 9 | 2 | 6 | 1 |
| binary-search-trees | 6 | 1 | 5 | 0 |
| design | 8 | 1 | 7 | 0 |
| fast-slow-pointers | 8 | 1 | 7 | 0 |
| greedy | 10 | 1 | 9 | 0 |
| prefix-sums | 14 | 1 | 13 | 1 |
| trees | 10 | 1 | 9 | 0 |
| trie | 12 | 1 | 9 | 2 |
| backtracking | 10 | 0 | 10 | 0 |
| topological-sort | 7 | 0 | 7 | 0 |

## Cross-cutting causes (counts are lessons with at least one finding of the kind; approximate)

Fixing these once clears many findings.

1. **The title names concepts the lesson does not teach (about 20 lessons have a Major of this kind).** Clearest cases, each confirmed in the source by `grep`:
   - `fast-slow-pointers`: cyclic sort
   - `advanced-graphs`: strongly connected components
   - `shortest-paths`: Floyd–Warshall (and Bellman-Ford and 0-1 BFS have no how-steps)
   - `dp-intervals-bitmask`: digit DP
   - `graph-traversal`: grids (7 of its 11 LeetCode rows are grid problems)
   - `strings`: Z-function and Manacher (the chip still names them)
   - `math-matrix`: math and geometry
   - `design`: randomized algorithms
   - `dp-knapsack-family`: the classic 0/1 weight/value knapsack
   - Also: `arrays-hashing` (arrays), `linked-lists` (array trade-offs, doubly linked lists), `sorting` (quickselect and counting thin), `stack-monotonic` (deque thin), `heap` ("priority queue" never named), `game-theory` ("minimax" never defined).
   - Decision needed per lesson: **retitle and scope out**, or **add a tab / how-steps / example**.
2. **Legend swatches do not match what is drawn (16 lessons).** The swatch for "range" kinds is a plain white square and "done" is a black circle, but the picture uses light blue or solid blue. This is `LEGEND_CLASS` in `src/lessons/TraceLesson.tsx` plus its CSS: **one shared-code fix**, not 16.
3. **Displayed code that does not run as shown (27 of 92 distinct panels; 20 lessons have a finding).** Mostly missing imports (`inf`, `deque`, `heapq`, `ceil`, `defaultdict`, `random`); some use names defined outside the snippet (`low`, `disc`, `t`, `tree`) or have no `def`. Convention decision: a one-line "imports omitted" header, or make each panel self-contained. Two lessons have worse cases: the popcount panel hangs on negative inputs, and the `inf` in the DP grid code is never defined.
4. **Complexity chips and cost statements wrong or incomplete (about 30 lessons mention one; Majors in `dp-1d`, `bit-manipulation`, `dp-intervals-bitmask`).** Examples: "typically O(n)" over an O(n^2) LIS tab; bitmask "O(2^n n)" for an O(2^n n^2) algorithm; O(V+E) for a DFS panel that rescans neighbours (quadratic on a star graph); Kruskal's O(E log E) for a panel without path compression.
5. **False, overstated or contradictory claims (the Majors that matter most).** Confirmed by me against the source or by running code:
   - `two-pointers`: "only works if sorted", yet the water tab needs no sort
   - `binary-search`: "bracket loses at least half" is false on the answer tab; the how-steps contradict that tab's code
   - `binary-search-trees`: relaxing only the low bound does not accept `[2, 2, 2]`
   - `sliding-window`: "prefix sums and a map" is not a remedy for "sum at least target"
   - `dp-state-machine`: reversing the update order does not lose a case (3,000 random arrays, brute force)
   - `shortest-paths`: "Dijkstra breaks on a negative weight", but the displayed lazy-deletion panel returns the right answer on the counterexample
   - `arrays-hashing`: every successful lookup says "different keys, and key 7 is there"
   - `trie`: the empty-word preset says "already a prefix of another word" on an empty trie
   - `trees`: "at most one level in its queue" (peak queue exceeded the widest level)
   - `bit-manipulation`: "a pair cancelling" fires when it is not a pair
   - `game-theory`: the memo key is said to need whose turn it is; neither correct panel includes it
6. **A tab labelled with a LeetCode number that its panel does not solve (6+ lessons):** `sorting` (912 / 315), `backtracking` (51), `segment-fenwick` (307), `shortest-paths` (743, 1368), `dp-intervals-bitmask` (943), `greedy` (435), `trie`.
7. **The explainer teaches only the first tab:** how-steps, analogy and by-hand example cover one variant while the others have none (`dp-state-machine`, `shortest-paths`, `stack-monotonic`, `intervals`, `sliding-window`, `linked-lists` and others).
8. **LeetCode rows not ordered easy to hard, no Easy row, or thin notes (20 lessons, all Minor).**
9. **Colour words in `watch` text that the CSS does not draw (3 lessons):** "green" (`strings`, `sliding-window`), "grey" (`arrays-hashing`).
10. **Data hygiene (fields the learner never sees):** truncated `template` strings, `visualization` text that no longer matches the picture.
11. **Preset or label drift:** `linked-lists` chip says 5 nodes for a 4-node list; `dp-intervals-bitmask` "Full seven" has 6 houses; `greedy` "Two restarts" has two valid starts.

## Suggested remediation order

1. **Shared code:** legend swatches (one fix); a convention for omitted imports in code panels, then add the imports or headers; update `templateDiffers`/hygiene as needed.
2. **False and contradictory claims (item 5) and preset/label drift (item 11):** small text edits, high value, low risk. One commit per lesson.
3. **Complexity chips and cost sentences (item 4)** and colour words (item 9): small edits.
4. **Scope decisions (item 1):** per lesson, retitle or add content. This is the only large piece of work; adding a tab means a model, visual and tests.
5. **Labels naming LeetCode problems (item 6) and per-tab teaching (item 7).**
6. **Row order and notes (item 8), hygiene (item 10).**
7. After each step, re-run the Tier 0 checks (`npm test`, `scripts/check-code-panels.py`) and update the affected ledger rows to "fixed in <commit>".

## Decisions needed

1. For each lesson whose title names an untaught concept: retitle and scope out, or add content? (Largest cost driver.)
2. Convention for code panels: self-contained (imports and helper definitions included) or "imports omitted" header?
3. Apply the small factual fixes (items 5, 11) automatically, one commit per lesson, or review a list first?
4. LeetCode rows: reorder and add Easy rows now, or leave for later?
