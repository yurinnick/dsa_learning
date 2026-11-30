# segment-fenwick: Segment Tree & Fenwick Tree (BIT)

Reviewed: 2026-11-29 · Commit: 84c23ed · Sources used (cited): cp-algorithms Fenwick https://cp-algorithms.com/data_structures/fenwick.html ; cp-algorithms Segment Tree https://cp-algorithms.com/data_structures/segment_tree.html ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/sf/chk.py` for the Python panels, a vitest scratch harness for the real model, dump `.../sf/out.txt`). The Bullinaria PDF does not cover these. · Fetched, not cited: none. LeetCode statements not read; fit judged from `lc-snapshot.json` tags plus the standard solutions.

## Scope contract
Concepts the title, subtitle, `when`, `core`, `complexity` name: segment tree (aggregate per segment, O(log n) query and update); lazy propagation for range updates (`core`, `when`: hidden); Fenwick tree (partial sums by lowest set bit, prefix sum with updates); range sum, min, max; point and range updates; counting by value order (hidden `when`); O(log n) per op, O(n) space.

Per-structure coverage:

| | Segment tree | Fenwick tree |
|---|---|---|
| Node/cell meaning | taught (idea, how 1, picture) | taught (`extra` 1: cell i sums a block ending at i, length = lowest 1 bit) |
| Indexing | children 2i, 2i+1 only in the panel; 4n in `limits` and pitfall 4 | 1-based taught (`extra` 3, pitfall 1) |
| Build | taught (how 1, panel `build`); **cost never stated** | **absent** (model computes `tree` from the definition; no panel line, no text); O(n) vs O(n log n) never stated |
| Point update | taught (how 2, 3; sets a value) | taught (`extra` 3; adds a delta; pitfall 2) |
| Range query | taught (how 4-6: disjoint / contained / partial) | taught (`extra` 2; `prefix(r) - prefix(l-1)`, pitfall 3) |
| Cost | `limits`, `why`: one node per level, O(log n) | stat "max floor(log2 n)+1 per walk"; `why` explains the bit-peeling |
| Range update / lazy | **absent** (only hidden `core`/`when`) | **absent** (two-BIT trick not mentioned; basic BIT = point update + prefix query is implied, never stated) |
| Min/max | "so do minimum and maximum" | **not said** that a basic BIT cannot do range min/max |
| When to prefer which | **absent** | **absent** |

Missing or only touched: build costs, Fenwick build, lazy propagation, range update on either structure, when to choose which, coordinate compression (needed by 315/327/493), invertibility requirement for Fenwick range sums.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 1 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 2 |
| C4 LeetCode fit | fail | 0 | 1 | 1 |
| C5 Idea and how make sense | fail | 0 | 1 | 1 |

## Findings

### F1 (primary C5; Major) Both code panels cannot run as shown: the state the how-steps rely on is never set
- Where: `model.ts` `SEG_CODE` and `BIT_CODE` (tier0 rows `segment-fenwick [segment]` a, t and `[fenwick]` n, tree: these are real, not nested-closure shorthand).
- Lesson says: `limits` "up to about 4 times the array length"; panel `t[node] = t[2*node] + t[2*node+1]`, `tree[i] += d`, `while i <= n`.
- Problem: the segment panel uses `a` and `t` but never allocates `t` (`[0] * (4*n)`), never shows the root call `build(1, 0, n-1)` / `update(1, 0, n-1, i, v)` / `query(1, 0, n-1, l, r)`, so the "4n slots" claim and "node 1 is the root, leaves are 0-based" have no matching line. The Fenwick panel uses `n` and `tree` and never allocates `tree = [0] * (n + 1)` or says `n` is the length. How-step 1 "Build it" and any Fenwick build have no runnable start.
- Evidence: panels run exactly as shown in a fresh namespace: `seg as shown -> NameError name 't' is not defined`, `bit as shown -> NameError name 'n' is not defined`. Wrapped with `n`, `a`, `t = [0]*(4*n)` / `tree = [0]*(n+1)` supplied (and the build call for the segment tree, n adds for Fenwick): 3000 random arrays, 10 mixed ops each, brute-force array: `wrapped mismatches 0`. So the logic is right; only the setup is missing.
- Proposed fix: prepend to the panels: `n = len(a); t = [0] * (4 * n); build(1, 0, n - 1)` and `n = len(a); tree = [0] * (n + 1)` (plus a build, see F2); or add a comment line `# call with node=1, lo=0, hi=n-1`.
- Status: open

### F2 (primary C3, also C5, C2; Major) The "Fenwick tree, LC 307" tab is not a solution to LC 307 and Fenwick build is never shown
- Where: `index.ts` variant label; `model.ts` `BIT_CODE`, `bitTrace` (builds `tree` by the definition, no build phase); `explain.ts` `extra`.
- Lesson says: tab label "Fenwick tree, LC 307"; `extra` "Positions start at 1 here, and the update adds a change amount rather than setting a new value."
- Problem: LC 307 is 0-indexed with `update(index, val)` that **sets** a value and `sumRange(left, right)`. The Segment tab's panel matches that (0-based, sets `v`). The Fenwick panel is 1-indexed, `add(i, d)` adds a delta, has no build from `nums`, and no `a` array to compute `d = val - a[i]`. A learner copying it for 307 gets either wrong sums or an empty tree. Passing a 0-based `l = 0` to `range_sum` is silently wrong. The visual never shows the tree being built at all (the segment tab shows a build phase, the Fenwick tab starts with a finished table), so the Fenwick build, O(n log n) by n adds or O(n) by the linear pass, is untaught.
- Evidence: panel with `tree[i]=sum(a[i-lowbit..i])` verified for n = 1..63 built by n `add` calls (`tree[i]=sum(i-lowbit,i] ok`). `range_sum(0, 2)` on 1-indexed `[3,1,4,1]` returns 4 (that is positions 1..2) while the 0-indexed answer is 8. `add(0, 1)` never returns (timeout), as pitfall 1 says. n adds cost 878,000 steps for n = 100,000 (about n * 8.8), versus the O(n) pass: cp-algorithms Fenwick: "The above implementation requires $O(N \log N)$ time. It's possible to improve that to $O(N)$ time."
- Proposed fix: relabel "Fenwick tree (1-indexed, for LC 307 use index+1 and delta = val - old)", add to the panel `for i, v in enumerate(a, 1): add(i, v)` as the build, and one sentence in `extra`: "Build by n adds, O(n log n), or in O(n) by pushing each finished cell into i + (i & -i)".
- Status: open

### F3 (primary C1, also C2; Major) The lesson never says when to prefer which structure, and never says what a basic Fenwick tree cannot do
- Where: `explain.ts` `limits.body`, `extra.title`, `extra.body`, `when.body`.
- Lesson says: `limits` "sums merge by simple addition (so do minimum and maximum)"; `extra.title` "The Fenwick tree is the same trade, smaller"; `when` "Range minimum or maximum questions fit too, since a node can store those instead."
- Problem: "the same trade, smaller" plus the min/max remark reads as if the Fenwick tree can do everything the segment tree does. It cannot: the range formula `prefix(r) - prefix(l-1)` needs an inverse (subtraction), so min and max do not work; a basic BIT supports point update + prefix query only, and range update needs the two-BIT trick; lazy propagation and range assign are segment-tree territory. None of this is stated, and there is no choice rule (Fenwick when the operation is invertible and you want short code and O(n) memory; segment tree for min/max, range assign, lazy, richer node data). The LC 2407 row ("segment tree for max") then looks like a Fenwick job to a learner who has read `extra`.
- Evidence: cp-algorithms Fenwick: "there is no easy way of finding minimum of range $[l, r]$ using Fenwick tree, as Fenwick tree can only answer queries of type $[0, r]$ ... because the $min$ operation together with the set of integers doesn't form a group, as there are no inverse elements." Same page, range operations: "To support both range updates and range queries we will use two BITs". cp-algorithms Segment Tree: "adding support for range updates via lazy propagation".
- Proposed fix: add to `extra` or `limits`: "Choosing: the Fenwick tree needs an operation you can undo (sums: yes, minimum: no) and in its basic form does point update and prefix query. Use it for sums and counts; use the segment tree for min, max, range assignment or anything a node must remember beyond a sum."
- Status: open

### F4 (primary C4, also C2; Major) Two LeetCode rows need range updates (lazy propagation), which the lesson never teaches or scopes out
- Where: `curriculum.ts` rows 218 and 699; hidden `core` ("lazy propagation for range updates").
- Lesson says: 218 "Segment tree with range-chmax (alternative to the heap sweep)."; 699 "Range assign and range max on a coordinate-compressed segment tree."
- Problem: the lesson teaches point update + range sum only. 699 (tags: Array, Segment Tree, Ordered Set) needs range assign plus range max, i.e. lazy propagation (or a non-propagating mark) and coordinate compression. 218's intended solution is the heap sweep (same row appears under `intervals` with that note); the segment-tree route needs range chmax. "Lazy" appears nowhere in `explain.ts` or `copy.tsx` (`grep -i lazy` empty). A learner who finishes the lesson cannot attempt these two rows.
- Evidence: grep of `src/lessons/segment-fenwick/*.ts*` for `lazy`: no matches. cp-algorithms Segment Tree has a whole section "Range updates (Lazy Propagation)": "All problems in the above sections discussed modification queries that only affected a single element".
- Proposed fix: add a short `extra` paragraph on lazy propagation ("store a pending change on a node and push it to the children only when a later walk needs to go inside") or move 699 (and optionally 218) to a later lesson, and say in `limits` that range updates need it.
- Status: open

### F5 (primary C2; Minor) Build costs, linear segment-tree build and the two named-only items are not stated
- Where: `curriculum.ts` `complexity`, `explain.ts`.
- Lesson says: chip "O(log n) per op; O(n) space."
- Problem: the chip and text give no build cost: segment tree build is O(n) (each node filled once, 2n-1 nodes; the picture shows 7 pulls for 8 leaves), Fenwick O(n log n) by adds or O(n) linear. The title concept set is otherwise present, so C2 is partial. Lazy propagation and range-sum-via-two-BITs are named only in hidden `core`.
- Evidence: model dump SEG preset 0: build steps visits 1..7 for n = 8. cp-algorithms Fenwick as in F2. cp-algorithms Segment Tree: "The standard Segment Tree requires $4n$ vertices for working on an array of size $n$."
- Proposed fix: chip "O(log n) per update or query; O(n) build; O(n) space (segment tree up to 4n slots)."
- Status: open

### F6 (primary C4; Minor) Row ramp, compression prerequisite and counting-by-value idea
- Where: `curriculum.ts` rows 315, 327, 493, 2407.
- Problem: the list is 307 (Medium) then six Hards, no easier bridge. 315/327/493 need coordinate compression and the "count by value order" idea (process in an order, query BIT for how many smaller seen); neither appears in the lesson (`when` mentions it, hidden). 327 needs prefix sums with BIT over compressed prefix values. Fit is good for the technique: 307 good, 2407 good (point update, range max; tags BIT/Segment Tree), 315/327/493 good but untaught prerequisites. Duplicates: 315 and 493 also under `sorting` with merge sort as the primary solution (justified as the BIT alternative); 218 also under `intervals` (heap sweep is primary).
- Proposed fix: add one sentence on compression and counting to `extra`; reorder only if a Medium range-max problem is added.
- Status: open

### F7 (primary C3; Minor) "NODES VISITED" in the update phase counts the way back up too
- Where: `model.ts` `pull()` increments `visits` during the update phase.
- Lesson says: `limits` "Each change or query visits only about one node per level of the tree"; stat label "NODES VISITED" next to "TREE HEIGHT".
- Problem: for 8 items (height 4) the update shows NODES VISITED 7 (4 on the way down, 3 pulls; the leaf is counted once), which reads as more than one node per level.
- Evidence: model dump SEG 0 steps 8-14: visits go 1,2,3,4,5,6,7 for a 4-level path. Query visits are 9 for `sum(2..6)` on 8 items, within "about four per level".
- Proposed fix: count each node once on the update path (or label "STEPS").
- Status: open

### F8 (primary C3; Minor) Fenwick legend swatch "Block read or changed" is a plain white square
- Where: `model.ts` `bitTrace` legend `{ label: 'Block read or changed', kind: 'range' }`; `src/lessons/TraceLesson.tsx` `LEGEND_CLASS`; `src/components/visuals/ArrayStrip.css`.
- Problem: `range` maps to the empty class, so the swatch is the default white 14px square (`.legend i { background: var(--surface) }`). The picture draws touched cells as `array-strip__cell--soft` (blue-soft fill, blue border) and blue window bars over the raw array. `watch.notice` only mentions orange for the Fenwick tab, which does match (`hot` is orange, `--hot` orange). Segment legend swatches match the node CSS (`current` orange, `seen` blue-soft round, `done` black, `answer` solid blue, `dim` grey; `.tree-node--pruned` is dashed grey, matching "grey dashed").
- Proposed fix: use `seen` or add a `soft` square kind.
- Status: open

### F9 (primary C5, also C2; Minor) Fenwick has no numbered how-steps or analogy, and the ledger analogy is not a halving hierarchy
- Where: `explain.ts` `how.title` "How the segment tree works", `analogy.body`, `extra.body`.
- Lesson says: analogy "one for each half of the year, one for each quarter, one for each month, and so on down to single days".
- Problem: the Fenwick algorithm lives only in `extra` prose, with no step list and no analogy mapping (what is a "block"?). The analogy fits the segment tree only; halves, quarters, months are not repeated halvings (a month is not half a quarter), so the "each level halves the one above" structure is not shown. "tree[i] sums (i - lowbit(i), i]" is taught correctly in words. Mapping: day = array cell, slip = node, big slip over small ones = parent over children, picking whole slips = "fully inside", ignoring slips = "outside"; "partial" has no analogy element.
- Evidence: `extra` examples (cell 6 covers 5 to 6, cell 4 covers 1 to 4, prefix(6) = read 6 then 4) match the dump BIT 0 steps 8-11.
- Proposed fix: "halves, quarters, eighths ... down to single days"; add a three-line numbered Fenwick procedure.
- Status: open

### F10 (primary C1; Minor) Generated message grammar and double negatives
- Where: `model.ts` `bitTrace` and `segTrace` messages.
- Lesson says: "tree[3] += 5. It stores position 3, which include position 3, so its total must change." ; "assembled from 1 whole node instead of 1 separate cells." ; "range_sum(3, 6) = prefix(6) - prefix(2) = 1 - -3 = 4." ; "i is beyond n, so the loop ends after 1 cell instead of touching all 1."
- Problem: "which include" after a singular block; "1 separate cells"; `- -3` and `t[4] = ... 5 + -3` read badly; "touching all 1" is odd.
- Proposed fix: pluralise from the count; format negatives with parentheses.
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "cell 6 (110) covers 2 positions, cell 4 (100) covers 4, cell 5 (101) covers 1" | `chk.py`: `tree[i]==sum(a[i-(i&-i)+1:i+1])` for n=1..63 | ok |
| "A range sum from l to r is the prefix up to r minus the prefix up to l - 1" | wrapped panel vs brute force, 3000 arrays | ok |
| update `i += i & -i` and query `i -= i & -i` | same, plus BIT 0..3 dump | ok |
| "For 8 items no walk touches more than 4 cells" | add(1,4) on n = 8 touches 1,2,4,8 (dump BIT 1) | ok |
| Stat "max floor(log2 n)+1 per walk" | update walk and popcount bound; n = 6, 8 | ok (a true upper bound) |
| Pitfall 1: i = 0 loops forever in update | `add(0,1)` timeout | ok |
| Pitfall 3: l = 1 gives prefix(0) = 0 | dump BIT 1, 3 | ok |
| Pitfall 4 / `limits` "up to about 4 times the array length" | max node id < 2*2^ceil(log2 n) < 4n for n = 1..1999; cp-algorithms: "requires $4n$ vertices" and "$1 + 2 + 4 + \dots + 2^{\lceil\log_2 n\rceil} \lt 2^{\lceil\log_2 n\rceil + 1} \lt 4n$" | ok |
| Pitfall 2: Fenwick add takes a delta; segment update takes the new value | panels (`add(i, d)`, `update(..., v)`) | ok |
| "Each change or query visits only about one node per level"; `why` "at most two nodes per level are split and about four are visited" | max query visits 15 over 3000 random runs, n <= 20, always <= 4 * levels | ok (update stat: see F7) |
| "tree has roughly log2 of the array length levels (about 20 for a million cells)" | ceil(log2 1e6)+1 = 21 | ok |
| Preset traces and `verify` | 4 segment + 4 Fenwick presets verify true; 3000 random array/update/query cases compared with a brute-force array for both variants: 0 mismatches, node ranges and values checked against loops by `verify.ok` | ok |
| Segment panel is LC 307 (0-based, sets value, `sumRange`) | wrapped panel vs brute force | ok |

## Features checked
- Variants: segment, fenwick (both exist). Presets: 4 each; "Whole range (root only)" does take root only (dump SEG 1); "Size 1" shows no build pulls; "Add at 1 (longest climb)" touches 4 cells.
- Legend/notice colours: segment `watch.notice` (orange working node, blue counted, grey dashed skipped) matches `Tree.css`; Fenwick orange matches; see F8.
- Lazy propagation, range update, two-BIT trick, min/max, comparison: not present (F3, F4).
- Custom input: `build(preset, custom)` is not offered by this lesson (variants take the preset only), so there is no custom array control to check.

## Data hygiene (fields the learner does not see)
- `template` is truncated: `"def update(i, d):\n    while i "` (Minor, hygiene).
- `core` and `when` promise lazy propagation, range updates and counting by value order that the lesson does not teach (see F4, F6).
- `visualization` "Fenwick index responsibility ranges as stacked bars" matches the range bars in the picture.

## C3 by-hand table recomputation
Array `[3,1,4,1]`, query 0..2, recursive tree (ids 1:[0,3]=9, 2:[0,1]=4, 3:[2,3]=5, 4..7 leaves). Independent trace (my own recursion): visit [0,3] partial (0), [0,1] inside (+4 = 4), [2,3] partial, [2,2] inside (+4 = 8), [3,3] outside (+0 = 8). Answer 8 = 3+1+4. Matches all six lesson rows and the stored sums 9, 4, 5, 4, 1. The example uses its own input (not a preset) and needs a segment tree range query (node cover), appropriately; the outro numbers (two stored sums replaced three cells) are right. The Fenwick prefix example in `extra` (prefix(6) reads tree[6] then tree[4]) matches the model dump. No row differs.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 307 | Range Sum Query - Mutable | good | Direct fit for both tabs (tags: Binary Indexed Tree, Segment Tree); Fenwick tab needs the index shift and delta (F2) |
| 315 | Count of Smaller Numbers After Self | good (prerequisite untaught) | BIT over compressed values is standard; also listed under `sorting` (merge sort), justified as the alternative; compression not taught (F6) |
| 327 | Count of Range Sum | good (prerequisite untaught) | Prefix sums + BIT or merge sort; compression and counting-in-range untaught (F6) |
| 493 | Reverse Pairs | good (prerequisite untaught) | BIT over compressed values of 2*nums; also under `sorting` (merge sort primary) (F6) |
| 218 | The Skyline Problem | weak | Intended solution is the heap sweep (as in `intervals`); segment-tree route needs range chmax / lazy, untaught (F4) |
| 699 | Falling Squares | weak | Needs range assign + range max (lazy) and compression, untaught (F4) |
| 2407 | Longest Increasing Subsequence II | good | Point update + range max over [x-k, x-1]; matches the lesson's "min or max fit too" for a segment tree, not a basic BIT |

No premium rows. No LC number appears in lesson text except the two variant labels (both "LC 307"; segment tab fits, Fenwick tab see F2).

## C5 consistency notes
- How-steps 1-6 reproduce the algorithm and map to panel lines in order: build -> `build` (lines 0-4), update walk -> lines 5-10, query cases -> lines 11-15 (steps 4, 5, 6 = lines 12, 13, 15). The step messages in the dump use the same three cases.
- The Fenwick tab has no how-steps; `extra` paragraphs 2 and 3 map to panel `prefix` and `add`; there is no build line (F2).
- `idea` defines range sum and node; `analogy` maps (see F9); `when`/`limits` do not contradict `why`; `limits` "(so do minimum and maximum)" is true for the segment tree and unqualified for Fenwick (F3).
- A newcomer can predict the first two by-hand rows from `how` steps 4-6.

## Unverified claims
- Wikipedia Fenwick tree and Segment tree, Princeton algs4: not fetched (cp-algorithms covered every cost claim; second source for the Fenwick `O(N log N)`/`O(N)` build and `4n` bound is my own run).
- LeetCode statements, constraints and 218/699 editorial intent: not read; tags only.

## Resolution
- F1: fixed. Both panels get a `preamble` built from the preset: segment (`a`, `n`, `t = [0] * (4 * n)`, root call forms `(1, 0, n - 1)`), Fenwick (`n`, `tree = [0] * (n + 1)`, build comment). All 8 wrapped panels checked against a brute-force array (300 random arrays each, mixed ops): 0 mismatches. `step.line` unchanged.
- F2: fixed. Fenwick tab relabelled "Fenwick tree: point update and prefix sum (the idea behind LC 307)"; `extra` states the build costs and that LC 307 is 0-indexed and sets a value (use index + 1 and add `val - old`). Fenwick build phase in the visual: todo.
- F3: fixed. `when`, `limits` and the `extra` title/`why` wording now say when to prefer which, that a basic Fenwick tree does point update plus prefix query and needs an undoable operation (no min/max), and that range update needs two Fenwick trees or lazy propagation. "Same trade, smaller" removed.
- F4: todo. Rows 218 and 699 removed from `problems` (curriculum JSON); lazy propagation tab listed in the TODO file.
- F5: fixed. Complexity chip states per-op, build and space costs; how-step 1 says the segment build is O(n).
- F6: partly fixed, partly todo. Rows 315, 327, 493 removed (coordinate compression untaught) and listed in the TODO file; 307 and 2407 kept with rewritten notes. No Easy/Medium bridge row added (none verified; listed in TODO).
- F7: fixed. Update-phase pulls on the way back up no longer increment NODES VISITED (each node counted once going down).
- F8: fixed. Fenwick legend swatch uses `soft` (blue-soft fill, blue border) matching the touched cells.
- F9: fixed for the analogy (whole year, halves, quarters, eighths, halving down to days). Numbered Fenwick how-steps and analogy mapping: todo.
- F10: fixed. Negatives in parentheses, singular/plural ("1 separate cell", "is position itself"), and "instead of touching all n" omitted when all cells are touched.
- Hygiene: truncated `template` completed in the curriculum JSON; `core`, `when`, `visualization` corrected there.
