# game-theory: Game Theory, Minimax & Memoized Search

Reviewed: 2026-11-29 · Commit: 84c23ed · Sources used (cited): cp-algorithms Sprague-Grundy / Nim https://cp-algorithms.com/game_theory/sprague-grundy-nim.html ; Wikipedia Minimax https://en.wikipedia.org/wiki/Minimax ; Wikipedia Nim https://en.wikipedia.org/wiki/Nim ; Wikipedia Sprague-Grundy theorem https://en.wikipedia.org/wiki/Sprague%E2%80%93Grundy_theorem ; Wikipedia Combinatorial game theory https://en.wikipedia.org/wiki/Combinatorial_game_theory ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/gt/chk.py` and the model dump `.../gt/dump.txt`). The Bullinaria PDF has no game-search content. · Fetched, not cited: Wikipedia Zero-sum game https://en.wikipedia.org/wiki/Zero-sum_game (200; nothing needed). Not read: LeetCode statements (constraints quoted from memory are marked Unverified). `tier0-code-panels.md` has no row for game-theory (no lint hits).

## Scope contract
Concepts the title, subtitle, `when`, `core`, `complexity` name: game theory (winning / losing positions), minimax, memoized search, "best score they can force", "optimal play", memo on the state (bitmask, index pair), "math invariant (Nim)", complexity "O(states x moves)".

| Technique | Status |
|---|---|
| Win / lose definition (W iff some move reaches L; L iff every move reaches W, no move = L) | Taught, tab 1 (`idea`, how-steps, example n = 0..5, panel line `any(... not win(n-m))`) |
| Terminal position under normal play | Taught ("whoever cannot take any loses"); misere never mentioned (Info) |
| Assumptions (two players, perfect information, finite, no draws, alternating) | Only "two players alternate, both play their best" (`when`); finite / no draws / perfect information absent (F2) |
| Memoisation of states | Taught, tab 1 (memo dict, hits, `STATES SOLVED`); key discussion wrong (F3) |
| Minimax (max over my moves, min over opponent's replies) | Word appears only in the tab label; never defined; tab 2 teaches the score-difference (negamax) form without that name (F1) |
| Score difference with `max(gain - opponent's best)` | Taught, tab 2 (`extra`, panel, trace). Signs verified |
| Complexity states x moves, why memo turns exponential into it | Chip only; tab 2 gives 2^20 vs about 200; tab 1 gives no no-memo count (F6) |
| Nim / XOR / Sprague-Grundy | Absent (only in undisplayed `core` and the LC 292 row note) (F5) |
| Top-down memo vs bottom-up table | Tab 1 is memoised recursion, tab 2 is a bottom-up table, never contrasted (F10) |
| LC 464 bitmask key, LC 375 min-max cost, LC 1140 (i, M) | Rows only, no tab |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 2 | 1 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 2 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 1 |

## Findings

### F1 (primary C2; Major) "Minimax" is in the title and a tab label but is never defined or connected to the score-difference tab
- Where: `index.ts` variant label `'Memoized minimax, LC 292'`; `explain.ts` (no occurrence); `extra.body`; `copy.tsx` `why`.
- Lesson says: tab 1 is labelled "Memoized minimax"; `extra`: "Taking the larger of the left and right choices (`max`) covers both players."
- Problem: `grep -i minimax` over the lesson finds only that label (and LC 375's row note). Tab 1 is a boolean win / lose search (no scores, no min). Tab 2 is the negamax simplification: one `max` of (gain minus the opponent's best lead). The explainer never says "I maximise, the opponent minimises my result, and `max(a, b) = -min(-a, -b)` lets one `max` do both" and never says the word minimax outside the label. LC 375 (a true min over guesses of the max over adversary outcomes) has no tab, so the "min" half of minimax is shown nowhere.
- Evidence: `rg -i minimax src/lessons/game-theory` gives only `index.ts:11`. Wikipedia Minimax: "Minimax is used in zero-sum games to denote minimizing the opponent's maximum payoff." and "Based on the observation that max(a, b) = -min(-a, -b), minimax may often be simplified into the negamax algorithm."
- Proposed fix: add to `extra` a short paragraph: "This is minimax: you pick the move that maximises your result while the opponent picks the reply that minimises it. Because the game is zero-sum, the opponent's best is your negative, so one `max` over (gain minus the opponent's best lead) does both jobs (the negamax form)." Relabel tab 1 "Memoized win/lose search".
- Status: open

### F2 (primary C1; Major) "Every position is either a win or a loss" is stated without its preconditions
- Where: `explain.ts` `idea.intro`, `when.body`; `copy.tsx` `why`.
- Lesson says: "In a two-player game where both sides play perfectly, every position is either a win or a loss for the player whose turn it is." and "that label depends only on the position, not on how it was reached."
- Problem: this needs a finite game (no infinite lines of play), no draws, perfect information and a history-independent state. Tic-tac-toe under perfect play is a draw, and tab 2's own preset `1 2 2 1 (tie)` ends with lead 0 (a tie). Games with cycles make the memoised recursion loop forever, so a learner who applies it to a game that can repeat positions gets an infinite recursion. The terminal rule is also convention-dependent (normal play "cannot move loses"; under misere take 1-3 the losing set is n = 1, 5, 9, ... not 0, 4, 8, ...).
- Evidence: Wikipedia Sprague-Grundy theorem: "a two-player sequential game of perfect information satisfying the ending condition (all games come to an end: there are no infinite lines of play) and the normal play condition (a player who cannot move loses)". Wikipedia Combinatorial game theory: "tic-tac-toe is solved in that optimal play by both participants always results in a draw." Run: misere take 1-3 losing set `[1, 5, 9, 13, 17]` (`chk.py`); normal play `[0, 4, 8, ...]`.
- Proposed fix: `idea.intro`: "In a game that is finite (every play ends), has no draws, and where both players see everything and play perfectly, every position is a win or a loss for the player to move." Add to `limits`: "Games where positions can repeat need extra care, and a game with ties (tab 2) is scored by a lead instead of W/L. This lesson uses the rule that the player who cannot move loses."
- Status: open

### F3 (primary C1, also C5; Major) The pitfall and `limits` say the memo key needs "whose turn it is", which neither tab's key has
- Where: `explain.ts` `limits.body`; `copy.tsx` `pitfalls[1]`.
- Lesson says: "The memo key must hold everything that matters about the position, such as the piles left and whose turn it is." and "If the state is a bitmask or an interval plus who moves, leaving part of it out merges positions that are not equal."
- Problem: both panels key on the position alone (`memo[n]`, `dp[l][r]`) and are correct (see C3: 0 mismatches), because the value is defined from the viewpoint of the player to move (W/L, or lead). The turn is needed only when the stored value is absolute (player 1's score, "does player 1 win") and the same position can occur with either player to move. Telling the learner the turn belongs in the key contradicts the code on screen and is misleading for LC 464 (key = used mask; the mover and running total follow from the mask) and LC 1140 (key = (i, M)).
- Evidence: panel `memo[n] = any(...)`, `dp[l][r] = max(take_l, take_r)`; LC 464 reference solution keyed on the mask alone matches brute force on all M in 1..8, T in 0..39 (`464 mism []`).
- Proposed fix: `limits`: "The memo key must hold everything the answer depends on, such as which piles are left. If the value is stored from the point of view of the player to move (as here), the turn is not part of the key; if you store an absolute result such as player 1's score, it is." Pitfall 2: "Memoize on everything the answer depends on (a bitmask of used numbers, an interval). Leaving part out merges positions that are not equal."
- Status: open

### F4 (primary C3, also C4; Major) Tab label "LC 292" and preset "(LC 292 loss)" promise a solution the panel cannot give
- Where: `index.ts` nim variant `label`; `model.ts` `NIM_GAMES[1].label`; `NIM_CUSTOM = {min: 0, max: 7}`; `curriculum.ts` LC 292 `how`.
- Lesson says: "Memoized minimax, LC 292"; row note "Losing iff n % 4 == 0 (invariant)."
- Problem: LeetCode 292 takes a single `n` up to 2^31 - 1 (Unverified, statement not fetched) and its intended answer is `n % 4 != 0`; the memo panel takes `MOVES`, is `win(n)`, and needs a table of n entries and recursion of depth n (the custom input is capped at 7). The tab teaches the technique that discovers the pattern, but the label says it solves LC 292. The page never explains why n % 4 holds for take 1-3 (a multiple of 4 leaves a non-multiple; a non-multiple can leave a multiple); pitfall 4 only warns it breaks for moves 1, 3, 4 (true, verified: for moves 1, 3, 4 the losing set is 0, 2, 7, 9, 14, ..., so n = 7 is L, preset 3).
- Evidence: `chk.py`: panel matches `n % 4 != 0` for n in 0..199 (True) and matches an independent solver for 7 move sets x n in 0..39 (0 mismatches); moves 1, 3, 4 losing set `[0, 2, 7, 9, 14, 16, 21, 23, 28]`.
- Proposed fix: label "Memoized win/lose search (the subtraction game behind LC 292)"; preset "n = 4, take 1-3 (a loss)"; add one sentence to the example outro: "Losing piles for take 1-3 are 0, 4, 8, ...: from a multiple of 4 every move leaves a non-multiple, and from any other pile you can take n % 4 and leave a multiple. That pattern is the O(1) answer to LC 292."
- Status: open

### F5 (primary C2; Minor) Nim, XOR and Sprague-Grundy are named only in hidden fields and LC row titles
- Where: `curriculum.ts` `core` ("or find a math invariant (Nim)"), LC 292 title "Nim Game"; `explain.ts` (no mention).
- Problem: the lesson never states the XOR rule for several piles (winning iff XOR of pile sizes is non-zero) nor Sprague-Grundy; LC 292 is a one-pile subtraction game, not Nim proper, and nothing says so. Not in the title, so Minor; the rule is true (below).
- Evidence: cp-algorithms: "The current player has a winning strategy if and only if the xor-sum of the pile sizes is non-zero." Brute force over 400 random multi-pile positions (heaps 0..6, 1..4 piles): 0 mismatches with `xor != 0` (`nim xor bad 0`). Wikipedia Sprague-Grundy: "every impartial game under the normal play convention is equivalent to a one-heap game of nim".
- Proposed fix: one `extra` sentence: "With several piles where you may take any number from one pile (Nim), the first player wins exactly when the XOR of the pile sizes is not 0; Sprague-Grundy extends this to any impartial game. This lesson searches instead of using that shortcut." Or change `core` to say "(Nim and XOR are not covered here)".
- Status: open

### F6 (primary C1; Minor) The displayed "O(states x moves)" is never derived, and tab 1 shows no no-memo cost
- Where: `curriculum.ts` `complexity` (chip); `explain.ts` `extra`; `model.ts` `nimModel.stats`.
- Problem: tab 2 states 2^20 versus about 200 cells (true: 2^20 = 1,048,576; 20 x 21 / 2 = 210) and its stat `SUBPROBLEMS (IF NO MEMO)` = 2^n - 1 (correct for this recursion). Tab 1 never says that win(n) has n + 1 states with up to 3 moves each (O(n x moves)), nor what plain recursion costs. It does show `CALLS` 11, `MEMO HITS` 5, `STATES SOLVED` 6 for n = 5, which is only half the story. Also the term "states" is not defined in the explainer. Counts verified: panel calls for n = 5 is 11, n = 4 is 10, n = 0 is 1, n = 7 (1, 3, 4) is 15, equal to the trace `CALLS`.
- Evidence: counting wrapper around the panel (inline run); dump.txt stats.
- Proposed fix: add to `extra`: "A state is one position. With memo each state is solved once and looks at each of its moves once, so the cost is (number of states) x (moves per state): n + 1 states x 3 moves here, n(n+1)/2 intervals x 2 picks in tab 2."
- Status: open

### F7 (primary C3; Minor) Legend does not match the picture for memo hits and for the interval
- Where: `model.ts` legends; `Visual.tsx`; `Tree.css`, `styles.css`, `ArrayStrip.css`.
- Problem: (a) tab 1: a memo-hit call is drawn `tree-node--visited` (blue-soft fill, 2 px border) and has no legend entry; it looks like the legend swatch "On the stack" (round, blue-soft), so a learner cannot tell a reused answer from a call on the stack. (b) tab 2: "Interval in play" has kind `range`, which maps to a plain white swatch, but the strip draws the two ends orange (`hot`, the same colour as "Cell being computed") and the middle blue-soft; the "reads from" cells (`dp-table__cell--from`) have no legend entry although `watch.notice` says they are "marked".
- Evidence: `LEGEND_CLASS.range = ''`; `.tree-node--visited { background: var(--blue-soft) }`; `.array-strip__cell--hot { background: var(--orange) }`.
- Proposed fix: add legend entries "Answer reused from memo" (kind `seen` with its own class) and "Cell read from" (kind `seen`); change the `range` swatch to `soft`.
- Status: open

### F8 (primary C3; Minor) Generated step messages have grammar and wording slips
- Where: `model.ts` message templates.
- Lesson says: "dp[1][3] = max(-221, -221) = -221: both picks are equal is optimal on this interval."; "Intervals of 2 piles. Each needs only intervals of 1 piles"; "Call win(1) ... from 1 stones"; "any() over nothing is False".
- Problem: "both picks are equal is optimal" is ungrammatical; "1 piles", "1 stones"; for n = 0 the panel's `any` runs over three `False` values (`m <= n` fails), not over nothing.
- Evidence: dump.txt stones p1 step 15, nim p0 step 5-6.
- Proposed fix: "both picks are equally good"; pluralise; "every move is too big, so any() sees only False and the player to move has lost".
- Status: open

### F9 (primary C4; Minor) Thin or incomplete row notes (877 shortcut, 877 vs 486, 464 edge cases)
- Where: `curriculum.ts` rows 877, 486, 464.
- Problem: 877's note gives the DP but not the well-known fact that with an even number of piles the first player never loses (and always wins when the total is odd) (verified: the lesson panel returned True on all 3000 random even-length arrays); 877 and 486 are then the same DP (486's note is "Same score-difference DP"), so 486 is the better fit for the tab and 877 is a near-duplicate; 464's note "Bitmask memo." omits the early exits (maxChoosableInteger >= desiredTotal gives True; sum 1..M < desiredTotal gives False) and that the key is only the mask. 464 is also in `dp-intervals-bitmask` (justified there as bitmask DP). Fit of all six rows is otherwise good: tags are Minimax / Game Theory for 292, 877, 486, 375, 1140; 464 has Memoization / Bitmask / Game Theory; intended solutions: 292 `n % 4`, 877 DP or `return True`, 486 interval DP, 464 bitmask memo (reference solution verified against brute force), 375 `min over k of k + max(dp[i][k-1], dp[k+1][j])` (computed 0, 1, 2, 4, 6, 8, 10, 12, 14, 16 for n = 1..10, the known values), 1140 memo on (i, M). Easy-to-hard: one Easy then all Medium; no Hard row (Info).
- Evidence: `lc-snapshot.json` tags; `chk.py` (877, 464, 375).
- Proposed fix: 877 note: "Interval DP of score difference (the first player in fact always wins, since the count is even and the total is odd)." 464 note: "State = bitmask of used numbers (the total follows from it); memo the result; handle desiredTotal <= max and sum < desiredTotal first."
- Status: open

### F10 (primary C5; Minor) `how` steps and example describe tab 1 only; tab 2 has no steps and its table is bottom-up, not memoised
- Where: `explain.ts` `how`, `example`, `extra`; `model.ts` tab 2 `code`.
- Problem: the five how-steps (call, memo check, try moves, any, store) map to panel lines 3-5 of tab 1 (step 4 `any` and step 5 "store" share line 4, the trace handles this with "just stored by the line above"). Tab 2's panel (11 lines, loops by length) has no how-steps and no by-hand table (the displayed example is n = 5, take 1-3, preset 0, recomputed below). Tab 2 is tabulation, so "memoized" holds for tab 1 only, and the page never contrasts top-down and bottom-up; the example itself works "from the smallest pile up" while the trace goes top-down.
- Evidence: panel text vs steps; dump.txt.
- Proposed fix: one line in `extra`: "Tab 1 is top-down (recursion plus a memo); tab 2 fills the same kind of table bottom-up by interval length." Optional: 3 short steps for tab 2 (fill singles, fill by length, answer `dp[0][n-1] >= 0`).
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "a position is a win (W) if some move leaves your opponent in a loss, and a loss if every move leaves them in a win" | Python solver vs shown panel: 7 move sets, n 0..39 | 0 mismatches |
| "With an empty pile in front of you, you are stuck, so you have lost." | normal play, solver `w(0)` False | true |
| Example table rows n = 0..5 (L, W, W, W, L, W; take 1 at n = 5) | recomputed, losing set 0, 4 | all rows match |
| tab 1 trace (calls, hits, memo) | wrapped panel: 11 / 10 / 1 / 15 calls for the 4 presets | equal to trace `CALLS` |
| Preset `n = 7, take 1, 3 or 4` is L and breaks `n % 4` | solver | L; `n % 4` would say W |
| Tab 2 panel = LC 486 (returns `dp[0][n-1] >= 0`, tie wins) | 5000 random arrays len 1..10 (values 1..12) vs independent absolute-score minimax; 3000 arrays with zeros | 0 mismatches |
| Four tab 2 presets: [1,5,2] False, [1,5,233,7] True, [1,2,2,1] True (tie), [7] True | run | verify text matches |
| Sign handling `a[l] - dp[l+1][r]` in text, panel and trace | dump.txt messages, e.g. `Take left: 1 - dp[1][2] (3) = -2` | consistent |
| "With 20 piles ... about a million (2 to the power 20) ... about 200 cells" | 2^20 = 1,048,576; 20 x 21 / 2 = 210 | true |
| Pitfall: "Filling by row from the top reads dp[l+1][r] before it exists." | filling l = 0.. upwards raised `unsupported operand ... NoneType`; l descending works | true |
| Pitfall: n % 4 breaks for moves 1, 3, 4 | solver | true |
| "Taking the larger of left and right" (max, not min) | brute force above | true |
| Custom n 0..7 for take 1-3 | dump `custom 0..7` | all verify ok; n > 7 silently clamps to 7 (input is `max 7`) |
| Nim XOR rule (not in lesson) | 400 random positions | winning iff XOR != 0 |

## Features checked
Variants: 2 (nim, stones). Custom input exists only for tab 1 (n 0..7, take 1-3 fixed); tab 2 has presets only (no custom piles). Stats: CALLS, MEMO HITS, STATES SOLVED; CELLS FILLED, LEAD ON ALL PILES, SUBPROBLEMS (IF NO MEMO) all exist. Predict options exist (`stop` / `next`; `left` / `right`). Every colour and wording claim in `watch.notice`: tree highlight (orange current), path marked (blue-soft, thick border), solved nodes dark with `n:W` / `n:L` labels, memo row left to right, diagonal fill, two read cells marked (blue-soft): all exist (see F7 for legend gaps).

## Data hygiene (fields the learner does not see)
`core` says "or find a math invariant (Nim)" and `template` uses `@cache` / `win(state)` while the displayed panel uses a dict memo; `when` says "index pair": fine. `visualization` "a game tree with W/L labels propagating bottom-up" is true for tab 1 only (tab 2 is a table). Minor.

## C3 by-hand table recomputation
Ran `chk.py`: `solve1((1,2,3), n)` for n = 0..5 gives L, W, W, W, L, W; the shown panel gives the same and memo `{0:False,1:True,2:True,3:True,4:False,5:True}`. The example shares preset 0 (n = 5): the trace's final memo and `win(5) = W` agree; the trace order is top-down (11 calls), the table order bottom-up (stated in the example intro). No row differs.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 292 | Nim Game | good (as concept) | intended is `n % 4`; the tab discovers the pattern; label overclaims (F4) |
| 877 | Stone Game | good | DP correct; always-True shortcut missing; near-duplicate of 486 (F9) |
| 486 | Predict the Winner | good | exact match for tab 2 panel |
| 464 | Can I Win | good | bitmask memo is the standard solution; note thin (F9); also in dp-intervals-bitmask |
| 375 | Guess Number Higher or Lower II | good | true minimax (min of max); formula correct; no tab (F1) |
| 1140 | Stone Game II | good | memo on (i, M) with suffix sums is standard |

## C5 consistency notes
Analogy: pile of coins = n; friend = opponent; notebook = memo; "line `any(... not win(n - m) ...)`" = the panel's line 4 (maps once). "Whoever cannot take any loses" maps to `any()` of empty/False. Nothing in the analogy maps to the score-difference tab. Idea, how, example, panel agree for tab 1 (verified by trace). `limits` ("whose turn it is") contradicts both panels (F3); `idea` precondition gap (F2). Pitfall 1 (negate when passing up) matches the `not win(...)` code and the `a[l] - dp[...]` subtraction.

## Unverified claims
LC 292 constraint n up to 2^31 - 1 and the LC 464 early-exit rules are from memory; LeetCode statements were not fetched. LC 1140 and 375 recurrences confirmed only by my knowledge of the standard solutions plus (375) the computed values.

## Resolution
- F1 fixed: `extra` now defines minimax and names tab 2's form negamax; tab 1 relabelled. Full min/max walkthrough is in the TODO file.
- F2 fixed: `idea` states finite, no draws, perfect information, perfect play; `limits` states normal play, repeating positions, and that ties on tab 2 are scored by a lead. Misere/cycles demo is a TODO.
- F3 fixed: `limits` and pitfall 2 now say the turn is part of the key only for absolute results.
- F4 fixed: tab label "Win/lose memo search (the idea behind LC 292)", preset "(a loss)", example outro explains the n % 4 pattern and that LC 292 has a closed form because n reaches 2^31; LC 292 row note rewritten.
- F5 fixed in part: `core` says Nim/XOR is not covered; Nim / Sprague-Grundy tab is a TODO.
- F6 fixed: `extra` defines a state and derives states x moves for both tabs; chip made per-tab.
- F7 fixed: legend gains "Answer reused from memo (thin blue ring)", "On the stack (thick blue ring)" (the shared `seen` swatch cannot show ring thickness; text carries the difference), tab 2 "Interval in play" uses the soft swatch, "Interval ends and cell being computed" (hot), and "Cell read from".
- F8 fixed: "equally good", singular/plural of stone and pile, the n = 0 message no longer says any() sees nothing.
- F9 fixed: 877, 486, 464 notes rewritten (always-True shortcut, early exits, mask key); rows already ordered Easy then Medium; 877/486 kept (both DP).
- F10 fixed in part: `extra` contrasts top-down tab 1 with bottom-up tab 2; tab 2 how-steps are a TODO.
- Python `MOVES = (4)` pitfall: cannot occur with current presets and custom input, but the generator now emits a trailing comma for a single move.
