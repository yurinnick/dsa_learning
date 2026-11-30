# dp-intervals-bitmask: DP — Intervals, Bitmask, Tree & Digit

Reviewed: 2026-11-29 · Commit: 132e1a8 · Sources used (cited): Wikipedia Held-Karp algorithm https://en.wikipedia.org/wiki/Held%E2%80%93Karp_algorithm ; Wikipedia Matrix chain multiplication https://en.wikipedia.org/wiki/Matrix_chain_multiplication ; USACO Guide Bitmask DP https://usaco.guide/gold/dp-bitmasks ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/dpib/panels.py`, model dump `.../dpib/dump.txt`); `docs/content-review/lc-snapshot.json` tags. The Bullinaria PDF has no DP content. · Fetched, not cited: USACO Guide https://usaco.guide/gold/intro-dp (200; recursion/memo background only, no sentence needed); Wikipedia Travelling salesman problem https://en.wikipedia.org/wiki/Travelling_salesman_problem (200; Held-Karp page was enough). Tried and failed: cp-algorithms `dynamic_programming/digit-dp.html` (404), `usaco.guide/adv/digit-dp` (404), `usaco.guide/adv/dp-trees` (404), so **no source for digit DP or tree DP definitions was found**; tree DP and the tight flag are checked only by reasoning and by the lesson's own brute force. LeetCode statements not read. `tier0-code-panels.md` has no row for this lesson (no lint hits); I ran all three panels exactly as shown with no imports supplied and they ran.

## Scope contract
Concepts the title and subtitle name: interval DP, bitmask DP, tree DP, digit DP. `when`/`core`/`visualization` (not displayed) also name digit DP: "digit DP to count numbers <= N with a property", "Digit — state (pos, tight, extra)". Chip: "interval O(n³); bitmask O(2ⁿ·n); tree O(n)" (no digit term).

Per-technique coverage:

| Technique | Variant tab | How-step | By-hand example | Step messages / panel | LeetCode rows | Verdict |
|---|---|---|---|---|---|---|
| Interval DP | yes (Burst Balloons, 4 presets) | step 1, 3, 4, 5 (`l`, `r`, `k`) | yes ([3,1,5], 6 rows) | yes, 12-line panel | 5, 516, 312, 1039, 664 | taught |
| Bitmask DP | yes (TSP, 5 presets) | step 1, 2, 3 (mask + last city) | no | yes, 14-line panel, bit visual | 847, 464, 698, 1125, 943 | taught (no by-hand) |
| Tree DP | yes (House Robber III, 4 presets) | step 1, 2, 3 | no | yes, 10-line panel | 337, 968 | taught (no by-hand) |
| Digit DP | none | none | none | none | 233 only (row note: "Digit DP, or per-position counting") | **absent** (grep `digit|tight` in the lesson folder: no hit) |

For each taught technique:

| | State | Recurrence | Base | Order | Time / space stated |
|---|---|---|---|---|---|
| Interval | `dp[l][r]` best for balloons strictly between (explain, panel comment) | in visual `recurrence` line, panel line 10 | adjacent cells 0 (init message), padding with 1s (idea example) | increasing length (how step 3, pitfall 2, panel `for length`) | time "roughly n cubed", "n x n cells" (extra); space not stated; n³ and n² states are correct (Wikipedia Matrix chain: "O(n^3) dynamic programming algorithm") |
| Bitmask | `dp[mask][i]` (how 1, 2; pitfall 3) | visual `recurrence`: `dp[mask | 1<<j][j] = min(dp[mask][i] + d[i][j])` | `dp[1][0] = 0` (pitfall, init message) | masks increasing (how 3, mask message: "adding a city always makes the mask bigger") | **time never stated, space never stated, chip says O(2ⁿ·n)** (see F2) |
| Tree | `(rob, skip)` per node | step messages, panel lines 6-7 | `(0, 0)` for a missing child | children before parent (how 3) | "solves each node once" (extra), chip O(n): correct |

Missing or only touched: digit DP (absent); by-hand rows for bitmask and tree; TSP time and space; interval space; submask enumeration (not needed).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 1 |
| C2 Matches title | fail | 0 | 1 | 0 |
| C3 Example matches topic | warn | 0 | 0 | 5 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

## Findings

### F1 (primary C2, also C4; Major) Digit DP is named in the title and never taught
- Where: title "DP — Intervals, Bitmask, Tree & Digit"; `explain.ts` `idea.intro` ("This lesson shows three ways to describe a situation"), `how.steps`, `when.body`, `index.ts` variants (3 tabs); `curriculum.ts` LC 233 row.
- Lesson says: title "… Tree & Digit"; idea: "This lesson shows three ways to describe a situation: a stretch of a row (interval DP), … (bitmask DP), and one node of a tree (tree DP)."
- Problem: the title names four techniques, the lesson teaches three. Digit DP has no tab, how-step, by-hand row, `when` signal in the displayed `when.body` ("interval", "bitmask", "tree" only), legend or panel, and the tight flag and the "(pos, tight, extra)" state appear only in the undisplayed `core`. Its only displayed trace is LC 233's row note. The lesson text itself says "three", so a learner is told the title over-promises.
- Evidence: `grep -rniE "digit|tight" src/lessons/dp-intervals-bitmask/` returns no match. No source found for digit DP (cp-algorithms and USACO URLs 404).
- Proposed fix (either): (a) add a fourth variant "Digit DP, count numbers <= N containing digit 1 (LC 233)" with state `(pos, tight, count)`, `tight` meaning every digit so far equals N's prefix so the next digit is capped at N's digit (else 0 to 9), base `pos == len` returns the count, cost O(digits x states x 10), with a brute force over 0..N and a how-step and `when` signal ("count numbers up to N with a digit property"); or (b) retitle "DP — Intervals, Bitmask & Tree", drop digit DP from `when`/`core`/LC 233 and move 233 to a later topic.
- Status: open

### F2 (primary C1, also C5; Major) Complexity chip "bitmask O(2ⁿ·n)" contradicts the bitmask tab; TSP cost and space never stated
- Where: `curriculum.ts` `complexity` (displayed chip), `explain.ts` `extra.body`, `model.ts` `TSP_CODE`.
- Lesson says: chip "interval O(n³); bitmask O(2ⁿ·n); tree O(n)."; `extra`: "Bitmask DP for 4 cities has 8 masks that matter, and 15 cities have 16,384".
- Problem: the only bitmask algorithm taught is Held-Karp: 2ⁿ·n states and an inner loop over j, so Θ(2ⁿ·n²) time; the chip is the state count (and the space bound), not the time. The panel has three nested loops (mask, i, j). The lesson never says the time or the Θ(n·2ⁿ) space anywhere. It also never says that the 2ⁿ·n form holds for LC 464/1125 (O(1)-ish transitions per state) but not for the TSP tab.
- Evidence: Wikipedia Held-Karp: "The Held–Karp algorithm has exponential time complexity Θ(2^n n^2) … requires Θ(n 2^n) space". USACO bitmask page, Hamiltonian Flights: "Time Complexity: O(2^N · N^2)". Model dump: Four cities preset, 15 transitions counted for n = 4 (the `Transitions` stat).
- Proposed fix: chip "interval O(n³) time, O(n²) space; bitmask TSP O(2ⁿ·n²) time, O(2ⁿ·n) space; tree O(n)". Add to `extra`: "Bitmask TSP has 2ⁿ x n states and n choices per state, so about 2ⁿ x n² steps and 2ⁿ x n memory: fine for 20 cities, hopeless for 40."
- Status: open

### F3 (primary C1; Minor) "n cubed … 1,000 steps for 10 balloons" and "n x n cells" overstate the real counts
- Where: `explain.ts` `extra.body`.
- Lesson says: "fills about n x n cells and tries up to n choices in each: roughly n cubed steps, so 1,000 steps for 10 balloons".
- Problem: the order is right (O(n³)), but the model's counters give C(n+2, 3) tries: 20 for 4 balloons, 35 for 5, so 10 balloons make 220 tries, not 1,000; and only about n²/2 cells are filled (10/10 intervals for n = 4).
- Evidence: dump `Last-balloon tries=20` (preset 0), `35` (preset 1); `math.comb(12,3) = 220`.
- Proposed fix: "about n³ / 6 tries (220 for 10 balloons), still far fewer than the 3,628,800 orders".
- Status: open

### F4 (primary C3; Minor) Legend swatches "Sub-intervals it uses" and "State being extended" are plain white but the picture draws them blue
- Where: `model.ts` legend of the burst and tsp models (`kind: 'range'`), `TraceLesson.tsx` `LEGEND_CLASS.range = ''`, `styles.css` `.legend i`, `DpTable.css`.
- Lesson says: watch notice: "'Sub-intervals it uses' are the two smaller cells it reads".
- Problem: `LEGEND_CLASS.range` is `''`, a white surface swatch; the cells are `.dp-table__cell--from { border-color: var(--blue); background: var(--blue-soft) }`. The burst strip also paints the balloons inside (l, r) `array-strip__cell--soft` (blue-soft) with no legend entry, and the `wall` tag has none. "Cell being computed" (hot, orange) matches `.dp-table__cell--current` (orange) and "Answer" (blue) is fine.
- Evidence: `TraceLesson.tsx` line 16 `range: ''`; `styles.css` line 306; `DpTable.css` lines 15-16.
- Proposed fix: use a `seen`-style soft swatch for these two legend entries (or add a `soft` legend kind), and add "Balloons inside the interval" for the burst tab.
- Status: open

### F5 (primary C3; Minor) Preset "Full seven" has six houses
- Where: `model.ts` `TREES[1]`.
- Lesson says: preset label "Full seven" with heap `[3, 4, 5, 1, 3, null, 1]`.
- Problem: index 5 is null, so the tree has 6 houses and is not full (stat `Houses solved 6/6`).
- Evidence: dump R1: `Houses solved=6/6`.
- Proposed fix: rename "Six houses" or make index 5 a value (and update brute-force expectations).
- Status: open

### F6 (primary C3, also C1; Minor) Tree problem line says "level order" but the encoding is heap-indexed, so it is not LeetCode's input format
- Where: `model.ts` `robModelFor` `problem`.
- Lesson says: "tree (level order, null = no house) = [4, 1, null, 2, null, null, null, 9]".
- Problem: LeetCode's serialization omits the children of null nodes; this string (children of index i at 2i+1, 2i+2) is heap order. Pasted into LC 337 it parses as a different tree (9 would be dropped). The Classic preset `[3,2,3,null,3,null,1]` happens to coincide with the LC example.
- Evidence: `toTree` uses `2 * i + 1` and `2 * i + 2` (model.ts); LC 337 example 1 is `[3,2,3,null,3,null,1]`.
- Proposed fix: "heap order: children of position i sit at 2i+1 and 2i+2".
- Status: open

### F7 (primary C3, also C4; Minor) Tab label "TSP tour (LC 943 style)" is not what LC 943 asks
- Where: `index.ts` variant label; `TSP_CODE`.
- Problem: LC 943 (tags: Bitmask, Hamiltonian Path) asks for the shortest superstring itself (a path, any start, cost = word length minus overlap). The panel fixes start at city 0, returns to it, and returns a cost, not a string. The mask-and-last-city state is the same.
- Evidence: panel `dp[1][0] = 0` and `return min(dp[full][i] + d[i][0] ...)`; snapshot tags for 943.
- Proposed fix: label "Bitmask DP, travelling salesman (LC 943 uses the same state)".
- Status: open

### F8 (primary C3; Minor) By-hand table column "BEST LAST BALLOON k" holds values, not the `k` of the panel, and shows no alternatives
- Where: `explain.ts` `example`.
- Lesson says: "(0, 3), balloons 3 and 1 | `3`: 1 x 3 x 5 + 15 from cell (1, 3) | `30`".
- Problem: arithmetic is right (recomputed below), but `k` in the code and the visual is an index (here 1), the table writes the balloon's value (3); a learner matching row to a `k last` pointer sees `k = 1`. The choice between alternatives is only in the outro for the last row.
- Evidence: recomputation below.
- Proposed fix: write "k = 1 (balloon 3)" and show the losing option (8 for k = 2).
- Status: open

### F9 (primary C5, also C3; Minor) Watch notice and visuals omit three things the learner needs
- Where: `explain.ts` `watch.notice`; `Visual.tsx`.
- Lesson says: "In the tree, every house shows a (rob, skip) pair, which stays `(?, ?)` until it is solved." "rows are visited sets and columns are the last city".
- Problem: (a) while a node is working the pair shows `(rob, ?)` (Visual `live` branch) so "stays (?, ?)" is false for those steps; (b) the TSP table lists only odd masks (those containing city A), without saying so; (c) mask rows print most significant bit first (`0001` = {A}), A is the rightmost bit, while the columns A..D run left to right, and the dashed `mask` marker in the bit display flags the last city `i`, not the set bits, with no legend entry.
- Evidence: `Visual.tsx` lines for `live`, `odd`, `states: { [step.i]: 'mask' }`; `bin(m, n)` in model.
- Proposed fix: one sentence each: "(rob, ?) appears while a house is half solved", "only masks that contain A are shown", "bit 0 is city A, so it is the rightmost bit".
- Status: open

### F10 (primary C4; Minor) LeetCode list: no Easy row, not easy-to-hard, one digit row, 847 note says BFS not DP
- Where: `curriculum.ts` rows.
- Problem: order is Med, Med, Hard, Med, Hard, Med, Hard, Hard, Med, Med, Hard, Hard, Hard; rows are not grouped by technique in difficulty order (interval 5, 516, 312, 1039, 664; tree 337, 968; bitmask 847, 464, 698, 1125, 943; digit 233). The 847 note ("BFS over (mask, node) states") names BFS, not the DP. 5 is tagged Two Pointers/Manacher; the interval-DP table is one of three standard solutions (note says "or expand around the center", fine). 233 is the only digit row and the note names no state. Fit per row: 312, 516, 1039, 664 interval DP is the standard solution; 337, 968 tree DP; 464, 698, 1125, 943 bitmask DP; 847 standard solution is BFS over (mask, node), a shortest-path on a state graph with a bitmask. No premium rows; all `paid: false` in the snapshot.
- Evidence: snapshot tags (e.g. 464: Bitmask, Memoization; 698: Backtracking, Bitmask; 233: Math, Dynamic Programming, Recursion).
- Proposed fix: order within each technique Med then Hard (1039 before 312, 337 before 968, 464/698 before 1125/943/847); rewrite 233 note once F1 is decided ("state (pos, tight, count of ones so far)"); mark 847 as "BFS over states, the same mask-and-last-node state as the TSP tab".
- Status: open

### F11 (primary C5; Minor) Idea, analogy and how-step 5 fit one technique each
- Where: `explain.ts` `analogy.body`, `how.steps[4]`, `when.body`.
- Lesson says: analogy: "I have seen these three towns and I am standing in this one"; how 5: "Read the answer from the cell that covers the whole problem, such as `dp[0][n - 1]`."
- Problem: the analogy maps to the bitmask only (cities seen plus current city); interval and tree states do not map. Step 5 describes only interval DP; TSP closes with `min(dp[full][i] + d[i][0])` (a loop back to A) and tree DP with `max(dfs(root))`; neither is in the how-steps. `when` limits bitmask to "visit every item once", but rows 464, 698 and 1125 are subset-state problems that do not visit items in a route.
- Evidence: panels `return min(dp[full][i] + d[i][0] for i in range(n))`, `return max(dfs(root))`.
- Proposed fix: step 5: "Read the answer from the cell that covers the whole problem: `dp[0][n - 1]`, `min(dp[full][i] + d[i][0])`, or `max(dfs(root))`." `when`: "choose or assign items where the state is which items are used".
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "ten balloons can be burst in over three million orders" | 10! = 3,628,800 | ok |
| Burst panel, 500 random inputs (0-7 balloons, 0-9 values) vs brute force | `panels.py`, panel exec'd with no imports | 0 mismatches |
| TSP panel, 500 random n 1-7 with 20% missing roads vs all permutations | same | 0 mismatches (answer `inf` when no tour) |
| Rob panel, 300 random trees up to 13 nodes vs subset brute force | same | 0 mismatches |
| Model vs brute force, 300 random inputs per variant plus every preset | scratch vitest, file deleted | `burst bad 0`, `tsp bad 0`, `rob bad 0`, all presets `verify.ok = true` |
| "4 cities: 8 masks that matter; 15 cities: 16,384" | 2^(n-1) | ok (stat `Masks reached 8/8`) |
| "Bitmask DP … roughly 20 items" | USACO bitmask page uses N <= 20 | ok |
| Burst boundary: `v = [1] + nums + [1]`, k is the LAST balloon in (l, r), earns `v[l]*v[k]*v[r]`, loop by increasing width | panel lines 1-9, messages | ok |
| Pitfall 3 "Start from dp[1][0] = 0" | panel line 4 | ok |
| Pitfall 4 and rob messages: skip = max(l_rob, l_skip) + max(r_rob, r_skip), rob = val + both skips | panel lines 6-7 | ok |
| Step to code line mapping, all three panels (`step.line`) | read against panels | ok (burst 3,7,9,10,11; tsp 4,5,7,11,13; rob 1,3,6,7,8,9) |
| TSP `not (mask >> i) & 1` | precedence: `not` binds looser than `&` | ok |
| Bits visual (`mask`, `1 << j`, `|`, `nxt`) agrees with panel `nxt = mask | (1 << j)` | read Visual.tsx | ok |
| "Interval DP O(n³)" | Wikipedia Matrix chain: "O(n^3) dynamic programming algorithm" | ok |
| Wikipedia Held-Karp time/space Θ(2^n n^2), Θ(n 2^n) | https://en.wikipedia.org/wiki/Held%E2%80%93Karp_algorithm | cited in F2 |

## Features checked
Three tabs exist (interval, bitmask, tree) with 4, 5 and 4 presets; no custom input; round chips per tab; verify line per tab matches brute force. No toggle or custom field is promised in the text. A fourth (digit) tab is not promised in the text ("three") but is in the title.

## Data hygiene (fields the learner does not see)
- `template` is a matrix-chain style loop (`range(2, n+1)`, `r = l + length - 1`, split `dp[l][k] + dp[k+1][r]`) while the panel uses padded `v`, `range(2, n)`, `r = l + length`, `dp[l][k] + dp[k][r]`: two conventions in one lesson (hygiene, Minor).
- `when`/`core`/`visualization` name digit DP ("state (pos, tight, extra)"); `visualization` mentions "triangular table", "bit-grid", and "(take, skip)" while the page shows a full square table and the tree uses `(rob, skip)`.

## C3 by-hand table recomputation
Ran in a fresh interpreter: `v=[1,3,1,5,1]`, `dp[l][r] = max_k dp[l][k] + v[l]*v[k]*v[r] + dp[k][r]` by increasing width. Output:

| Interval | candidates {k: gain} | dp | Lesson row |
|---|---|---|---|
| (0, 2) | {1: 3} | 3 | `3` ok |
| (1, 3) | {2: 15} | 15 | `15` ok |
| (2, 4) | {3: 5} | 5 | `5` ok |
| (0, 3) | {1: 30, 2: 8} | 30 | `30` ok |
| (1, 4) | {2: 8, 3: 30} | 30 | `30` ok |
| (0, 4) | {1: 33, 2: 9, 3: 35} | 35 | `35` ok; outro "33 … 9" ok |

No row differs. The by-hand input [3,1,5] is not a preset (presets: [3,1,5,8], [4,2,6,1,5], [7], []), recomputed independently as above; it needs interval DP and has no TSP or tree counterpart (no by-hand for those two techniques). Presets: Classic [3,1,5,8] = 167 matches the LeetCode example.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 5 | Longest Palindromic Substring | weak | tags Two Pointers, Manacher; interval table is valid but the usual answer is expand-around-center; no split point k |
| 516 | Longest Palindromic Subsequence | good | interval DP on (l, r) |
| 312 | Burst Balloons | good | the lesson's interval tab |
| 1039 | Min Score Triangulation | good | apex k, same as (l, k, r) split; Medium after a Hard |
| 664 | Strange Printer | good | interval DP |
| 337 | House Robber III | good | the lesson's tree tab |
| 968 | Binary Tree Cameras | good | tree DP states; Hard before Medium rows |
| 847 | Shortest Path Visiting All Nodes | good | standard solution BFS over (mask, node), not a table; note names BFS only |
| 464 | Can I Win | good | memo over mask |
| 698 | Partition to K Equal Sum Subsets | good | bitmask DP or backtracking |
| 1125 | Smallest Sufficient Team | good | mask of skills |
| 943 | Find the Shortest Superstring | good | TSP-style on words, matches the tab's state (not its output) |
| 233 | Number of Digit One | good for digit DP, but no lesson content to apply it to | Hard, only digit row |

Easy-to-hard: no Easy row; order not rising (F10). Duplicates: none. Premium: none. LC numbers in labels: 312, 943, 337, all exist as rows.

## C5 consistency notes
- Analogy (notebook, pages, headed by a situation): page = table cell ok; "recurrence" defined ok; heading "seen these three towns and standing in this one" = bitmask state only (F11).
- How-steps 1-5 vs panels: 1, 2 (state and cell contents) match all three; 3 (order) matches burst (`for length`), TSP (`for mask`), rob (recursion); 4 ("try every choice") matches burst `for k`, TSP `for j`, but rob has no choice loop (it computes both options); 5 matches burst only (F11).
- Pitfalls match the panels (last balloon, loop order, `dp[1][0] = 0`, return both numbers).
- why: "A bitmask records exactly which cities are used, so the best way to finish does not depend on the order they were visited in" is true only together with the last city; pitfall 3 repairs it.

## Unverified claims
- Digit DP: no source loaded (cp-algorithms and USACO URLs 404), so the proposed definition of `tight` in F1 is from standard practice, not a fetched page; test it with a brute force if implemented.
- Tree DP definition: no fetched source; verified by the lesson's brute force and my own subset brute force over 300 trees.
- LC statements and constraints (n limits for 312, 847, 698) not read.

## Resolution
- F1: fixed. Retitled "DP — Intervals, Bitmask & Tree"; digit DP removed from `when`/`core`/`visualization`, LC 233 removed; digit DP tab in `fixes/dp-intervals-bitmask.todo.md`.
- F2: fixed. Chip now states time and space per technique; `extra` states TSP 2^n x n^2 time and 2^n x n memory.
- F3: fixed. `extra` says about n cubed / 6 tries, 220 for 10 balloons.
- F4: fixed. Both swatches use `soft`; added "Balloons inside the interval" and the dashed last-city bit entries.
- F5: fixed. Preset renamed "Six houses".
- F6: fixed. Problem line says heap order with the 2i+1 / 2i+2 rule.
- F7: fixed. Tab label "Bitmask DP, travelling salesman (LC 943 uses the same state)".
- F8: fixed. Column shows `k = index (value)` and the losing option (8) for the two-balloon rows.
- F9: fixed. Watch notice states `(rob, ?)`, odd masks only, and A as the rightmost bit.
- F10: fixed in part. Rows reordered Med then Hard, 847 and 233 notes rewritten (233 removed); no Easy row added (none verified; listed in TODO).
- F11: fixed in part. Analogy has a clause for the other tabs, how-step 5 covers the TSP close and `max(dfs(root))`, `when` bitmask signal widened; full how-steps and by-hand rows for the other tabs are TODO.
