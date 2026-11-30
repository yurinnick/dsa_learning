# backtracking: Backtracking

Reviewed: 2026-11-29 · Commit: 5594ad0 · Sources used (cited): Wikipedia Backtracking https://en.wikipedia.org/wiki/Backtracking ; Wikipedia Eight queens puzzle https://en.wikipedia.org/wiki/Eight_queens_puzzle ; `docs/content-review/lc-snapshot.json` (identity, premium, tags) ; code I ran (Python panels exec'd verbatim in `python3 -I` fresh namespace, itertools/brute comparisons; throwaway vitest run of the real model, dump at `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/bt/dump.json`, test file deleted). Fetched, not cited: none. Not read: Bullinaria (does not cover backtracking; 3.2 p15 background only); Princeton algs4 / cp-algorithms (no page on permutations or N-Queens verified to load, not needed); LeetCode statements and editorials.

## Scope contract
Title "Backtracking", no subtitle. Curriculum `when` (undisplayed): enumerate all subsets, permutations, combinations or placements; constraint satisfaction. `core`: build incrementally, recurse, undo, prune. Displayed chip: "exponential (O(2ⁿ), O(n!)); pruning matters." Displayed `when`: "Subsets, combinations, permutations and N-Queens are the classic cases."
Taught: choose / explore / un-choose; pruning (sorted `break`, attacked square); duplicate skipping `i > start`; copy at the leaf; subsets (Subsets II), combination sum with reuse, N-Queens (3 tabs, panels, presets, verify).
Missing or only touched: permutations and O(n!) (chip, `when`, LC 46/47 rows only; no tab, no `used` set or swap, and the `start` index the template teaches does not apply); the O(n * 2^n) copy cost (chip says O(2ⁿ)); recursion depth; grid backtracking (LC 79) and string partitioning (LC 131, 17, 22) only as LC rows; Subsets I (LC 78) is the first row but the tab is Subsets II.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 3 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | warn | 0 | 0 | 2 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

Tier 0 lint (`tier0-code-panels.md`) has no row for backtracking. I ran all three panels verbatim in a fresh namespace (`exec(src, {})`): no errors, no undefined names, no imports needed. Every `step.line` index points at the right panel line (checked by reading: subsets 1/4/7/8/10/12, combo 1/5/9/10/12/14, queens 13/5/9/10/12/14).

## Findings

### F1 (primary C1; Minor) Pitfall 3 says that with negatives "you can only `continue`"; with reuse and a negative candidate the search never ends
- Where: `copy.tsx` `pitfalls[2]`.
- Lesson says: "The `break` in combination sum is valid only for sorted, positive candidates. With negatives or unsorted input a big number can be followed by a useful one, so you can only `continue`."
- Problem: first sentence is right (for sorted positive candidates `break` equals `continue`). But for the lesson's reuse variant (`bt(path, i, ...)`) a negative candidate makes the recursion unbounded (candidates `[-1, 1]`, target 1 revisits ever longer paths), so swapping `break` for `continue` does not make the panel correct for negatives; LC 39 guarantees positive candidates. Unsorted positive input is fine with `continue`.
- Evidence: Python, `cs_neg([-1,1],1)` with a depth guard raised the guard (unbounded recursion). Positive/unsorted case: 1000 random cases of the panel versus a brute force agreed.
- Proposed fix: "The `break` is valid only when the candidates are sorted. For unsorted positive candidates use `continue` (same answers, more checks). Negative candidates need a different bound, because with reuse the recursion would never end."
- Status: open

### F2 (primary C2; Minor) Permutations and O(n!) are named but not taught, and the template shown cannot do them
- Where: `curriculum.ts` complexity chip "O(n!)" (displayed); `explain.ts` `when.body` "Subsets, combinations, permutations and N-Queens"; LC 46 and 47 rows; `explain.ts` how-steps (loop over "choices still open", the code uses `start`).
- Problem: no tab, example or sentence shows a permutation. The `start`/`i + 1` pattern all three panels use enumerates each set once; permutations loop from 0 and need a `used` set (or swap), which the LC 46 note mentions only in the table. The N-Queens search is an n!-bounded permutation walk but the lesson never says so.
- Evidence: panels have no `used`; grep of `explain.ts`, `copy.tsx`, `model.ts` finds "permutation" only in `when` and the verify note for queens.
- Proposed fix: add one sentence to `extra.body`: "Permutations of n items are n! orderings; there the loop starts from 0 each time and skips items already in `path` (a `used` set), and N-Queens is a pruned walk over those orderings." Or add a Permutations tab.
- Status: open

### F3 (primary C1, also C5; Minor) `why` says "Every call makes exactly one choice"
- Where: `copy.tsx` `why`.
- Lesson says: "Every call makes exactly one choice and, before it returns, undoes that choice".
- Problem: in all three panels one call loops over many choices; each loop iteration makes one choice and the same iteration undoes it after the recursive call returns (`path.pop()` after `bt(...)`). The root call makes no choice. A learner mapping "call" to "choice" contradicts how-step 1 ("loops over them") and the analogy ("a junction is one call").
- Evidence: panels, lines `path.append` / `bt(...)` / `path.pop()` inside `for`.
- Proposed fix: "Every choice is undone right after the call it started returns, so each sibling branch starts from the same path and sets."
- Status: open

### F4 (primary C1; Minor) Displayed complexity chip O(2ⁿ) understates subsets; no O(n * 2^n) or output-size statement
- Where: curriculum `complexity`; `explain.ts` `extra.body` ("the work grows at that rate").
- Problem: the tree has 2^n nodes (verified, see below) but each recorded subset is copied (`path[:]`), so total time is O(n * 2^n); likewise permutations O(n * n!). The lesson never states this nor that the copy at the leaf is part of the cost. "Over a million subsets (2 multiplied by itself 20 times)" is correct (2^20 = 1,048,576).
- Evidence: Wikipedia Backtracking: "The total cost of the algorithm is the number of nodes of the actual tree" (nodes only, copy cost excluded). Dump: Subsets [1,2,3,4] gives 16 nodes/calls.
- Proposed fix: chip "exponential: about 2ⁿ nodes for subsets (O(n·2ⁿ) with copying), n! for permutations; pruning cuts the real count." Optionally one extra sentence on copy cost.
- Status: open

### F5 (primary C5; Minor) How-step 5 (record) comes last, but in every panel the record is the first thing a call does
- Where: `explain.ts` `how.steps[4]`; panels (`res.append(path[:])` before the loop in subsets, `if remain == 0` before the loop, `if r == n` before the loop).
- Lesson says: "Whenever `path` is a complete answer, save a copy of it. When the loop ends, the call returns to the one above it."
- Problem: order in the steps is loop, choose, recurse, undo, record; the code is record/base case, then loop. The how-steps map to code lines out of order (step 1 starts with the loop, the base case has no step of its own). In Subsets II the record happens at every node (not only "complete" answers), which step 5 does not say; the step message does ("Each call records its own path before extending it").
- Proposed fix: make step 1 "At the start of the call, if `path` is a complete answer, save a copy `path[:]` (in Subsets II every call is one)." then loop, check, choose, recurse, undo, return.
- Status: open

### F6 (primary C3; Minor) Tree-count wording: "one node per subset" is false with duplicates; "PRUNED" counts break events, not pruned branches
- Where: `model.ts` `subsetsFor` init msg; `comboFor` tile `PRUNED`; `explain.ts` `watch.notice` "The tiles count solutions, pruned branches and calls".
- Lesson says: "The tree below will have one node per subset." (init message, also for `[1, 2, 2]`).
- Problem: on `[1, 2, 2]` the tree has 8 nodes (6 subsets plus 2 dimmed "Skipped duplicate" nodes). Counts including root: subsets `[1,2,3]` 8 nodes = 2^3 and 8 CALLS; `[1,2,2]` 6 CALLS, 8 nodes. In Combination Sum PRUNED counts one `break` per call, though the break cuts every later sibling (e.g. `[2,3,6,7]` to 7: PRUNED 7, CALLS 10, 17 nodes); a reader of "pruned branches" would expect the cut-off siblings to be counted. Counts include the root as a call. The displayed tiles are right for what they measure; the sentence overstates.
- Evidence: dump.json: subsetsPreset 2 `nodes: 8`, SUBSETS 6, DUPLICATES SKIPPED 2, CALLS 6; comboPreset 0 PRUNED 7, CALLS 10, nodes 17; 300 random subset inputs: verify.ok all true.
- Proposed fix: init message "One call per distinct subset; skipped duplicates appear dimmed." Tile label "BREAKS (CUTS)" or note "a break cuts every larger sibling".
- Status: open

### F7 (primary C1; Minor) Skip-duplicate step message has the containment backwards
- Where: `model.ts` `subsetsFor` skip message.
- Lesson says: "A branch starting with this 2 would repeat every subset the first 2 branch already produced, so skip it."
- Problem: the skipped branch's subsets are all repeats, but the first branch produces more (it can extend with later 2s). Correct: "every subset this branch could produce, the first 2 branch already produced". The condition `i > start and nums[i] == nums[i - 1]` itself is right: for `[1,2,2]` the `i > 0` variant returns `[[], [1], [1, 2], [2]]` and loses `[1,2,2]` and `[2,2]`, as pitfall 2 claims; the panel (`i > start`) matches itertools-deduped subsets on 2000 random inputs (0..3 values, length 0..8).
- Proposed fix: reword as above.
- Status: open

### F8 (primary C4; Minor) Tab label "N-Queens, LC 51" solves the counting/placement core, not LC 51's output
- Where: `index.ts` label; `model.ts` `QUEENS_CODE`.
- Problem: LC 51 returns boards as lists of strings (`".Q.."`); the panel returns `queens[:]` column lists. Same search, different output shape. Panel answers match brute force for n=1..8 (1, 0, 0, 2, 10, 4, 40, 92), which also equals the Wikipedia table.
- Evidence: Wikipedia Eight queens puzzle table, all n=1..9 (n=9: 352 not run in the panel).
- Proposed fix: add a comment in the panel `# LC 51 turns each queens list into strings of "." and "Q"`.
- Status: open

### F9 (primary C4; Minor) Thin LC notes and no Easy row; LC 17 note says only "One level per digit."
- Where: `curriculum.ts` rows 17 and 90.
- Problem: 17 note does not say what the choices are (letters of that digit) or that the path is a string; row 90 says "at the same depth" where the code condition is "same loop level, `i > start`" (the lesson itself calls it a sibling). No Easy row exists in LC for this topic (all 12 are Medium/Hard), so that part is unavoidable. Order rises Medium to Hard (N-Queens, Sudoku last).
- Proposed fix: 17: "One level per digit; the choices are that digit's letters, so no `start` index." 90: "Sort; at each level skip `a[i] == a[i-1]` when `i > start`."
- Status: open

### F10 (primary C3; Minor) Watch note sentence on queens is imprecise
- Where: `explain.ts` `watch.notice`.
- Lesson says: "a Queen placed stays while the next row is tried, and is lifted again when that row has no safe square."
- Problem: the queen is also lifted after a full solution is recorded, and when the deeper rows have all been tried (not only when the very next row has no safe square). Real step kinds: `conflict`, `place`, `undo`, `solution`.
- Proposed fix: "...and is lifted again when the rows below it have all been tried (or after a solution is recorded)."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "a list of 20 items has over a million subsets" | 2^20 = 1,048,576 | true |
| "N-Queens on a 4 by 4 board has 256 ways to put one queen in each row" | 4^4 = 256 | true |
| "rules out most of them after only one or two queens" | dump: n=4 run has 60 square checks, 16 placements versus 4+16+64+256 = 340 prefixes | true |
| "Pruning does not change that worst case, but it cuts whole branches" | Wikipedia Backtracking: "the whole sub-tree rooted at c is skipped (pruned)" | true |
| Pitfall 1: appending `path` itself gives `[]` everywhere | all pops empty the shared list at the end | true |
| Pitfall 2: `i > start`, not `i > 0` | `sub0([1,2,2])` gives `[[], [1], [1, 2], [2]]` (misses `[1,2,2]`, `[2,2]`) | true |
| Pitfall 4: forgetting one of cols/d1/d2 leaves phantom attack | reasoning plus panel lines 8, 10, 12 | true |
| Why: "the remainder only shrinks and a queen's attacks only accumulate" | positive candidates; attacks sets grow with depth | true |
| Subsets II panel, LC 90 label | 2000 random inputs vs set of sorted combinations (no duplicates, same set) | pass |
| Combination Sum panel, LC 39 label | 1000 random distinct-positive inputs vs brute force; `[2,3,6,7],7` gives `[[2,2,3],[7]]`; `[4,6],3` gives `[]` | pass |
| N-Queens counts shown (preset and custom 1 to 5: 1, 0, 0, 2, 10) | itertools permutations check n=1..8; Wikipedia table | pass |
| Model `verify` flags for every preset, custom combo target 1..8, queens n 1..5, 300 random subset inputs | vitest run of real model | all true |
| `break` equals `continue` on sorted positive candidates | combo brute force | true |
| Undo placement (after the recursive call, same loop iteration) | panels | matches how-step 4 |
| Recursion depth | max depth n (subsets), target/min(cand) (combo, <= 4 at target 8), n (queens) | far below Python's 1000 limit; not stated in the lesson (Info) |
| LC identity and premium flags | `lc-snapshot.json`: all 12 rows non-premium, tags include Backtracking | ok |

## Features checked
- Variants: Subsets II (LC 90), Combination Sum (LC 39), N-Queens (LC 51): all exist; presets 4/4/4; custom target 1 to 8 and custom n 1 to 5 exist as labelled.
- PATH chip and RECORDED list: exist on tree tabs (`Visual.tsx`), not on the board tab. The watch note says "the PATH chip shrink" without saying tree tabs only (Info).
- Legend names named in `watch.notice`: Current call, On the path, Finished, Pruned (too big), Skipped duplicate, Sums to target: all in model legends of the right tab. No colour claims in the notice.
- "The tiles count solutions, pruned branches and calls": subsets tab shows SUBSETS, DEPTH, DUPLICATES SKIPPED, CALLS; queens shows QUEENS ON BOARD, SOLUTIONS, SQUARES CHECKED, BACKTRACKS (see F6, F10).
- No permutations tab exists; none is promised by the lesson except through the chip and `when`.
- Verify banners (bitmask, exhaustive count, permutation check) exist and are true.

## Data hygiene (fields the learner does not see)
- `template`: `if done(path): res.append(path[:]); return` is right for combinations and N-Queens but for subsets the record happens without returning (the panel records every node). `skip(i)` is overloaded for dedupe and prune. Minor.
- `visualization`: "pruned branches in grey" matches the `dim` kind; fine.
- `core`, `when`: ok.

## C3 by-hand table recomputation
The Combination Sum example (`[2,3,6,7]`, target 7) shares preset 0. Recomputed with the panel verbatim plus a path trace: first calls are `[2]` remain 5, `[2,2]` 3, `[2,2,2]` 1; at `[2,2,2]` the loop sees `2 > 1` and breaks, returns, undo gives `[2,2]` remain 3; next candidate 3 gives `[2,2,3]` remain 0 which is recorded. Every row matches, including the outro (`[7]` is the only other answer; final `[[2, 2, 3], [7]]`). Model dump for preset 0: SOLUTIONS 2, CALLS 10, PRUNED 7, tree 17 nodes. The table needs backtracking (undo is row 4). "This is the first path the search follows" is true up to the first recorded answer. No row differs.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 78 | Subsets | good | Also in bit-manipulation (different technique, justified); lesson tab is Subsets II |
| 90 | Subsets II | good | Tab label; panel solves it exactly (F9 wording) |
| 46 | Permutations | good | Standard backtracking; template differs (used set), see F2 |
| 47 | Permutations II | good | Note "skip duplicates unless the previous equal element was used" matches the standard `not used[i-1]` rule |
| 39 | Combination Sum | good | Tab label; panel solves it |
| 40 | Combination Sum II | good | Single use plus skipping equal siblings: same `i > start` rule as Subsets II |
| 17 | Letter Combinations of a Phone Number | good | Thin note (F9) |
| 22 | Generate Parentheses | good | Note correct; tags also list DP |
| 79 | Word Search | good | Backtracking on a grid with in-place mark; also tagged DFS/Matrix |
| 131 | Palindrome Partitioning | good | Tags include DP (only for the palindrome table) |
| 51 | N-Queens | good | Hard; output shape differs from panel (F8) |
| 37 | Sudoku Solver | good | Hard; same sets idea as N-Queens |
Order rises Medium to Hard; no Easy exists. No duplicates inside the topic. No premium rows. LC numbers in text: only labels 90, 39, 51 (all checked).

## C5 consistency notes
Analogy mapping: junction = one call (but see F3); turn = one choice; notebook = `path`; dead end = pruned branch; treasure room = recorded answer; crossing out the turn = undo. Unmapped: "dead end" does not occur in the Subsets tab (no failure there; the only skip is a duplicate), and the analogy does not cover the base-case check or the `start` index. Steps to code lines (subsets): 1 `bt([],0)` and loop line 5; 2 line 6-7; 3 lines 8-9; 4 line 10; 5 line 4 and 12 (out of order, F5). Combo: 2 lines 8-9 (`break`); 5 lines 4-6. Queens: 2 line 8-9. A newcomer could predict the first two example rows (`[2]`, `[2,2]`). Idea, when, limits and pitfalls do not contradict each other; the "return all" `when` fits the tabs.

## Unverified claims
- "often 10 to 20 items": plausible (LC constraints: subsets n up to 10, combination sum target up to 40, N-Queens n up to 9) but not sourced; not found a source stating the range.
- Princeton algs4 and cp-algorithms were not verified to cover permutations or N-Queens, so permutations (n!) cost is Unverified from an external source; verified only by counting (n! orderings) in reasoning, not by a fetched page.

## Resolution
- F1: fixed. Pitfall 3 now says break needs sorted candidates, continue for unsorted positive, negatives need another bound (unbounded with reuse).
- F2: fixed/todo. Permutations removed from `when` text (explain and curriculum), O(n!) removed from the chip, LC 46 and 47 removed from `problems`; permutations tab recorded in `fixes/backtracking.todo.md`.
- F3: fixed. `why` now says every choice is undone right after the call it started returns.
- F4: fixed. Chip says about 2^n nodes, O(n*2^n) with copying; `extra` notes the copy cost.
- F5: fixed. How-step 1 now covers the record/base check at call start; last step is the return.
- F6: fixed. Init message says one call per distinct subset, duplicates dimmed; PRUNED tile relabelled BREAKS and watch note explains a break cuts all larger siblings.
- F7: fixed. Skip message now says the skipped branch could only produce subsets the first branch already produced.
- F8: fixed. Tab relabelled "N-Queens (related to LC 51)" and a comment on the `def` line says LC 51 returns string boards (no line shift).
- F9: fixed. LC 17 and LC 90 notes rewritten; Easy row LC 401 Binary Watch added (verified via GraphQL: Easy, not premium, Backtracking tag).
- F10: fixed. Watch note says a queen is lifted when the rows below are all tried or after a solution.
