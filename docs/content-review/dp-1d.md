# dp-1d: DP — 1D / Linear

Reviewed: 2026-11-29 · Commit: dc7a025 · Sources used (cited): Wikipedia Dynamic programming https://en.wikipedia.org/wiki/Dynamic_programming ; cp-algorithms LIS https://cp-algorithms.com/dynamic_programming/longest_increasing_subsequence.html ; Wikipedia Longest increasing subsequence https://en.wikipedia.org/wiki/Longest_increasing_subsequence ; Wikipedia Change-making problem https://en.wikipedia.org/wiki/Change-making_problem ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/dp1d/chk.py` and the model dump `.../dp1d/dump.txt`). The Bullinaria PDF has no DP content. · Fetched, not cited: USACO Guide https://usaco.guide/gold/intro-dp (200; it is a link list, "Mentions memoization", no sentence I could use for a claim); Wikipedia Fibonacci number https://en.wikipedia.org/wiki/Fibonacci_number (200; only Binet closed form, nothing on the O(1)-space loop). Not read: LeetCode statements and editorials. `tier0-code-panels.md` has no row for dp-1d (no lint hits).

## Scope contract
Concepts the title, subtitle, `when`, `core`, `complexity` name: DP over a line (prefix cells), "a count, a maximum or a minimum", "number of ways", recurrence on a few earlier cells, space drops to O(1) (core), "typically O(n)" (chip).
Taught: House Robber (take or skip, adjacency, `dp[i]` = best for first i houses, `dp[0]` base, left-to-right fill, answer `dp[n]`, walk-back), Coin Change (unreachable = infinity, greedy counterexample 1,3,4 / 6, answer -1), LIS (`dp[i]` = best chain ending at i, answer `max(dp)`, strict `<`, O(n^2) shown).
Missing or only touched: top-down memoisation vs bottom-up tabulation (never named), overlapping subproblems (never named), O(1) space for fixed look-back (only in undisplayed `core` and `template`), a counting variant ("number of ways" is in `when`; no tab; LC 70 and 91 are rows only), LIS O(n log n) (only the LC 300 row note), a Fibonacci-style first example (LC 70 is the first row).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 2 | 1 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | warn | 0 | 0 | 2 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

## Findings

### F1 (primary C1, also C5; Major) Complexity chip "typically O(n)" is false for two of the three tabs and per-variant costs are never stated
- Where: `curriculum.ts` dp-1d `complexity` (displayed chip); `explain.ts` `extra.body`.
- Lesson says: chip "typically O(n)."; `extra`: "Coin change costs one try per coin per amount, and longest increasing subsequence compares each element with every earlier one, about 28 pairs for 8 elements."
- Problem: Robber is O(n), but Coin Change is O(amount x coins) (preset 1,3,4 / amount 10: `COIN TRIES = 30`) and the LIS tab is O(n^2) (stat `PAIRS CHECKED 28 of 28`). The chip contradicts the tabs on the same page. The text never writes "O(n^2)" or says that a faster O(n log n) LIS exists (only the LC 300 row note does). Space (O(n) table, O(1) for fixed look-back, still O(n) for LIS/coin) is never stated.
- Evidence: model dump: coins `[1,3,4]`, amount 10 ends with `COIN TRIES=30`; LIS `[10,9,2,5,3,7,101,18]` ends `PAIRS CHECKED=28 of 28`. cp-algorithms LIS: "Solution in $O(n^2)$ with dynamic programming ... $d[i]$ is the length of the longest increasing subsequence that ends in the element at index $i$" and a separate "Solution in $O(n \log n)$ with dynamic programming and binary search". Wikipedia LIS: "solvable in time O(n log n)".
- Proposed fix: chip: "O(n) for a fixed look-back (robber); O(n x coins) coin change; O(n^2) LIS (O(n log n) with binary search)." Add one sentence to `extra`: "The LIS table here is O(n^2); a different table plus binary search brings it to O(n log n)."
- Status: open

### F2 (primary C1, also C5; Major) `why` calls a fill-order argument "optimal substructure" and never states overlapping subproblems, the reason a table helps
- Where: `copy.tsx` `why`; `explain.ts` `idea.intro`, `limits.body`.
- Lesson says: "A cell is final as soon as its own computation finishes, because it only reads cells to its left and those never change again. That is optimal substructure: the best answer for a prefix is built from the best answers of smaller prefixes, so the many overlapping choices collapse into one pass instead of an exponential search."
- Problem: "reads only cells to its left" is a dependency-order (acyclic) fact, not optimal substructure. The second half of the sentence is the right definition of optimal substructure, but the second required property, **overlapping subproblems** (the same subproblem is needed many times), is never named; "overlapping choices" is a different thing. Without it a learner cannot tell DP from divide and conquer, and "nothing is ever solved twice" has no stated cause. The lesson also never shows the naive recursion blowing up. Top-down memoisation vs bottom-up tabulation is not mentioned (the lesson only does bottom-up and does not call it that).
- Evidence: Wikipedia Dynamic programming: "dynamic programming to be applicable: optimal substructure and overlapping subproblems. If a problem can be solved by combining optimal solutions to non-overlapping subproblems, the strategy is called 'divide and conquer' instead." Same page: "Top-down approach ... memoize or store the solutions ... Bottom-up approach ... solving the subproblems first". I ran naive `fib` recursion: calls for n = 10, 20, 30 are 177, 21891, 2692537.
- Proposed fix: replace `why` with: "Two things make this work. Optimal substructure: the best answer for a prefix is built from the best answers of smaller prefixes. Overlapping subproblems: plain recursion would solve the same small prefix again and again (Fibonacci by plain recursion makes 2,692,537 calls for n = 30), so storing each answer once turns an exponential search into one pass. This lesson fills the table bottom-up, from the smallest prefix; the same recurrence can be written top-down with a memo."
- Status: open

### F3 (primary C2; Minor) Space optimisation, counting and Fibonacci-style lookback are named but not taught
- Where: `curriculum.ts` `core` ("space drops to O(1)"), `template` (rolling `a, b`), `when` row hints "number of ways"; `explain.ts` `when.body`.
- Problem: the displayed `when` says "a count, a maximum or a minimum" and "number of ways", but no tab counts. Space reduction is only in undisplayed fields (Data hygiene). The O(1) claim is correct for fixed look-back and the lesson never says it does not apply to LIS or coin change (these need all earlier cells or a look-back of the coin sizes).
- Evidence: `chk.py` `rob2`: `a, b = 0, 0; for x in nums: a, b = b, max(b, a + x)` equals the lesson panel on 500 random arrays (True). The three panels equal brute force on 2000 random inputs each (`bad 0`, see C3 section).
- Proposed fix: one sentence in `limits` or `extra`: "When a cell only reads the last one or two cells (robber, climbing stairs) you can keep two variables instead of the table, O(1) space. LIS and coin change read many earlier cells, so they keep the table." Optionally note counting (LC 70, 91) is the same table with `+` instead of `max`.
- Status: open

### F4 (primary C1; Minor) Step message for house 1 says "rules out house 0"
- Where: `model.ts` `robberModel` loop message.
- Lesson says (preset [2, 7, 9, 3, 1], step 1): "House 1 is worth 2. Either skip it and keep dp[0], or rob it, which rules out house 0."
- Problem: there is no house 0; houses are numbered 1..n in the same messages.
- Evidence: `dump.txt` robber p=0 step 1 (the text uses `i - 1` unguarded for `i = 1`).
- Proposed fix: for `i === 1` use "or rob it (it has no earlier neighbour)".
- Status: open

### F5 (primary C5, also C1; Minor) Analogy and idea describe only the robber table; "last line is the answer" and "best answer for a prefix" fail for LIS and coin change
- Where: `explain.ts` `analogy.body[1]`, `idea.intro`, `limits.body`.
- Lesson says: "The last line is the answer to the whole question." and "The best answer for a prefix really can be built from the best answers of smaller prefixes."
- Problem: for LIS the last line is not the answer (`max(dp)`); how-step 5 and pitfall 1 correct it, but the analogy and idea contradict them. For Coin Change the cells are amounts, not prefixes. The analogy ("first 1 house? The first 2?") maps only to robber; nothing maps to coin amounts or "ends at i".
- Evidence: model dump LIS done message: "The longest chain can end anywhere, so the answer is the maximum of the whole table"; `lis` panel `return max(dp)`.
- Proposed fix: analogy: "The last line is the answer for most problems (for LIS you take the largest line)." limits: "smaller versions of the problem (shorter prefixes, smaller amounts)".
- Status: open

### F6 (primary C3; Minor) First-step counters are wrong and legend swatches do not match the picture
- Where: `model.ts` `lisModel.stats`, `coinModel.stats`; `TraceLesson.tsx` `LEGEND_CLASS`, `styles.css`, `ArrayStrip.css`.
- Problem (a): LIS step 0 (init) shows `ELEMENTS DONE=8 of 8` because `cur = -1` falls to `n`; it should be 0 of 8. Coin init shows `AMOUNTS FILLED=0 of 4` although dp[0] is filled (1 of 4), then `1 of 4` while computing amount 1, so the counter lags by one while the coin loop runs. (b): legend "Computed from" has kind `range`, which maps to `''` (a plain white swatch), but a "from" dp cell is drawn `--blue-soft` (`.dp-table__cell--from`). In the strip the "soft" cells are LIS `j` values being compared and coins already tried, shown blue-soft; the legend calls these "Computed from" although coins already tried are not what the cell was computed from. The `base` cell (3 px border) has no legend entry.
- Evidence: `dump.txt` lis p=0 step 0: `ELEMENTS DONE=8 of 8|PAIRS CHECKED=0 of 28`; coins p=1 step 0: `AMOUNTS FILLED=0 of 4`; `styles.css` `.legend i` rules have no style for `''`, `.dp-table__cell--from { background: var(--blue-soft) }`.
- Proposed fix: `ELEMENTS DONE` = `cur < 0 ? (kind === 'init' ? 0 : n) : cur`; coin `AMOUNTS FILLED` = `cur+1` while computing; give `Computed from` a `soft`-style swatch kind or change `LEGEND_CLASS.range` to `'soft'`.
- Status: open

### F7 (primary C3; Minor) By-hand row 1 reads `dp[0]` where the recurrence looks at `dp[-1]`
- Where: `explain.ts` `example.rows[0]`.
- Lesson says: "1 (loot 2) | 0 | 2 + dp[0] = 2 | 2".
- Problem: take for house i is `loot + dp[i-2]`; for i = 1 the model and code panel use `+ 0` ("there is no earlier house to skip over"). The value is the same (`dp[0] = 0`) but the table writes a different formula from row 2 ("7 + dp[0]") and from the panel. The outro says "Walking back ... robbed houses are 1, 3 and 5" with no rule (cell equals its left neighbour = skipped, else taken).
- Evidence: panel `take = nums[i - 1] + (dp[i - 2] if i >= 2 else 0)`; model take message for house 1.
- Proposed fix: row 1 take: "2 (no earlier house) = `2`"; outro: "Walking back: if dp[i] equals dp[i-1] the house was skipped, otherwise it was robbed and you jump to i-2."
- Status: open

### F8 (primary C5; Minor) The walk-back of robbed houses and LIS chain is shown in the picture but not in the code panels or how-steps
- Where: `explain.ts` `example.outro`, `watch.notice`; `model.ts` `code`.
- Lesson says: "At the end the answer cell and the robbed houses light up as 'Answer'."
- Problem: the panels return only `dp[-1]` / `max(dp)`; the reconstruction (robber: `dp[i] === dp[i-1]`; LIS: `parent[]`) exists in the model but not on screen, and how-step 5 says only "read the answer from the table".
- Evidence: `rob` panel last line `return dp[-1]`; `model.ts` walk-back loop and `parent` array.
- Proposed fix: add a how-step or one sentence ("to recover which houses, walk back from dp[n]: equal to dp[i-1] means skipped").
- Status: open

### F9 (primary C2; Minor) Memoisation vs tabulation and the plain-recursion blow-up are not shown
- Covered in F2 for the wrong-claim part. As scope: the title is "DP" and the brute force used by `verify` (bitmask, plain recursion) is the only place the exponential approach appears, off screen. Folded into F2 fix; counted here once for C2.
- Status: open

### F10 (primary C4; Minor) Row order: Maximum Subarray (53) sits after harder rows
- Where: `curriculum.ts` dp-1d rows: 70 Easy, 746 Easy, 198, 213, 91, 139, 152, 53, 300, 322, 279 (all Medium).
- Problem: 53 (Kadane, `cur = max(x, cur + x)`) is the simplest "best ending here" problem and the one-variable version of 152; it comes after 139 and 152. 746's note does not give the answer cell (`min(dp[n-1], dp[n-2])`); 213's note omits the single-house edge case.
- Evidence: `lc-snapshot.json` tags: 53 `Array, Divide and Conquer, Dynamic Programming`; 152 `Array, Dynamic Programming`.
- Proposed fix: move 53 after 213 or before 152.
- Status: open

### F11 (primary C4; Info) 322 also appears in dp-knapsack-family; 279 and 139 fit with caveats
- 322 is a tab here (1D min coins) and a row in dp-knapsack-family ("Unbounded minimum count."): justified, different framing. 279 is tagged Knapsack/BFS; "Same as coin change with squares as coins" is true (unbounded, coins = squares <= n). 139 is O(n^2) look-back over all j (like LIS), tags Trie/Memoization; standard DP solution is the row note. No premium rows. No Hard row; acceptable for a 1D intro.

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| By-hand table (all 5 rows, answer 12, robbed 1, 3, 5) | `chk.py` loop: (skip, take, dp) = (0,2,2), (2,7,7), (7,11,11), (11,10,11), (11,12,12); walk-back 12 = 2 + 9 + 1 | match |
| "`dp[i]` ... the most loot from the first `i` houses; `dp[0] = 0`"; `take` = loot + `dp[i-2]` | panel vs bitmask brute force, 4 presets (12, 4, 4, 41) and 2000 random arrays | match, `bad 0` |
| "over a million sets of non-adjacent houses" (30 houses) | independent-set count of a path of 30 = F(32) = 2,178,309 (`chk.py`) | true |
| "about 28 pairs for 8 elements" | 8*7/2 = 28; stat `28 of 28` | true |
| Coin: "unreachable amounts stay infinity"; try 2 and 5 with amount 3 | panel returns -1; using 0 as the unreachable value gives 1 (`bad0([2,5],3)`) | true |
| "coins 1, 3, 4 and amount 6: the largest coin gives 4 + 1 + 1, but 3 + 3 uses fewer" | `greedy` = 3 coins, optimal 2 | true |
| Wikipedia Change-making: "a greedy algorithm ... This is not the case for arbitrary coin systems" | fetched | supports the greedy-fails claim |
| LIS: "`dp[i]` ... chain that ends at i, which is why the answer is `max(dp)`"; strict `<`; equal values give all 1 | panel on `[4,4,4,4]` = 1; cp-algorithms same definition | true |
| LC labels: tab 1 "LC 198" = `rob(nums)` returns the max sum (int); tab 2 "LC 322" returns -1 when unreachable; tab 3 "LC 300" returns the length | panels run verbatim in a fresh namespace, no imports needed | all three match the LC output shape |
| Coin panel handles amount 0 (returns 0) and `inf + 1` | run | ok |
| Three panels vs brute force, 2000 random cases each (robber, LIS with duplicates, coin with random coin sets 1-7 and amounts 0-25, including -1 cases) | `chk.py` | 0 mismatches |
| `verify.ok` for every preset and custom amounts 0..10 | model dump (22 runs) | all "Matches brute force" |
| Panel `line` indices point at the right statements | dump `L` values vs `code` arrays (robber 1-6, coin 2-7, LIS 1-6); no out-of-range line | ok |
| Legend "Computing now" (orange), "Ruled out" (dim), "Answer" (blue) | `.dp-table__cell--current/--dim/--answer`, `.legend i.hot/.dim/.ans` | match |
| "unreachable amounts stay infinity (∞)" | `Visual.tsx` `fmt` maps Infinity to the symbol | ok |

## Features checked
- Variants: robber, coins (custom amount 0 to 10 exists; coins fixed at 1, 3, 4, the label says only "amount"), lis. Predict-the-decision options exist for robber (Rob it / Skip it) and LIS (Yes / No); the coin tab has none.
- Space optimisation, counting variant, top-down memo, O(n log n) LIS: do not exist as tabs or text (F1, F2, F3).
- No toggles are promised that are missing.

## Data hygiene (fields the learner does not see)
- `core`: "space drops to O(1)" is correct only for fixed look-back; template (robber rolling `a, b`) verified correct (`rob2` equals the panel). No false statement. `visualization`: "a dp array filling left to right with arrows to dependencies" - the DpTable doc says "Dependencies are tinted cells, not arrows" (Minor hygiene).

## C3 by-hand table recomputation
Ran `python3 -I .../dp1d/chk.py` (panels verbatim; only the standard library; no import needed). Lesson table vs run for `[2, 7, 9, 3, 1]`:
| house | lesson skip / take / dp | recomputed |
|---|---|---|
| 1 (2) | 0 / 2 / 2 | 0 / 2 / 2 (formula wording, F7) |
| 2 (7) | 2 / 7 / 7 | 2 / 7 / 7 |
| 3 (9) | 7 / 11 / 11 | 7 / 11 / 11 |
| 4 (3) | 11 / 10 / 11 | 11 / 10 / 11 |
| 5 (1) | 11 / 12 / 12 | 11 / 12 / 12 |
No value differs; same input as preset 0, whose model messages agree row by row. The table needs DP (take-or-skip with an adjacency rule). Presets: robber 12, 4, 4, 41; coin 2, -1, 3, 0; LIS 4, 1, 1, 1; all equal brute force. Panel vs `watch.notice`: "Computing now", "Computed from", "Ruled out", "Answer" all exist in the legend.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 70 | Climbing Stairs | good | Fibonacci-style count; row note right. No matching tab (F3). |
| 746 | Min Cost Climbing Stairs | good | Note omits the answer cell `min(dp[n-1], dp[n-2])`. |
| 198 | House Robber | good | Tab 1, LC output shape matches. |
| 213 | House Robber II | good | "Run twice" is the standard solution; single-house edge case not mentioned. |
| 91 | Decode Ways | good | Counting; note correct (single digit 1-9, two digits 10-26). |
| 139 | Word Break | good | Boolean DP with O(n^2) look-back over j; note correct. |
| 152 | Maximum Product Subarray | good | max and min ending here is the standard DP. |
| 53 | Maximum Subarray | good | Kadane is the 1D DP; ordered late (F10). |
| 300 | Longest Increasing Subsequence | good | Tab 3; note gives both O(n^2) and O(n log n); matches cp-algorithms. |
| 322 | Coin Change | good | Tab 2; also in dp-knapsack-family (F11). |
| 279 | Perfect Squares | good | Same as 322 with square coins; true. |
Easy, Easy, then Medium: rises easy to hard; no Hard row. No premium rows. No duplicates within the topic. LC numbers in labels (198, 322, 300) are correct and each panel solves that problem.

## C5 consistency notes
Analogy (notebook of solved sums):
| Analogy element | Concept element |
|---|---|
| notebook | `dp` table |
| a line | one cell `dp[i]` |
| glancing at lines above | recurrence |
| last line | answer (false for LIS, F5) |
| first 1, 2, 3 houses | prefixes (robber only) |
| Not mapped: coin amounts, "ends at i", take/skip choice, the adjacency rule, the walk back. |
Step-to-code (robber): how-step 1 -> panel line 1 comment; 2 -> `dp = [0] * ...`; 3 -> `skip`, `take` lines; 4 -> `dp[i] = max(skip, take)`; 5 -> `return dp[-1]`. In order. Coin and LIS follow the same shape (base line, loop, candidate, update, return); how-step 2 "dp[0] = 0" does not apply to LIS (base is "all 1", stated only in the step message). Running the how-steps on `[2,7,9,3,1]` gives the by-hand rows. A newcomer could predict dp[1] and dp[2] for robber; for coin change or LIS the analogy and how-steps do not tell them what a cell means (the tab messages do). Idea, when, limits, why and pitfalls do not contradict each other except F2 (substructure wording) and F5.

## Unverified claims
- LeetCode statements/editorials not fetched; C4 fit rests on the standard recurrences, the `lc-snapshot.json` tags and my own runs of the three LC-shaped panels.
- USACO intro-dp page loaded but is an index of external resources; no claim depends on it. Wikipedia Fibonacci number loaded but gives no statement on the O(1)-space iteration; the O(1) claim was checked by running the rolling-variable loop against the panel instead.

## Resolution
- F1: fixed. Chip (curriculum JSON) and `extra` now give per-tab time and space, O(n log n) LIS noted.
- F2: fixed. `why` names optimal substructure and overlapping subproblems, plus memo vs tabulation; `limits` reworded. Naive-recursion tab is TODO.
- F3: fixed. `when`, `core`, `limits`/`extra` aligned; O(1) space only for fixed look-back, not LIS or coin change. Counting and rolling-variable tabs are TODO.
- F4: fixed. House 1 message no longer mentions house 0.
- F5: fixed. Analogy and `limits` no longer claim the last line or prefixes always.
- F6: fixed. Step-0 counters corrected; "Computed from" legend uses `soft`. The `base` border has no legend entry (not added).
- F7: fixed. Row 1 reads "2 (no earlier house)"; outro states the walk-back rule.
- F8: fixed (sentence in how-step 5 and outro); code for it is TODO.
- F9: todo (folded into F2; tab in TODO).
- F10: fixed. 53 moved after 213; 746 and 213 notes extended. LC 70 is already an Easy row, so none added.
- F11: not an issue (info only).
