# dp-knapsack-family: DP — Knapsack Family

Reviewed: 2026-11-29 · Commit: dc7a025 · Sources used (cited): cp-algorithms Knapsack https://cp-algorithms.com/dynamic_programming/knapsack.html ; USACO Guide https://usaco.guide/gold/knapsack ; Wikipedia Knapsack problem https://en.wikipedia.org/wiki/Knapsack_problem ; Wikipedia Subset sum problem https://en.wikipedia.org/wiki/Subset_sum_problem ; Wikipedia Change-making problem https://en.wikipedia.org/wiki/Change-making_problem ; `src/lessons/TraceLesson.tsx`, `src/styles/styles.css`, `src/components/visuals/DpTable.css`, `ArrayStrip.css` (legend and colours) ; `docs/content-review/lc-snapshot.json` (tags) ; code I ran (scratchpad `.../scratchpad/knap/run.py`, `r2.py`, `dump.json` from a throwaway vitest that was deleted). The Bullinaria PDF does not cover DP. · Fetched, not cited: none. Not read: LeetCode statements/editorials (rows judged by standard solutions I ran against brute force).

## Scope contract
Concepts the title, subtitle, `when` and `core` name: knapsack family; choose items under a capacity or target; 0/1 knapsack (capacity backwards, each item once); unbounded (forwards, reuse); subset sum; counting combinations vs permutations (items outer vs target outer); complexity chip O(n·T).
Taught: subset sum / partition as boolean 0/1 (tab 1), fewest coins unbounded (tab 2, by-hand table, greedy-fails preset), count combinations unbounded (tab 3), the sweep-direction rule (how-step 4, why, pitfall 1), items-outer = combinations (limits, pitfall 4), parity check (pitfall 2), infinity as "unreachable" (pitfall 3).
Missing or only touched: 0/1 knapsack proper (weights, values, maximise; the word "knapsack" never appears in the lesson body), "subset sum is a boolean knapsack", permutations (a one-line pitfall, no tab), target sum reduction (row note only), pseudo-polynomial, 2D to 1D space optimisation and the O(T) space, "largest" (max) objective, a second capacity dimension (rows 474, 879).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 5 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

(Counted under the primary check; F-numbers below.) Everything numeric in the lesson is correct: every code panel, preset and the by-hand table match brute force. The defects are scope (no real knapsack) and the legend.

## Findings

### F1 (primary C2; Major) The title promises the knapsack family but no weight/value knapsack is taught or scoped out
- Where: title "DP — Knapsack Family"; `explain.ts` `when.body`, `extra`; `index.ts` variants.
- Lesson says: `when`: "stay under a limit ... smallest or largest count"; `extra`: "Three tabs, one shape. Subset sum (0/1) ... Fewest coins ... Counting ways". Curriculum `core`: "0/1 knapsack iterates capacity backwards (each item once)".
- Problem: the standard 0/1 knapsack (item has weight w and value v, maximise value within capacity W, `f[j] = max(f[j], f[j-w]+v)` iterated downward) is never shown; no tab has weights, values, "capacity" or a max objective, and the lesson never says that subset sum is the special case (value = weight, boolean) of it. "Largest count" and "stay under a limit" are named in `when` with nothing demonstrating them. The permutation counting (LC 377) and the two-dimensional capacity (474, 879) are only in rows/pitfalls. The learner can finish the lesson without ever meeting the thing in the title.
- Evidence: `grep -i knapsack` in `explain.ts`, `copy.tsx`, `model.ts`: no hits (only title/curriculum). cp-algorithms Knapsack: "Let f_{i,j} be the dynamic programming state holding the maximum total value the knapsack can carry with capacity j, when only the first i items are considered ... f_{i,j} = max(f_{i-1,j}, f_{i-1,j-w_i} + v_i)". USACO Guide /gold/knapsack: "The 0/1 Knapsack problem: Choosing a subset of items such that we maximize their total value and their total weight does not exceed the capacity of the container".
- Proposed fix: add to `extra` (or `idea`): "This is the knapsack family. The classic 0/1 knapsack gives each item a weight and a value and asks for the largest value within capacity W: `dp[j] = max(dp[j], dp[j - w] + v)`, swept downward. Subset sum is the special case where value equals weight and the cell is yes/no. The tabs show subset sum, fewest coins and counting ways; maximising value and a second capacity (LC 474, 879) use the same sweep with a different cell rule." Or add a fourth tab (0/1 max value).
- Status: open

### F2 (primary C3, also C5; Major) Legend swatches do not match the colours drawn
- Where: `model.ts` `LEGEND`; `Visual.tsx`; `TraceLesson.tsx` `LEGEND_CLASS`; `styles.css` lines 304-312; `DpTable.css`; `ArrayStrip.css`.
- Lesson says: legend "Cell it reads from" (`kind: 'range'`) and "Item finished" (`kind: 'done'`).
- Problem: `LEGEND_CLASS.range` is `''`, so the "Cell it reads from" swatch is the default white square, but the cell is drawn `.dp-table__cell--from` (blue-soft fill, blue border). `LEGEND_CLASS.done` is `round done` (black circle, `--ink`), but finished items in the top strip are `ArrayStrip` state `answer` (solid blue square, `.array-strip__cell--answer`). Nothing in the picture is a black circle. The picture also draws marks the legend never names: the base cell dp[0] and the answer cell (`answer: step.done && k === target`), and the picked option (blue-soft, bold) in the take/skip rows. Orange for "Cell being computed" is correct (`.dp-table__cell--current`, `--orange`). Same pattern as `heap.md` F1.
- Evidence: `TraceLesson.tsx` lines 15-18; `styles.css` `.legend i.done { background: var(--ink); }`; `DpTable.css` lines 15-16, 24-25; `ArrayStrip.css` line 16.
- Proposed fix: legend `[{hot, 'Cell being computed'}, {seen? or a blue-soft swatch, 'Cell it reads from'}, {answer, 'Item finished (top strip)'}]`, using `kind: 'seen'` (`round soft`, blue-soft) for the read cell and `kind: 'answer'` (solid blue) for finished items; optionally name the answer cell.
- Status: open

### F3 (primary C1, also C2; Minor) "Pseudo-polynomial" is never named, T is undefined, space is never stated
- Where: curriculum `complexity` chip "O(n·T)." (displayed); `explain.ts` `limits.body`.
- Lesson says: "The work is the number of items times the goal: 3 coins and a goal of 6 is about 18 small steps, but a goal in the billions will not fit."
- Problem: the practical consequence is right, but the reason is not given: O(nT) is **pseudo-polynomial**, because T is a value, not the input length (a billion needs only about 30 bits). The chip uses `T`, which only the first tab's code defines (`T = total // 2`); the coin tabs call it `amount`, `limits` calls it "the goal". Space O(T) (one row) is not stated anywhere, and the chip omits space.
- Evidence: Wikipedia Knapsack problem: "the O(nW) complexity does not contradict the fact that the knapsack problem is NP-complete, since W, unlike n, is not polynomial in the length of the input to the problem. The length of the W input to the problem is proportional to the number of bits in W, log W, not to W itself." Wikipedia Change-making: "weakly NP-hard, but may be solved optimally in pseudo-polynomial time by dynamic programming".
- Proposed fix: `limits`: "... is O(n·T) time and O(T) space, where T is the goal total (the target, or the amount). That is pseudo-polynomial: T is a value, so a goal of a billion has only about 30 bits but needs a billion cells." Chip: "O(n·T) time, O(T) space (T = target total)."
- Status: open

### F4 (primary C5, also C1; Minor) The 2D table behind the 1D row (and the cost of dropping it) is never taught
- Where: `explain.ts` `how.steps[3]`, `why` (`copy.tsx`).
- Lesson says: "Going down, dp[t - x] has not seen this item yet, so each item is used at most once. Going up, dp[t - x] may already include it".
- Problem: the rule is stated correctly (verified, see Verified OK) but only as a property of a single row. The reason is that the natural state is `f[i][j]` (first i items, total j), whose transition reads row i-1, and that the one-row version replaces row i-1 by the same array; this is also the "2D to 1D space optimisation" the task calls out, and it is not mentioned. A learner who meets the 2D form (LC editorials, Wikipedia) cannot connect it.
- Evidence: cp-algorithms Knapsack: "as f_i is only dependent on f_{i-1}, we can remove the first dimension ... that should be executed in the decreasing order of j (so that f_{j-w_i} implicitly corresponds to f_{i-1,j-w_i} and not f_{i,j-w_i})". Ran: upward 0/1 on `[3,9]` returns True (truth False); downward min-coins on `[1,3,4], 6` returns inf (truth 2) and downward ways on `[1,2,5], 5` returns 1 (truth 4), so the direction is load-bearing both ways.
- Proposed fix: add to `why`: "Written with a full table f[i][t] (first i items, total t), each cell reads row i-1 (0/1) or row i (unbounded). Keeping one row saves space, O(T) instead of O(nT), and the sweep direction is what makes the single row stand in for the right row."
- Status: open

### F5 (primary C1; Minor) "When counting ways, the loop over items must stay outside" is overstated
- Where: `explain.ts` `limits.body`; curriculum `core`, row 377 "Count permutations (target outer loop)."
- Lesson says: "When counting ways, the loop over items must stay outside, so that 1 + 3 and 3 + 1 count once."
- Problem: true only when the question counts combinations (LC 518). LC 377 counts ordered sequences and needs the amount loop outside; there the sentence is false. Pitfall 4 states both correctly, so `limits` should say "combinations". Also "permutations" in row 377 and `core` is loose: 377 allows repeated numbers, so these are ordered sequences (compositions), not permutations.
- Evidence: ran: `[1,2,3]`, amount 4: items-outer gives 4 (matches 518), amount-outer gives 7 (equals the independent LC 377 recursion, 7). USACO Guide /gold/knapsack: "Note that the order of the items matters in this problem".
- Proposed fix: "When counting combinations (LC 518), keep the loop over items outside so that 1 + 3 and 3 + 1 count once; put the amount loop outside to count ordered sequences (LC 377)." Row 377: "Count ordered sequences (amount outer loop)."
- Status: open

### F6 (primary C1; Minor) Cost example and framing numbers
- Where: `explain.ts` `limits.body`, `idea.intro`.
- Lesson says: "3 coins and a goal of 6 is about 18 small steps"; "each item doubles the possibilities".
- Problem: n·T = 18 is the bound; the trace for coins 1, 3, 4 and goal 6 performs 6 + 4 + 3 = 13 cell updates (the model's stats), so a learner counting steps sees 13. Say "at most 18". "Each item doubles" is the 0/1 picture; for reusable coins the choices per coin are 0, 1, 2, ... copies.
- Evidence: model dump for preset "1 3 4, amount 6": sweeps `t: 1 → 6`, `3 → 6`, `4 → 6` = 6 + 4 + 3 = 13.
- Proposed fix: "about 18 small steps at most (13 in the tab)"; "each item doubles the choices (take it or not), or multiplies them when coins can repeat".
- Status: open

### F7 (primary C1; Minor) Item preconditions missing (positive integers)
- Where: `explain.ts` `limits.body`.
- Lesson says: "The total is a whole number small enough to have a cell for each value."
- Problem: items must also be positive whole numbers. A zero coin breaks the unbounded tabs: `change(3, [0, 1])` returns 2 (infinitely many combinations exist; the table gives a wrong finite number). LC 416/322/518 constraints guarantee positive values (LC 494 allows 0, handled by the downward sweep: 2000 random cases with zeros matched brute force).
- Evidence: ran the panel verbatim: `change(3,[0,1])` -> 2, `change(3,[1])` -> 1.
- Proposed fix: "The item sizes and the goal are positive whole numbers, and the goal is small enough ..."
- Status: open

### F8 (primary C3; Minor) `watch.notice` overstates "the winner is highlighted" and invites a comparison that is confounded
- Where: `explain.ts` `watch.notice`; `model.ts` `apply` (`picked`).
- Lesson says: "The two rows below show the two options for that cell, keeping the old value or using the item, and the winner is highlighted. Try the three tabs and compare how the sweep direction changes which cells get filled."
- Problem: in the ways tab the cell is the sum of both options and in the subset-sum tab it is "either", so both rows can be highlighted at once; there is no single winner. In min-coins, when the old value is finite and `dp[t-c]` is ∞, `picked` is `[]`, so the kept value is the winner but nothing is highlighted. Comparing the tabs does not isolate direction (the tabs also change the rule and the problem), and no tab runs the wrong direction. Also the step message says "Sweep t from 11 up to 11" in the 0/1 tab (single-cell sweep, `first <= last` picks 'up').
- Evidence: `model.ts` `picked: better ? ['take'] : b === INF ? [] : ['skip']`; ways `picked` pushes both when both > 0; message dump "Take number 11. Sweep t from 11 up to 11; smaller cells cannot use it." (preset `1 5 11 5`).
- Proposed fix: "the option(s) that contributed are highlighted (both, when the cell adds or ors them)"; "Notice that the first tab sweeps down and the other two sweep up"; use "from 11 to 11" when first equals last.
- Status: open

### F9 (primary C5; Minor) Code lines without a how-step; the analogy fits only the unbounded tabs
- Where: `explain.ts` `how.steps`, `analogy`; `model.ts` `PARTITION_CODE`, coin-change return line.
- Problem: the subset-sum panel starts with `total = sum(nums)`, `if total % 2: return False`, `T = total // 2`, none of which is in a how-step (parity is only in pitfall 2, the half-total in the preset setup message); the coin-change return `... if dp[amount] != INF else -1` (the -1 convention) is not in step 5. The shop analogy (one notebook line per price, unlimited coins) maps to the unbounded tabs; nothing in it says one use per number for the 0/1 tab, and the direction rule is not in it. Analogy mapping: notebook lines = cells, coin types = items, "price minus this coin" = `dp[t - c]`, "rewrite the line" = update; unmapped: the sweep direction, reuse vs once, the half-total target.
- Proposed fix: step 1 add "For splitting into two equal halves, the goal is half the total, and an odd total stops right away."; step 5 add "(or -1 when it is still 'nothing yet')"; analogy: add one sentence "In the splitting tab each number is a single bill you may spend once".
- Status: open

### F10 (primary C4; Minor) Row order, thin 494 note, and justification of the shared row 322
- Where: `curriculum.ts` rows of `dp-knapsack-family`.
- Problem: order is 416, 494, 474, 518, 377, 322, 1049, 879. 322 (the plainest unbounded problem, and tab 2) comes after 518 and 377 which build on it; 494 sits second but needs the subset-sum reduction plus counting, which the lesson never shows. Row 494 "Transform to subset sum (total + target)/2 and count ways." omits the conditions: (total + target) must be even and |target| <= total, otherwise the answer is 0; the count then uses the downward 0/1 sweep with `+=`. All Medium except 879: no Easy row (none exists on LeetCode for this topic; Info). 322 also appears in `dp-1d` (row note "unbounded-knapsack style"); justified here because tab 2 is LC 322.
- Evidence: ran the standard 494 solution (parity and range check, then `dp[s] += dp[s-x]` over s from S down to x) against all 2^n sign assignments on 2000 random inputs including zeros: 0 mismatches; `[1,1,1,1,1]`, target 3 gives 5, `[1]`, target 1 gives 1 (LC examples).
- Proposed fix: order 416, 322, 518, 377, 494, 474, 1049, 879; 494 how: "With P the subset taking +, P - (total - P) = target, so P = (total + target) / 2. If that is not a whole number or |target| > total the answer is 0; otherwise count subsets summing to P with a downward sweep."
- Status: open

### F11 (primary C4; Info) Not a defect: 279 is not a row here
- The brief listed 279 among this lesson's fit rows; the topic's last row is 879 (Profitable Schemes). 279 Perfect Squares is only in `dp-1d`. No change needed.
- Status: info

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "Going from high t down to low means dp[t - x] has not used this item yet, so each item is used once. Going from low up lets it be used again." | cp-algorithms Knapsack (decreasing order for 0/1; complete knapsack allows unlimited use); my run: upward 0/1 gives wrong True on `[3,9]`; downward unbounded gives inf / 1 | correct, panels match (`range(T, x-1, -1)`; `range(c, amount+1)` twice) |
| Pitfall 1: nums = [3, 9] (T = 6), upward: dp[3] True then dp[6] True | ran upward variant: True, truth False (3 and 9 cannot split) | correct |
| Pitfall 2: odd total never splits; `total // 2` hides it | `[1,2,3,5]` total 11, 11//2 = 5; panel returns False | correct |
| Pitfall 4: amount outer counts ordered sequences (LC 377), coins outer combinations (LC 518) | ran `[1,2,3]`, 4: 7 vs 4 | correct, and 518 vs 377 assigned correctly |
| By-hand table (coins 1, 3, 4; goal 6): `0 1 2 3 4 5 6`, `0 1 2 1 2 3 2`, `0 1 2 1 1 2 2`, answer 2 | model rows (same input as preset 2) and independent memoised recursion | all rows match; "cells 3 to 6" and "cells 4 and 5" are the improved cells; answer 2 = 3 + 3 |
| "Taking the biggest coin first (4 + 1 + 1) would cost 3" | greedy by hand, BFS gives 2 | correct; Wikipedia Change-making: greedy "is not the case for arbitrary coin systems" |
| Subset sum is yes/no, 0/1, dp[0] true | Wikipedia Subset sum: "SSP can be solved in pseudo-polynomial time using dynamic programming" | correct |
| Panels `can_partition`, `coin_change`, `change` run exactly as shown with no imports | `exec` in a fresh namespace | no NameError (`float("inf")` used); tier-0 lint had no hits for this lesson |
| All presets (partition 4, min-coins 4, ways 4) | model `verify.ok` all True; Python panels: 2, -1, 0, 3, 4, 4, 1, 0 etc. | match |
| Random equivalence | 3000 random cases (nums <= 8 items, coins 1-4 of 1..9, amount <= 25) of the three Python panels vs subset enumeration, memoised min, and "how many of each coin" recursion; plus 600 random cases through the TS models' `verify` | 0 mismatches |
| Unreachable handling | `inf + 1` stays inf in Python; `-1` returned for `[2]`, 3 | correct; amount 0 gives 0 / 1 as the presets say |
| Code line indices (`lines.start/loop/sweep/update/ret`) | compared with `model.code` 0-based | all point at the intended statements in all three panels |
| LC numbers in labels: 416, 322, 518 and their panel shapes | `can_partition(nums)` returns bool; `coin_change(coins, amount)` returns -1 when impossible; `change(amount, coins)` returns the count (parameter order matches LC 518) | correct |
| Space and time are n·T for the coin tabs | counting updates in dump | upper bound correct (see F6) |

## Features checked
- Top strip of items with the current one highlighted: exists (`ArrayStrip`, orange `hot`).
- Current cell and "cell it reads from": exist (`DpTable` current/from states; colours orange and blue-soft).
- Two option rows (keep/skip and use/take) with a highlighted choice: exist (see F8 on "winner").
- Three tabs: exist. No toggle or tab runs the wrong sweep direction; pitfall 1 is described only.
- No table on the odd-total preset (`step.dp` empty; status line says no table is built): consistent with the code, which returns before building it.
- Counters (`ITEMS DONE`, `SUMS REACHABLE`, `AMOUNTS MADE`, `dp[AMOUNT]`) exist and read correctly.
- Invariant text (`status.invariant`) uses the number of finished items; correct during and after each sweep.

## Data hygiene (fields the learner does not see)
- `template` is subset sum only, fine. `visualization` "a capacity row with items processed one at a time and bits flipping on" is accurate for tab 1 only; tabs 2 and 3 show numbers, not bits.
- `core` "0/1 knapsack iterates capacity backwards" names knapsack; the lesson's 0/1 tab is subset sum (F1). `when` "counting combinations versus permutations" has no permutation tab (named, not demonstrated).

## C3 by-hand table recomputation
Commands: `python3 -I .../scratchpad/knap/run.py` (panels exec'd verbatim from `model.code` into a fresh namespace; independent brute forces) and a throwaway vitest dumping the model's `dp` rows (file deleted).
The lesson's by-hand input equals preset 2 (`1 3 4`, amount 6).
| After | Lesson | Model | Independent |
|---|---|---|---|
| Start | `0 ∞ ∞ ∞ ∞ ∞ ∞` | same | same |
| Coin 1 | `0 1 2 3 4 5 6` | same | same |
| Coin 3 | `0 1 2 1 2 3 2` | same | same |
| Coin 4 | `0 1 2 1 1 2 2`, dp[6] = 2 | same | memoised recursion 2 |
No row differs. The table needs this technique (a greedy pick gives 3). Presets: partition `1 5 11 5` True, `2 2 3 5` False, `6` False, `1 2 3 5` False; min-coins 3, 2, -1, 0; ways 4, 4, 0, 1; the ways/min values equal the recursion/BFS.
Watch.notice vs legend/CSS: "highlighted one is being processed" (orange, ok), "current" and "cell it reads from" (orange, blue-soft, ok), winner highlighted (F8), legend swatches (F2).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 416 | Partition Equal Subset Sum | good | tab 1; tags Knapsack, 0-1 Knapsack; panel matches |
| 494 | Target Sum | good | reduction to subset sum correct; note omits parity/range (F10); verified by brute force |
| 474 | Ones and Zeroes | good | 2D capacity 0/1, both loops downward; ran against subset brute force, example 4 |
| 518 | Coin Change II | good | tab 3, combinations, items outer; matches |
| 377 | Combination Sum IV | good | amount outer, ordered sequences; "permutations" loose (F5); tags lack Knapsack but the standard solution is this DP |
| 322 | Coin Change | good | tab 2; also in dp-1d (shared, justified) |
| 1049 | Last Stone Weight II | good | `total - 2 * (largest reachable <= total/2)`; ran: `[2,7,4,1,8,1]` -> 1, `[31,26,33,21,40]` -> 5 |
| 879 | Profitable Schemes | good | two-constraint 0/1 (people, profit capped at minProfit), Hard; ran vs brute force on 1500 inputs, examples 2 and 7 |
Duplicates: 322 only (also dp-1d). Premium: none. Order: see F10 (322 late). Coverage: subset sum, count 0/1, 2D 0/1, combinations, ordered sequences, min unbounded, closest-to-half, two constraints. No plain value/weight knapsack exists as a LeetCode problem; the lesson itself has none (F1).

## C5 consistency notes
Step-to-code mapping: how-step 1 -> `dp = ...` and `dp[0] = ...` (all panels); step 2 -> `for x in nums` / `for c in coins`; step 3 -> inner `for t` plus the update line; step 4 -> the `range(...)` bounds, matched by the panel direction; step 5 -> `return`. In order for every tab. Code with no step: parity check, `T = total // 2`, `-1` convention (F9). Running the how-steps on the by-hand example reproduces the same three rows. Idea, when, limits, why and pitfalls agree, except `limits` "counting ways ... items outside" is narrower than "ways" (F5). A newcomer could predict dp[1] and dp[2] after coin 1 from idea + analogy + how.

## Unverified claims
- LeetCode statements were not fetched; fit for 474, 879, 1049 rests on standard solutions that I ran against brute force and on snapshot tags.
- The USACO page lists "Coin Combinations I/II (Unordered/Ordered)" labels; I did not rely on them.

## Resolution
- F1: fixed. Retitled "DP — Subset Sum & Coin Change (Knapsack Style)" (curriculum json: title, when, core, visualization); `when` drops "largest"/"stay under a limit"; `extra` says subset sum is a boolean knapsack and the weight/value version is not drawn. Weight/value tab in TODO.
- F2: fixed. Legend now: hot, soft (read cell / option used), answer (finished item or answer cell), base cell (thick border).
- F3: fixed. `limits` names pseudo-polynomial, O(T) space, T defined; chip rewritten.
- F4: todo. 2D table behind the 1D row (TODO file).
- F5: fixed. `limits` says combinations (LC 518) vs ordered sequences (LC 377); row 377 reworded.
- F6: fixed. "at most 18 steps ... the tab does 13"; "every item adds a choice" intro.
- F7: fixed. Positive whole numbers stated in `limits`.
- F8: fixed. `watch.notice` reworded (options highlighted, both or none); sweep message says "over just 11" when first equals last; tab-direction comparison reworded.
- F9: fixed. Parity/half-total clause in step 1, -1 clause in step 5, single-bill sentence in the analogy.
- F10: fixed. Rows ordered 416, 322, 518, 377, 494, 474, 1049, 879; 494 note states parity and |target| <= total. No Easy row added (none verified; ledger found none).
- F11: not an issue (info only).
