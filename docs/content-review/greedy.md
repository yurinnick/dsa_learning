# greedy: Greedy

Reviewed: 2026-11-29 · Commit: 132e1a8 · Sources used (cited): Wikipedia Greedy algorithm https://en.wikipedia.org/wiki/Greedy_algorithm ; Wikipedia Activity selection problem https://en.wikipedia.org/wiki/Activity_selection_problem ; Wikipedia Matroid https://en.wikipedia.org/wiki/Matroid ; USACO Guide Greedy with Sorting https://usaco.guide/silver/greedy ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/greedy/chk.py`, model dump `.../greedy/dump.txt`, panel dump `.../greedy/dump.json`, random model results `.../greedy/cases.json`); `lc-snapshot.json` tags. The Bullinaria PDF has no general greedy content (its Prim/Kruskal 11.8 and Dijkstra 11.6 are greedy examples but the lesson does not use them), so it is not cited. · Fetched, not cited: none (all four URLs returned 200 and are cited). Not read: LeetCode statements (GraphQL not used; constraints such as `start < end` in LC 435 and the uniqueness guarantee in LC 134 are from memory and marked Unverified below). `tier0-code-panels.md` row `greedy [intervals] | inf | missing import (from math import inf)` triaged in F2.

## Scope contract
Concepts the title ("Greedy", no subtitle), `when`, `core`, `complexity` name: local choice proven safe (exchange argument), scheduling, covering, jump reach, sort by the right key (end time, ratio, deadline), best feasible choice, running furthest reach, usually O(n log n) for the sort.
Taught: activity selection by earliest end (sort key, `s >= end` touching rule, why earliest end is safe, wrong keys: earliest start), Jump Game (running `reach`, `i > reach` stranded test), Gas Station (`total`, `tank`, restart), the exchange argument (in `why`, applied to intervals only), the coin change failure (1,3,4 / 6, text only), sort cost n log n vs single pass.
Missing or only touched: optimal substructure and "greedy-choice property" (never named), sort by ratio or deadline (named only in undisplayed `core`; no fractional knapsack, Huffman, job sequencing), "covering" (LC 452, row only), shortest-first as a wrong key (asserted in the analogy, never shown), the fact that greedy sometimes works for coin systems (not claimed, fine), a greedy-vs-DP trace of the coin counterexample (text only), Jump Game II (row only), space cost.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 5 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | warn | 0 | 0 | 2 |
| C4 LeetCode fit | fail | 0 | 1 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

The by-hand table, all 12 presets, 1500 random inputs per variant (model, panel and an independent DP or exhaustive oracle) all agree (0 disagreements). The central claims (earliest-end greedy, `>=`, sort cost, coin counterexample) are correct.

## Findings

### F1 (primary C4, also C1; Major) LC 452 row gives no tie convention, and the lesson's template gives the wrong answer there
- Where: `curriculum.ts` greedy row 452 `how`; `copy.tsx` pitfall 2.
- Lesson says: row 452 "Sort by end; one arrow at the earliest end covers all overlapping." Pitfall 2: "Use `s >= end`, not `>`, when intervals that merely touch are allowed (LC 435)."
- Problem: in LC 452 balloons that touch at a point share an arrow (closed intervals), so the test is the opposite, `s > end` starts a new arrow. A learner who reuses the lesson's panel (`s >= end`) for 452 gets 2 arrows for `[[1,2],[2,3]]`, where the correct answer is 1. The row note says "overlapping" without saying that touching counts, and the lesson never states that the two problems use opposite conventions.
- Evidence: `chk.py`: `arrows([[1,2],[2,3]])` with `s > end` gives 1; the lesson's `>=` greedy on the same input gives 2. The Wikipedia activity-selection definition ("non-conflicting if s_i >= f_j or s_j >= f_i") is the `>=` convention that LC 435 uses; 452 is a different problem statement (closed ranges). LC 452 statement: Unverified (not fetched), recalled.
- Proposed fix: row 452 `how`: "Sort by end; start a new arrow when `start > arrowPos` (balloons that touch share an arrow, the opposite tie rule from LC 435)." Add to pitfall 2: "Touching counts as overlap in LC 452, so there the test is `s > end`."
- Status: open

### F2 (primary C1, also C5; Minor) `inf` is used in the panel but never imported or defined
- Where: `model.ts` intervals `code` line 2.
- Lesson says: `end, keep = -inf, 0`
- Problem: run exactly as shown, the function raises `NameError: name 'inf' is not defined` on the first call. The how-step 2 ("minus infinity") and the panel line agree; only the import is missing (a how-step relies on the name, but the panel does set `end`, so this stays Minor).
- Evidence: `exec` of the panel in a fresh namespace, then `f([[1,4],[2,3]])`: `intervals EXC NameError name 'inf' is not defined`. With `inf` supplied all results are correct.
- Proposed fix: add `from math import inf` as line 1 of the panel (shifts every `step.line` by one) or use `float('-inf')` in place; or `end, keep = float('-inf'), 0`.
- Status: open

### F3 (primary C1; Minor) The correctness criterion is half stated, and the exchange argument is given only for intervals
- Where: `explain.ts` `limits.body`, `when.body`; `copy.tsx` `why`.
- Lesson says: limits "You can argue that the greedy pick is never worse than any other pick." why "Greedy is correct when an exchange argument holds ... For jump reach and gas, a single running number (furthest reach, tank) summarises everything that can matter about the past."
- Problem: the standard criterion has two parts, the greedy choice is safe and the rest is a smaller instance of the same problem (optimal substructure); the second is never named. The exchange argument is spelled out for intervals only. For Jump Game the invariant in the status line is correct ("every index up to reach can be stood on") but is not an exchange argument. For Gas Station the necessary direction (total < 0 means no start) and the skip rule (message "No start between start and i works") are stated, but the sufficient direction (total >= 0 means the last restart point works, "the surplus covers the stretch before it that failed") is only asserted. `when` lists "the most, the fewest, or is it possible" as signals, which equally describe DP problems; `limits` and pitfall 4 partly cover this.
- Evidence: Wikipedia Greedy algorithm: "One technique used to prove the optimality of greedy algorithms is an exchange argument. The exchange argument demonstrates that any solution different from the greedy solution is at most as good as the greedy solution." and "a greedy algorithm is a special case of a dynamic programming algorithm" (if the problem depends on one subproblem). USACO: "If we have two events E1 and E2, with E2 ending later than E1, then it is always optimal to select E1 ... the set of events that can go after E2 is a subset of the events that can go after E1." I checked the missing gas step by hand: within a failed segment every partial sum is at least the sum at the previous segment end, and segment-end sums decrease, so the minimum prefix before `start` equals the total prefix; hence `tank_end + prefix >= total >= 0`.
- Proposed fix: add to `why`: "Two things must hold: the greedy choice is safe (exchange argument), and what remains is the same problem, smaller. For gas, if total >= 0 the stretch before `start` loses at most what the failed runs lost, and every failed run ended below zero, so the surplus after `start` covers it." Change `when` to say these words are also DP signals, and that greedy is the right choice only when a safe choice can be argued.
- Status: open

### F4 (primary C1; Minor) Intervals invariant says `end` is the earliest finish of "any valid pick"
- Where: `model.ts` intervals `status.invariant` (shown under Details).
- Lesson says: "invariant: kept intervals never overlap, and end is the earliest finish achievable by any valid pick so far"
- Problem: false as written. A pick of fewer intervals can finish earlier: in the preset "Overlapping mix" the final `end = 8`, yet picking only B gives end 3. The true statement compares picks of the same size (greedy has kept the maximum number so far, and among picks of that size ends earliest).
- Evidence: trace `Overlapping mix` step 17 `end = 8`; interval B `[2,3]` is a valid pick ending at 3.
- Proposed fix: "invariant: kept intervals never overlap; no valid pick of the same size finishes earlier than end."
- Status: open

### F5 (primary C3, also C1; Minor) Gas Station failure message talks about starts "between 0 and 0"
- Where: `model.ts` `gasModel`, line 6 message.
- Lesson says (presets "Start at 3", "Two restarts", "Not enough gas"): "tank is below 0: the car cannot leave station 0. No start between 0 and 0 works either, since each of them reaches 0 with less fuel than the run from 0."
- Problem: when the run fails at its own first station (`i == start`, the case for every first failure in all four presets) there is no start "between"; the sentence is vacuous. "cannot leave station i" is also loose: `tank` is the fuel left after paying the leg from `i` to `i+1`, so the car cannot reach station `i+1`. Step 5's "leg from 3 to station 5" names station 5 on a 5-station circuit (it is station 0 again).
- Evidence: `dump.txt` gas presets, steps `L6`/`L5`.
- Proposed fix: use "the car cannot reach station ${(i+1) % n}" and, only when `i > start`, add "No start between ${start+1} and ${i} works either"; when `i == start` say "this station alone cannot cover its leg".
- Status: open

### F6 (primary C3; Minor) Preset "Two restarts" has two valid answers, unlike LC 134
- Where: `model.ts` `GAS[3]`.
- Lesson says: preset `gas = [2, 3, 1, 5, 1]  cost = [3, 4, 1, 2, 2]` shown under the tab "Gas Station, LC 134", result "start 2 works".
- Problem: starts 2 and 3 both complete the lap, so the input violates LC 134's guarantee that the answer is unique (Unverified: statement not fetched). The panel returns 2 correctly for the posed question, but a learner comparing with LC 134 expectations sees an input the problem would not give.
- Evidence: `chk.py` `dp_gas([2,3,1,5,1],[3,4,1,2,2])` returns `[2, 3]`.
- Proposed fix: keep `cost = [3, 4, 1, 2, 2]` and use `gas = [0, 0, 2, 4, 6]` (found by search: exactly one valid start, 2, and exactly two restarts, at stations 0 and 1); verify with `bruteGas`.
- Status: open

### F7 (primary C5, also C1; Minor) Tab "LC 435" returns `keep`, not LC 435's answer
- Where: `index.ts` label `Activity selection, LC 435`; `model.ts` code line 7.
- Lesson says: `return keep          # LC 435 answer: len(intervals) - keep`
- Problem: the tab is labelled LC 435 but the function is activity selection; LC 435 asks for the number to remove. The comment states the conversion and the trace's last message and `REMOVED` counter show it, so this is output shape only. The LC 435 row sits fourth in the table while the first tab is its problem.
- Evidence: panel dump line 7; final step message "Keep 3 of 6, so remove 3."
- Proposed fix: either relabel "Activity selection (basis of LC 435)" or end the panel with `return len(intervals) - keep`.
- Status: open

### F8 (primary C1; Minor) Analogy says the shortest-first rule "can go wrong" but never shows it
- Where: `explain.ts` `analogy.body[0]`.
- Lesson says: "The tempting rule is to take the shortest ones, or the earliest starting ones, but both can go wrong."
- Problem: true, but only earliest-start gets a counterexample (limits and pitfall 1). A learner has nothing to check the shortest-first claim against.
- Evidence: `chk.py` over 20000 random inputs: earliest-start differs from the optimum in 2487, shortest-first in 9424, earliest-end in 0. Example for shortest: `[[1,4],[3,5],[4,8]]`: shortest-first takes `[3,5]` and keeps 1; optimum `[1,4],[4,8]` keeps 2. Also the by-hand example fails with earliest-start (keeps 2, not 3). USACO covers earliest start only ("Bad Greedy - Earliest Starting Next Event").
- Proposed fix: add to `limits`: "Shortest first fails too: for `[1,4]`, `[3,5]`, `[4,8]` it takes `[3,5]` and keeps 1, while `[1,4]` and `[4,8]` keep 2."
- Status: open

### F9 (primary C4; Minor) LeetCode list has no Easy row, is out of tab order, and two notes omit a detail
- Where: `curriculum.ts` greedy `problems`.
- Problem: all 10 rows are Medium (no Easy or Hard); the order starts with 55/45/134 while the first tab is LC 435, which sits fourth. Row 621 "(formula)" omits the `max(len(tasks), ...)` term that makes the formula correct; it is also listed in heap with a different technique (justified, different solution). Row 134 "If total gas >= total cost, restart after any index where the running tank goes negative" is garbled (`total >= 0` is the answer test, the restart rule is separate).
- Evidence: `lc-snapshot.json` has no Easy problem tagged Greedy among the curriculum's rows (the snapshot only holds curriculum problems); LC 122 is in another topic (curriculum line 1903).
- Proposed fix: reorder to 435, 452, 55, 45, 134, 763, 846, 621, 1029, 678; reword the 134 note to two clauses ("restart at i+1 whenever the running tank goes below 0; the answer exists only if total gas >= total cost"); optionally add an Easy greedy row.
- Status: open

### F10 (primary C1; Minor) Complexity chip describes only the sorting tabs
- Where: `curriculum.ts` `complexity` (displayed chip).
- Lesson says: "usually O(n log n) for the sort."
- Problem: true for Activity selection; Jump Game and Gas Station are O(n) time and O(1) extra space (stats count one pass), as `extra` explains. The chip is hedged ("usually") and `extra` is correct, so only a Minor. Space is never stated.
- Evidence: panels have no sort in jump and gas; `extra.body`: "Jump Game and Gas Station skip sorting and are a single pass".
- Proposed fix: chip "O(n log n) with a sort (activity selection); O(n) single pass (jump, gas)."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "Sort all intervals by their end time" is the right key; start key breaks: "[1,10] ... would block [2,3] and [4,5]" | `chk.py`: start key gives 1 vs end key 2 on `[[1,10],[2,3],[4,5]]`; USACO "Bad Greedy - Earliest Starting Next Event", "Correct Greedy - Earliest Ending Next Event"; random: end key 0 mistakes in 20000 | OK |
| "If `s >= end` ... keep" and "Touching at a single point is not an overlap here" | Wikipedia Activity selection: "non-conflicting if s_i >= f_j or s_j >= f_i"; preset "Touching ends" with `>` keeps 2, with `>=` keeps 3 (matches the pitfall) | OK |
| Why earliest end is safe (`why`) | USACO: "the set of events that can go after E2 is a subset of the events that can go after E1" | OK |
| Coin change 1,3,4 amount 6: "taking 4 first gives 3 coins while 3 and 3 needs only 2"; "picks 4+1+1" | `chk.py`: greedy 3, DP 2; USACO "Coin Change ... doesn't work in the general case" | OK (shown only as text, no tab) |
| Sorting "about n log n steps (for 1,000 intervals, roughly 10,000 steps)" | 1000 x log2(1000) = 9966; Wikipedia Activity selection: sort "can be done in O(n log n) time" | OK |
| "2 to the power n, for 30 items over a billion" | 2^30 = 1,073,741,824 | OK |
| By-hand table (`[2,3]` keep, `[1,4]` skip, `[3,6]` keep, `[5,7]` skip, `[6,8]` keep; keep 3, end 8) | `chk.py` panel on the five intervals returns 3; model with sixth interval `[7,9]` skipped; recomputed row by row | OK |
| Jump Game: "test `i > reach` before folding in `i + nums[i]`" | 1500 random arrays: panel = model = forward-propagation oracle (0 disagreements) | OK |
| Gas Station panel = LC 134 shape (start or -1) | 1500 random inputs: panel start is always a valid start by the exhaustive oracle, -1 iff none | OK |
| All presets (12) verify against brute force | `chk.py` preset loop and the model's own `verify.ok` (0 bad over 1500 random x3) | OK |
| Step-to-line mapping (all three panels) | model `step.line` 1..7 / 1..6 / 1..9 against panel line indices | OK (else branch of how-step 5 has no panel line, implicit) |
| `watch.notice` colours: kept bars dark, removed dimmed and struck through, orange current | `Timeline.css` lines 14-16 (`--chosen` ink, `--removed` line-through, `--conflict` orange), `ArrayStrip.css` `--hot` orange | OK |
| Greedy "never reconsiders" | Wikipedia Greedy algorithm: "makes the choice that is locally optimal, and subsequently does not reconsider past choices" | OK |

## Features checked
- Variants: three tabs (Activity selection LC 435, Jump Game LC 55, Gas Station LC 134), each with 4 presets, prediction options (keep/skip, within reach/stranded, keep going/restart), `verify` against brute force. All exist.
- No custom input is promised and none exists (`build: (p) => ...`). "The 'Touching ends' input shows the difference" refers to the preset of that name, which exists.
- Legend kinds map to swatch rules in `styles.css` 307-312; intervals legend "Current" is a solid orange square while the bar is pale orange with a double border (colour matches, shape differs; Info).
- Jump trace shows `reach = 8` on a 5-cell array (clamped in the picture); stat is consistent with the panel (Info).
- Sort ties: model sorts by (end, start, id), the panel by end only. Equal counts for every input with `start < end`; with a zero-length interval `[3,3]` the order would change the answer (`[[1,3],[3,3]]` gives 2, `[[3,3],[1,3]]` gives 1). LC 435 allows no zero-length intervals (Unverified, recalled), so Info.
- Coin change: counterexample is text only (no tab); the lesson does not say greedy works for some coin systems, which is not a false claim.

## Data hygiene (fields the learner does not see)
- `template` uses `-inf` without import (same as F2); `core` names ratio and deadline keys that no tab or row teaches (Minor, undisplayed); `when` "scheduling, covering" fine.
- `visualization`: "chosen ones highlighted, conflicting ones struck through" matches the picture, except removed bars are dimmed and struck, not "conflicting" (wording only).

## C3 by-hand table recomputation
Ran `chk.py` (panel with `inf` supplied) on `[[1,4],[2,3],[3,6],[5,7],[6,8]]`: 3. Per-row replay (sorted by end `[2,3] [1,4] [3,6] [5,7] [6,8]`): `2 >= -inf` keep, end 3; `1 < 3` skip; `3 >= 3` keep, end 6; `5 < 6` skip; `6 >= 6` keep, end 8; keep = 3, remove 2 of 5. Lesson table matches every row. The by-hand input is the first five intervals of preset "Overlapping mix" (the preset adds `[7,9]`, skipped, keep still 3); the model dump gives the same decisions for A-E. The technique is needed (earliest start gives 2, shortest gives 2 on this input).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 55 | Jump Game | good | Tags Array, DP, Greedy; reach scan is the standard O(n) solution and the tab panel. |
| 45 | Jump Game II | good | Greedy window by levels, O(n); note accurate; no tab (variant only as a row). |
| 134 | Gas Station | good | Tab panel is the standard solution; note garbled (F9). |
| 435 | Non-overlapping Intervals | good | Tab is its base problem; panel returns `keep` not `n - keep` (F7). Tags also DP (O(n^2) alternative). |
| 452 | Min Arrows to Burst Balloons | weak | Right technique, but opposite tie rule not stated (F1, Major). |
| 763 | Partition Labels | good | Last occurrence plus running max, a one-pass greedy; note true. |
| 621 | Task Scheduler | good | Greedy by max frequency; formula omits `max(len, ...)` (F9); also in heap with a different method (justified). |
| 846 | Hand of Straights | good | Smallest-remaining-first is the standard greedy; needs a counter or sorted keys. |
| 678 | Valid Parenthesis String | good | `[lo, hi]` range is the standard greedy; tags also DP, Stack. |
| 1029 | Two City Scheduling | good | Sort by `costA - costB` is the classic exchange argument; tags include Hungarian algorithm. |
No Easy row; all Medium; no premium rows; no duplicates apart from 621 (heap). Every `LC <n>` in the lesson text (435, 55, 134 in tab labels, 435 in pitfall 2) points to the right problem.

## C5 consistency notes
| Analogy element | Concept element |
|---|---|
| meeting room | the single resource all kept intervals share |
| meeting request / slot | interval `[s, e]` |
| clock time when the last accepted meeting ends | `end` |
| accepting a meeting | `keep += 1; end = e` |
| shortest / earliest-start rules | wrong sort keys (earliest start is demonstrated, shortest is not: F8) |
| `reach`, `tank` (stated) | running summaries for Jump Game and Gas Station |
Nothing in the analogy maps to the coin change counterexample.

Step to code (intervals): how-step 1 sort -> line 1; 2 `end = -inf` -> line 2; 3 take next -> line 3; 4 `s >= end` keep -> lines 4-6; 5 skip -> no line (implicit else); 6 return -> line 7. Matches `step.line` 1..7. A newcomer can predict the first two example rows (`[2,3]` kept, `[1,4]` skipped) from idea, analogy and how.
Contradictions: idea says "never reconsiders" while Gas Station abandons candidate starts (a restart rule, not a reconsidered choice; fine). `limits` says the criterion is "never worse than any other pick" while the lesson gives that proof for intervals only (F3). Pitfall 2 (`>=`) and the 452 row (needs `>`) are not reconciled (F1).

## Unverified claims
- LeetCode statements (LC 435 `start < end` constraint, LC 134 unique-answer guarantee, LC 452 closed-interval touching rule): not fetched; GraphQL was not used. The 452 behaviour is the commonly stated one and is an assumption here.
- Premium rows: none.

## Resolution
- F1 fixed: LC 452 statement confirmed via GraphQL (x_start <= x <= x_end, touching balloons share an arrow). Row 452 note states `start > arrow position`; row 435 states `start >= last end`; pitfall 2 and the template comment name both tie rules.
- F2 fixed: `preamble: ['from math import inf']`; template uses `float('-inf')`. No line shifts.
- F3 fixed: `why` names the greedy-choice property and optimal substructure, says the exchange argument is shown for intervals, and justifies the Gas Station sufficiency step in one sentence; `limits` and `when` reworded (DP signals).
- F4 fixed: invariant now "no valid pick of the same size finishes earlier than end".
- F5 fixed: failure message says "cannot reach station (i+1) % n"; the "between" clause only appears when i > start (range start+1..i), otherwise "Station i alone cannot cover its leg"; step 5 message uses modular station.
- F6 fixed: preset is `gas = [0,0,2,4,6]`, `cost = [3,4,1,2,2]`; brute force confirms the unique start 2; model verify passes.
- F7 fixed: tab relabelled "Activity selection (basis of LC 435)".
- F8 fixed: analogy now gives the `[1,4],[3,5],[4,8]` counterexample.
- F9 fixed: rows reordered (Easy 455, 860 added, verified by GraphQL; then 435, 452, 55, 45, 134, ...), 621 and 134 notes rewritten.
- F10 fixed: complexity chip gives per-tab costs. The coin-change tab is recorded in `fixes/greedy.todo.md`.
