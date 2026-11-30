# dp-state-machine: DP — State Machine (Stocks etc.)

Reviewed: 2026-11-29 · Commit: 132e1a8 · Sources used (cited): Wikipedia Dynamic programming https://en.wikipedia.org/wiki/Dynamic_programming ("two key attributes that a problem must have in order for dynamic programming to be applicable: optimal substructure and overlapping subproblems"); Wikipedia Finite-state machine https://en.wikipedia.org/wiki/Finite-state_machine ("An FSM is defined by a list of its states, its initial state, and the inputs that trigger each transition."); code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/sm/chk.py`, `lc801.py`, model dump `.../sm/dump.txt`); `docs/content-review/lc-snapshot.json` tags. The Bullinaria PDF has no DP content. There is no canonical textbook page for the stock problems, so every recurrence claim below is verified by running code against a brute force over all schedules, not against a text source. · Fetched, not cited: USACO Guide https://usaco.guide/gold/intro-dp (200; the Frog 1 example talks about "optimal states", nothing on stock or state-machine DP). Not read: LeetCode statements and constraints (so the 188 limits and the k >= n/2 shortcut are Unverified).

## Scope contract
Concepts the title, subtitle, `when`, `core`, `complexity` name: DP with a few modes (holding / not holding / cooldown), a state diagram, one variable per state updated simultaneously, "with a cooldown", "at most k transactions", "with a fee", O(n) time and O(1) space (O(k) for k transactions).
Taught: cooldown (LC 309: states hold / sold / rest, recurrences, `-inf` start, simultaneous update, answer `max(sold, rest)`, by-hand table), at most 2 transactions (LC 123: buy1 / sell1 / buy2 / sell2, in-place ordered update, answer `sell2`), a list of arrows under the table per tab (the "diagram").
Missing or only touched: transaction fee (LC 714; only a row note), at most k transactions (LC 188; only a row note and the chip), unlimited (122) and exactly one (121) transactions (rows only), where the fee is charged, the `k >= n/2` shortcut, an actual drawn state diagram (it is a list of arrows), per-tab how-steps for the 2-transaction tab.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 4 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | fail | 0 | 1 | 1 |

## Findings

### F1 (primary C1, also C5; Major) Pitfall 4 is false: reversing the two-transaction update order is correct and loses nothing
- Where: `copy.tsx` `pitfalls[3]`; related `explain.ts` `extra.body`.
- Lesson says: "The two-transaction version updates in place and in order (buy1, sell1, buy2, sell2). Reversing that order would use yesterday's values and lose the same-day buy-and-sell case."
- Problem: the same-day buy-and-sell earns 0 (the lesson's own sell1 message says so: "buying and selling on one day just earns 0"), so nothing is lost. The reversed order (sell2, buy2, sell1, buy1, reading yesterday's values) is the common textbook form and gives the identical answer. The pitfall presents a harmless choice as a trap, and next to pitfall 1 (where in-place IS wrong) it teaches "in place is dangerous for cooldown but required for 2 transactions", with no reason. A learner will believe the reversed order is a bug.
- Evidence: `chk.py` function `two_rev` (sell2, buy2, sell1, buy1 order) versus an independent oracle (all choices of <= 2 disjoint buy/sell index pairs, itself equal to a recursive brute force) on 3000 random arrays (length 0-9, values 0-9): 0 mismatches. The shown panel `two` also 0 mismatches.
- Proposed fix: replace with: "In the two-transaction version the order buy1, sell1, buy2, sell2 lets a state read the value just updated; that is safe because buying and selling on the same day earns 0. Updating in the reverse order from yesterday's values gives the same answer. For the cooldown version the same-day read is NOT safe (see pitfall 1)."
- Status: open

### F2 (primary C5, also C1; Major) The how-steps, idea, analogy, example and pitfalls 1 to 3 describe only the cooldown tab; the second tab has no how-steps, no state definitions and no initialisation rationale
- Where: `explain.ts` `idea.intro` ("The tab you will see adds a cooldown"), `analogy.body`, `how.steps[0..4]`, `example`; `copy.tsx` `pitfalls[1..2]`; `index.ts` two tabs.
- Lesson says: how-step 2 "Set the starting values before day 1: `hold = -inf` ... `sold = 0` and `rest = 0`." how-step 5 "return ... `max(sold, rest)`". `extra.body`: "A state is now 'how far through my plan am I'."
- Problem: judged per tab, tab 2 (LC 123) has different states (`buy1, sell1, buy2, sell2`), an in-place update (how-step 4 "Replace the old values ... all at once" does not apply: panel has no `new_` variables), a different answer cell (`sell2`, not `max(sold, rest)`), and a different init (`buy1 = buy2 = -inf`, `sell1 = sell2 = 0`). None of this is in a how-step; `extra` gives one paragraph with no state definitions ("how far through my plan" is not a definition of `sell1`, which is the best cash after finishing at most one sale), no reason for `sell1 = sell2 = 0` (that is what makes it "at most 2"), and no reason `buy2` must start at `-inf`. The init that matters is the one the lesson only argues for `hold`: starting the buy states at 0 is wrong on tab 2 too.
- Evidence: `chk.py` `two_zero` (buy1 = buy2 = 0 init, rest identical): wrong on 2385 of 3000 random arrays, e.g. `[9, 1]` returns 9, true answer 0 (price only falls). `cool_zero` (hold = 0): wrong on 2356 of 3000, same example `[9, 1]`. Panel as shown with `-inf` start: 0 mismatches for both (see C3).
- Proposed fix: add a second how-list (or a tab-aware `how`) for tab 2: "States: `buy1` best cash while holding the first share; `sell1` best cash after at most one sale; `buy2`, `sell2` likewise. Start: buy states `-inf` (cannot own a share yet), sell states 0 (no trade is allowed). Each day update buy1, sell1, buy2, sell2 in that order, each reading the previous line; answer `sell2` (it is >= sell1 because `buy2 >= sell1 - p`)." Extend pitfall 2 to "the buy states".
- Status: open

### F3 (primary C1; Minor) Message "A sale yesterday becomes free to buy again only today" is off by one day
- Where: `model.ts` cooldown `updates[2].msg` (the `rest` step message, shown every day).
- Lesson says: "rest = max(rest 0, yesterday's sold 1) = 1. A sale yesterday becomes free to buy again only today, one day later." and the state definition "rest: no share and free to buy" (`invariant`, how-step 1).
- Problem: `rest` on the cooldown day already contains yesterday's sale, but you cannot buy on that day; you buy the day after (`hold_today = rest_yesterday - p`). By the by-hand table: sale on day 2, `rest` on day 3 = 1, but day 3 `hold` stays -1; the buy happens on day 4 (hold becomes 1). So "free to buy again today" contradicts the table and the outro ("do nothing on day 3 (the cooldown)").
- Evidence: model dump preset 0, step 14: that message on day 3; table rows day 3 hold -1, day 4 hold 1 (`dump.txt`).
- Proposed fix: message: "A sale yesterday is today's cooldown day; from tomorrow you may buy again." Definition: "`rest`: holds no share and did not sell today, so tomorrow you may buy."
- Status: open

### F4 (primary C1, also C5; Minor) The in-place failure is real but its explanation names the wrong mechanism
- Where: `model.ts` cooldown `commit.msg`; `copy.tsx` `pitfalls[0]`.
- Lesson says: "Updating one at a time would let today's sale feed today's buy and skip the cooldown." and "Reading today's `sold` inside `rest` or `hold` lets you buy the day you sold."
- Problem: in the panel's own order (hold, sold, rest) the buy is computed before the sale, so today's sale cannot feed today's buy. What goes wrong when assigned one at a time is that `sold = hold + p` reads today's new `hold` (a free same-day buy and sell) and `rest` reads today's new `sold`, so tomorrow's buy happens the day after the sale with no cooldown. `hold` never reads `sold`.
- Evidence: `chk.py` `cool_inplace` (`hold = max(hold, rest-p); sold = hold + p; rest = max(rest, sold)`): `[1, 2, 3, 0, 2]` gives 4 (true 3), `[6, 1, 3, 2, 4, 7]` gives 7 (true 6); 816 of 3000 random arrays wrong. Both wrong values equal the no-cooldown answer. Variant order sold, rest, hold also 816 wrong.
- Proposed fix: "Assigning one at a time lets `sold` read today's new `hold` and `rest` read today's new `sold`: the cooldown disappears (on `[1, 2, 3, 0, 2]` you would get 4 instead of 3)."
- Status: open

### F5 (primary C1, also C2; Minor) Complexity chip gives O(n) time next to "O(k) for k transactions"; k is never taught and its time is O(nk)
- Where: `curriculum.ts` dp-state-machine `complexity` (displayed chip): "O(n) time, O(1) space (O(k) for k transactions)."
- Problem: O(n) / O(1) is right for both tabs (cooldown 3 values and 15 cells for 5 days; two transactions 4 values, 32 cells for 8 days). With k transactions it is O(nk) time and O(k) space (the parenthesis reads as only the space). No tab, how-step or text explains k states pairs, and the `k >= n/2` reduction (then it is unlimited transactions, LC 122) is not mentioned. Verified: my O(nk) implementation `two_k(prices, k)` equals the all-schedules oracle for k = 1, 2, 3 (0 mismatches, 3000 arrays), equals the shown 2-transaction panel at k = 2, and for k = 6, 50 on 12 prices equals the unlimited answer 43.
- Proposed fix: "O(n) time and O(1) space for a fixed number of states; with at most k transactions it is O(nk) time and O(k) space (and when k >= n/2 it is just the unlimited case)."
- Status: open

### F6 (primary C1; Minor) Both code panels use `inf` without an import
- Where: `model.ts` `cooldown.code[1]` and `twoTransactions.code[1..2]` (flagged in `tier0-code-panels.md`).
- Problem: run exactly as shown in a fresh interpreter: `NameError: name 'inf' is not defined` for both. How-step 2 explains "minus infinity" but never says how to write it in Python. Not a Major: the hint chips show `-inf` values and the text names `-inf`.
- Evidence: `chk.py` first block: `cool as shown -> NameError name 'inf' is not defined`, same for `two`. With `from math import inf` both run and pass all checks.
- Proposed fix: add `from math import inf` as the first panel line (shifts `step.line` indexes by 1) or use `float('-inf')`.
- Status: open

### F7 (primary C2, also C5; Minor) The arrows list is incomplete for tab 2 and is the only "diagram"
- Where: `model.ts` `twoTransactions.transitions`; `Visual.tsx` `Transitions`.
- Lesson says: title "State Machine"; curriculum `visualization` "a finite state diagram"; `watch.notice` "The list of arrows under the table lights up the move being used".
- Problem: cooldown tab: the five arrows (hold keeps, rest buys, hold sells, rest idles, sold cools down to rest) match the three recurrences exactly, and there is correctly no arrow from sold to hold (the cooldown). Tab 2: four arrows only; the recurrences also use start-to-buy1 (`-p`), and the self-loops of sell1, buy2 and sell2 (`max(sell1, ...)`, etc.). So three of four updates have a `max(old, ...)` input with no arrow, and the first update lights the "keep first share" arrow while the buy edge does not exist. It is also a list of chips and text, not a drawn diagram, and the lesson never explains how to read it (the word "transition" is never defined).
- Evidence: `model.ts` arrays versus recurrences `buy1 = max(buy1, -p)`, `sell1 = max(sell1, buy1 + p)`, `buy2 = max(buy2, sell1 - p)`, `sell2 = max(sell2, buy2 + p)`. Wikipedia FSM: "An FSM is defined by a list of its states, its initial state, and the inputs that trigger each transition" (the list form is acceptable; completeness is the issue).
- Proposed fix: add `{from:1,to:1,'keep sell1'}`, `{from:2,to:2,'keep second share'}`, `{from:3,to:3,'keep sell2'}` and a start entry "no share: buy first, -p"; one sentence in `idea` or `watch` that each arrow is one way a day can continue.
- Status: open

### F8 (primary C2; Minor) Fee, at most k, unlimited and one transaction are named but not demonstrated
- Where: `explain.ts` `when.body` ("with a cooldown", "at most k transactions" or "with a fee"), `index.ts` (2 variants).
- Problem: the lesson covers two of the six stock problems; 4 of the 7 LeetCode rows (121, 122, 188, 714) have no tab, and the title says "Stocks etc.". The questions the brief asked are therefore never answered on the page: where the fee is charged (buy or sell) and that both give the same result; unlimited as the base machine (hold / free) before adding cooldown; k as an array of states. The cooldown tab skips the simplest machine (two states), so the cooldown edge is introduced together with the whole idea.
- Evidence: I verified the missing statements: fee at sell `hold, cash = max(hold, cash - p), max(cash, hold + p - fee)` and fee at buy (`cash - p - fee`) both equal the brute force with fee 0-4 on 3000 random arrays (0 mismatches each); unlimited `sum(max(0, b - a))` equals brute force (0 mismatches).
- Proposed fix: add a third tab "With a fee, LC 714" (two states, fee on sell, one sentence that charging it on the buy gives the same answer) or at least a sentence in `extra`; add k as a fourth tab or scope it out explicitly.
- Status: open

### F9 (primary C3; Minor) Legend swatch "Computed from" is white, the cells are light blue
- Where: `model.ts` legend `{ label: 'Computed from', kind: 'range' }`; `watch.notice` ("the light blue cells are the values it is built from").
- Problem: `LEGEND_CLASS.range` is `''` (`TraceLesson.tsx:15-16`), so the swatch uses the plain `.legend i` rule (surface background), while the table cells use `.dp-table__cell--from { background: var(--blue-soft) }` (`DpTable.css:15`). The "Computing now" (orange) and "Answer" (blue) swatches match. `watch.notice` itself is accurate (orange current, light-blue from, blue answer).
- Evidence: `styles.css:306-311` (`.legend i.soft` is the blue-soft swatch, not used for `range`); `DpTable.css:14-16`.
- Proposed fix: use legend kind `seen`/a kind mapped to `.soft`, or add a `.legend i` class for `range` that uses `--blue-soft`.
- Status: open

### F10 (primary C4; Minor) Four of seven rows have no matching tab; row notes are thin
- Where: `curriculum.ts` rows 121, 122, 714, 188.
- Problem: fit of every row is acceptable (table below), but the page demonstrates only 309 and 123. 121's note ("track the min price so far") describes the greedy, not a state machine (it is `buy1`/`sell1` with one transaction). 188's note ("Arrays of size k for buy and sell") is true but omits O(nk) time and the k >= n/2 reduction to unlimited. 801 is not a stock problem; its two-state DP (kept / swapped) is a genuine state machine and the note is right.
- Evidence: 801 two-state DP versus brute force over all swap masks: 536 feasible random cases, 0 mismatches (`lc801.py`). Tags from `lc-snapshot.json`: 121 Array, DP; 122 Array, DP, Greedy; 123/188/309 Array, DP; 714 Array, DP, Greedy; 801 Array, DP. No premium rows. None of the 7 appears in another topic (grep of `"no"` in `curriculum.ts`).
- Proposed fix: 121 note: "Zero or one transaction is the two-state machine (best cash while holding, best cash after selling); equivalently track the min price." 188 note: "Pairs of states for each of k transactions, O(nk); if k >= n/2 it is the unlimited case (LC 122)."
- Status: open

### F11 (primary C5; Minor, Data hygiene) Dormant predict mode would mark every answer wrong
- Where: `model.ts` cooldown `options` and `updates[0].prompt`; `config.ts` `predict: false`.
- Problem: the prompt asks "what is the best profit ... holding a share?" with `answer: String(row[col])` (a number such as "-1"), while `options` are `hold` / `buy` ("Keep the old hold", "Buy today from rest"). `useTracePlayer` compares `a === st.answer`, so no option can ever match. Invisible today (flag false); would break if predict mode is enabled.
- Evidence: `useTracePlayer.ts:49`, `config.ts:4`.
- Proposed fix: set `answer` to `'hold'` or `'buy'` depending on which branch wins, and reword the prompt: "Which is better: keep holding, or buy today from rest?".
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| By-hand table, all six rows ("Day 1, price 1 ... Answer ... **3**") | `chk.py` loop `hold,sold,rest = max(hold,rest-p), hold+p, max(rest,sold)`; model last table in `dump.txt` | identical: `(-1,-inf,0) (-1,1,0) (-1,2,1) (1,-1,2) (1,3,2)`, answer 3 |
| "buy on day 1 at 1, sell on day 2 at 2 ..., buy on day 4 at 0, sell on day 5 at 2" = 3 | arithmetic and `sched_cd` | 1 + 2 = 3, gap day 3 present |
| Cooldown panel (as supplied `inf`) equals brute force | `chk.py`: 3000 random arrays (length 0-9, values 0-9), `sched_cd` (disjoint pairs, >= 2 day gap) which itself equals a recursive buy/sell/skip search | 0 mismatches |
| 2-transaction panel equals brute force | same run, oracle `sched(pr, 2)` | 0 mismatches |
| Every preset against brute force | `chk.py` plus model `verify.ok` for all 8 presets in `dump.txt` | all true; cooldown answers 3, 6, 0, 0; two 6, 4, 0, 2 |
| "Cooldown matters" preset really changes the answer | `chk.py` | cooldown 6, unlimited 7 |
| "Small wiggles" / "Two rallies" really need the second transaction | `chk.py` | k=1 gives 1 and 4, k=2 gives 2 and 6; "One long climb" k=1 equals k=2 (4), which is fine as a no-gain case |
| "Start `hold` at `-inf`, not 0 ... would pretend you own a share for free" | `cool_zero` | wrong on 2356/3000; e.g. `[9, 1]` |
| "8 days need only 32 updates" | model stat | `CELLS FILLED 32 of 32` |
| "instead of trying every pair of pairs" | `bruteTwoTransactions` | four nested loops, O(n^4) |
| "Return the states where nothing is held (max(sold, rest))" | by-hand and `chk.py` | correct; a final `hold` is an unsold share (negative cash), and the tables show `max(sold, rest)` is never below it |
| Steps map to code lines (how-step 2 to line 1, 3 to lines 3-5, 4 to line 6, 5 to line 7) | `model.ts` line indexes | in order, cooldown tab |
| Cooldown arrows match recurrences, no sold-to-hold arrow | `model.ts` vs `code` | match |
| Step messages arithmetic (hold = max(keep, buy today), `buy1 + p`, etc.) | read all 8 presets in `dump.txt` | numbers consistent with table |
| `watch.notice` colours | `DpTable.css:14-17`, `dp-state-machine.css:6` | orange current, light blue from, blue answer, orange border on used arrow |
| Fee at buy equals fee at sell | `chk.py` `fee_sell` vs `fee_buy` vs brute | 0 mismatches (not stated on the page, see F8) |
| `why`: each state keeps the best among histories ending in it | Wikipedia Dynamic programming (optimal substructure + overlapping subproblems) | consistent |

## Features checked
- Variants: two tabs, `cooldown` (LC 309) and `two` (LC 123); fee, k, unlimited, one-transaction tabs do not exist.
- Presets: 4 per tab; no custom input (the "PRICES" label heads preset buttons, no text field is implied).
- Toggles/stats: DAY, PRICE TODAY, BEST PROFIT, CELLS FILLED all present; BEST PROFIT starts 0 and never counts a still-held share.
- In-place order bug: shown only as text (commit message, pitfall 1); the page has no tab that demonstrates the wrong answer.
- Predict mode: exists in the model (`options`), disabled by config.
- Variant labels: tab 1 "With cooldown, LC 309" panel returns an int, input a price list, solves 309; tab 2 "At most 2 transactions, LC 123" returns an int, solves 123. Both match LeetCode's output shape (single integer).

## Data hygiene (fields the learner does not see)
- `template` (cooldown, one-line tuple assignment) is correct and equals the panel; the `-inf` has the same missing import. `core` ("one variable per state, all updated simultaneously") is false for tab 2 (in place, sequential). `visualization` "a finite state diagram" is a list of arrows (F7). `when` is displayed (explainer overrides).

## C3 by-hand table recomputation
Ran `/tmp/claude-1000/.../scratchpad/sm/chk.py`: loop over `[1, 2, 3, 0, 2]`:
```
1 1 -1 -inf 0
2 2 -1 1 0
3 3 -1 2 1
4 0 1 -1 2
5 2 1 3 2   -> answer max(3, 2) = 3
```
Lesson table: `-1 | -inf | 0`, `-1 | 1 | 0`, `-1 | 2 | 1`, `1 | -1 | 2`, `1 | 3 | 2`, answer `**3** | 2`. All rows identical; same input as preset "Dip then rise", model table identical. Panels run as shown (no imports): `NameError: name 'inf' is not defined` (both). With only `from math import inf` supplied: `max_profit([1,2,3,0,2]) = 3` and the 2-transaction panel gives the LC 123 examples 6, 4, 0. Random check: 0 mismatches each (see Verified OK).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 121 | Best Time to Buy and Sell Stock | good | Easy warm-up; note describes the greedy min-so-far, not the states (F10). No tab. |
| 122 | Best Time to Buy and Sell Stock II | good | Note true (sum of positive deltas or hold/free states, both verified equal to brute force). No tab. |
| 309 | ... with Cooldown | good | Tab 1 solves exactly this (int output). Note "Three states: hold, sold, rest" true. |
| 714 | ... with Transaction Fee | good | "Deduct the fee on sell" true; fee at buy gives same answer (verified). No tab. |
| 123 | Best Time to Buy and Sell Stock III | good | Tab 2 solves this. Note true. |
| 188 | Best Time to Buy and Sell Stock IV | good | Note true but thin (no O(nk), no k >= n/2; constraints Unverified). No tab. |
| 801 | Minimum Swaps To Make Sequences Increasing | good | Not a stock problem, but a genuine two-state DP (keep / swap, verified vs brute force). Order easy-to-hard ok (E, M, M, M, H, H, H). No premium rows, no duplicates in other topics. |

## C5 consistency notes
- Analogy mapping (cooldown tab only): board = state graph; squares HOLDING, JUST SOLD, FREE = `hold`, `sold`, `rest`; arrows = legal moves (the arrows list under the table); token = a history; "money in your pocket" = value per state; "forgetting the poorer players" = taking max. Everything maps. Nothing maps to tab 2 (`buy1`, `sell1`, ...), which has four squares in a line and no JUST SOLD; the analogy and idea intro say "The tab you will see" (singular) and `extra` introduces tab 2 only afterwards (F2).
- How-steps versus code (cooldown panel): step 2 line 1, step 3 lines 3-5, step 4 line 6, step 5 line 7; step 1 (naming states) has no code line (fine). Newcomer prediction of the first two rows from idea, analogy and how: yes (`-1, -inf, 0`, then `-1, 1, 0`).
- Contradictions: cooldown "compute from yesterday and assign together" versus tab 2 "in place, in order" is never reconciled (F1, F2); `rest` "free to buy" versus the one-day cooldown (F3).
- Idea vs why vs limits vs pitfalls: consistent for the cooldown tab.

## Unverified claims
- LeetCode constraints (188: k and n limits) and whether the `k >= n/2` shortcut is needed for time or memory on LeetCode: GraphQL not queried; the shortcut itself I verified numerically only as "k = 6 and 50 give the unlimited answer".
- "The reversed update order is the common textbook form": no fetched source; verified only by running it (F1).
- No external page states the stock recurrences; correctness rests on the brute-force comparisons above (3000 random arrays per variant).

## Resolution
- F1: fixed. Pitfall 4 now says in-place order is safe for two transactions (same-day buy and sell earns 0) and the reversed order gives the same answer; cooldown same-day read is not safe.
- F2: partly fixed, rest todo. `extra` now defines the four states, the -inf / 0 initialisation (`[9, 1]` returns 9 if buys start at 0), in-place order and answer `sell2`; full how-steps are in the TODO file. Pitfall 2 now covers buy1/buy2.
- F3: fixed. `rest` message and `rest` definition say today is the cooldown day and the buy is tomorrow.
- F4: fixed. Commit message and pitfall 1 name the real mechanism (`sold` reads today's new `hold`, `rest` reads today's new `sold`) with `[1, 2, 3, 0, 2]` giving 4 instead of 3.
- F5: fixed. Complexity chip now O(n)/O(1) for fixed states and O(nk) time, O(k) space for k transactions (curriculum JSON).
- F6: fixed. Both panels have `preamble: ['from math import inf']`; no line indices changed.
- F7: fixed. Tab 2 arrow list has the buy1 start/keep edge and self-loops on sell1, buy2, sell2; watch notice says each arrow is one way a day can continue. Drawn diagram is todo.
- F8: todo. Fee, k, unlimited and single-transaction tabs listed in the TODO file; rows kept with honest notes.
- F9: fixed. Legend swatch uses kind `soft`.
- F10: fixed. Notes for 121 and 188 rewritten, 122/714 notes honest, rows ordered Easy to Hard in teaching order.
- F11: fixed. Predict prompt reworded and answer is `hold` or `buy`, matching the options.
