# sliding-window: Sliding Window

Reviewed: 2026-11-29 · Commit: e72dc48 · Sources used (cited): USACO Guide "Two Pointers" https://usaco.guide/silver/two-pointers ; cp-algorithms "Minimum Stack / Minimum Queue" https://cp-algorithms.com/data_structures/stack_queue_modification.html ; LeetCode GraphQL `topicTags` / difficulty / `isPaidOnly` for rows 3, 424, 567, 76, 209, 239, 1004 and 643 (queried with curl, all returned); code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/sw/panels.py`, `run_fresh.py`, `check.py`, plus a throwaway vitest file in `src/`, since deleted). The Bullinaria PDF does not cover this topic; Ch 5 (p25-30) was not needed. · Fetched, not cited: `https://usaco.guide/silver/prefix-sums` (no sentence used).

## Scope contract
Concepts the title, subtitle, `when` and `core` name: contiguous subarray/substring with a constraint (longest, shortest, count); fixed-size window statistics; window `[l, r]` and its state; expand `r`, shrink `l` while invalid; each element enters and leaves once (O(n) amortised); live counter table; O(alphabet) space.
Taught: fixed window (max sum of k, with running sum, `l = r - k + 1`), variable window longest-without-repeat (set/count map, shrink while count > 1), variable window shortest-covering (LC 76, have/need), validity/monotonicity (in `why`), negative-number failure (in `limits` and `pitfalls`), entering/leaving once (how step 5, `why`, extra), record-inside-the-loop for shortest.
Missing or only touched: a variable-size window over numbers (shortest subarray with sum >= target, LC 209 is a row only, "Positive numbers" in its note); the "count" of windows (no tab); a window whose validity is a count threshold (LC 424, 1004: rows only); the deque for window max (LC 239, row only, the lesson never says "deque"); no by-hand example for a variable window.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 4 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

(A finding is counted under its primary check.)

## Findings

### F1 (primary C1; Major) The suggested fix for negative numbers ("prefix sums and a map") does not solve "sum at least target"
- Where: `copy.tsx` `pitfalls[1]`.
- Lesson says: "Shrinking needs a monotone rule. With negative numbers, "sum at least target" is not monotone, so the window cannot shrink greedily; use prefix sums and a map instead."
- Problem: the first half is right (greedy shrink fails with negatives). The remedy is wrong for the rule just named. A hash map of prefix sums answers "sum equals target" (LC 560). For "sum at least target" an exact lookup of `prefix - target` misses every longer-than-needed prefix. The standard fix is prefix sums plus a monotonic deque (LC 862, Shortest Subarray with Sum at Least K), O(n).
- Evidence: `check.py`, 3000 random arrays with values in [-4, 6] and target 1..8 against brute force over all subarrays. Greedy shrink window: wrong on 442 cases, example `[4, 0, -4, -4, 1, 3, 1, 2], T=7` returns "none", brute force gives 4. Prefix-sum exact-match map: wrong on 1072 cases, example `[4], T=3` returns "none", answer is 1. Prefix sums with a monotonic deque: 0 wrong. With only positive values (3000 cases) the greedy window had 0 wrong, which confirms the precondition. cp-algorithms https://cp-algorithms.com/data_structures/stack_queue_modification.html describes the monotonic (minimum) queue that the deque solution relies on: "Finding the minimum for all subarrays of fixed length".
- Proposed fix: "With negative numbers, "sum at least target" is not monotone, so the window cannot shrink greedily. A different technique is needed: prefix sums with a monotonic deque (LC 862). A map of prefix sums works only for "sum exactly equal to target" (LC 560)."
- Status: open

### F2 (primary C3, also C1; Major) `watch.notice` says the best window "turns green"; the best window is blue, the same colour as the window bracket
- Where: `explain.ts` `watch.notice`; `Visual.tsx`; `ArrayStrip.css`; `styles.css`.
- Lesson says: "The blue bracket is the window ... When the best window is found, it turns green."
- Problem: the `answer` cell state is `background: var(--blue)` and the legend swatch `i.ans` is `var(--blue)`; no green is used in this lesson. The cell colour only appears in the final (done) step, because `Visual.tsx` sets `inBest` only when `done`, and the bracket is removed then. During the scan the best-so-far is not drawn (only the stat tile and step message show it), so "when the best window is found" is also misleading: it is shown at the end only. Learner looks for a green that never appears.
- Evidence: `ArrayStrip.css` line 16 `.array-strip__cell--answer { ... background: var(--blue); ... }`; `.array-strip__window { ... background: var(--blue); }`; `styles.css` `.legend i.ans { background: var(--blue) }`; `Visual.tsx` `const inBest = done && best !== null && ...`. Legend labels from `model.ts` `LEGEND`: "Window", "Entering or leaving", "Left behind", "Best window".
- Proposed fix: "The blue bracket is the window ... The orange cell is the item entering or leaving, and the grey cells are left behind. When the scan ends, the best window is filled in solid blue (the legend calls it "Best window"); while it runs, the best so far is in the BEST tile."
- Status: open

### F3 (C1, Minor) Idea says every move enters one item and leaves one, which is only true for the fixed window
- Where: `explain.ts` `idea.intro`.
- Lesson says: "when the window moves one step, only one item enters and one leaves, so you can fix up your answer instead of rebuilding it."
- Problem: in the two variable tabs the window moves by `r` entering one item, while `l` leaves zero, one or many items (the unique tab's `while count[ch] > 1` and the minwin `while have == total`). The sentence, and the analogy that follows ("A sliding window is exactly this bookkeeping"), describe the fixed variant only. The how-steps and `extra` do cover the variable case, so the contradiction is soft.
- Evidence: `model.ts` code panels: `unique` has `while count[ch] > 1: count[s[l]] -= 1; l += 1`; `check.py` ran all panels (random ok).
- Proposed fix: "When the right edge moves one step, one item enters, and the left edge moves forward only as far as needed (exactly one step for a fixed-size window, zero or more for a variable one)."
- Status: open

### F4 (C2, Minor) The variable-size window over numbers (the textbook shortest-subarray-with-sum) is not a tab; `when` and `core` mention counting, none is taught
- Where: `index.ts` variants (fixed sum, no-repeat letters, min window letters); curriculum `when` "(longest, shortest, count)".
- Problem: all three tabs are consistent with the title and the shrink-while-invalid template is taught. But the number-window shrink (LC 209) appears only in `limits` and in a row note, and the "count" of windows is never shown. The deque for LC 239 is not taught or scoped out, though the row "Fixed window plus a monotonic deque" appears.
- Evidence: `index.ts`; `grep -n "count\b\|deque" explain.ts copy.tsx` has only the letter-count meaning. USACO https://usaco.guide/silver/two-pointers: "the sliding window technique is used to find a contiguous subarray that satisfies a condition."
- Proposed fix: add one sentence to `limits` or `extra`: "LC 209 uses the same shrink loop with a running sum and needs positive numbers; LC 239 (maximum of every window) keeps the window's maximum with a monotonic deque, taught in the stack-monotonic lesson."
- Status: open

### F5 (C3, Minor) Step messages and the by-hand table write the same update differently; the by-hand example is a separate input and no variable window has one
- Where: `explain.ts` `example`; `model.ts` `buildFixed` step message.
- Lesson says: row "`1, 5, 1` | enters `1` | leaves `2` | `8 + 1 - 2 = 7`" and outro "The longer variants work the same way".
- Problem: the by-hand input is `[2, 1, 5, 1, 3, 2], k = 3`, not a preset (the first preset is `[2, 1, 5, 1, 3, 2, 9, 7]`, answer 18). The table and the trace agree on every sum, but the trace writes the net change ("the sum goes 8 - 1 = 7", then "7 + 2 = 9", "9 - 3 = 6"), while the table shows "8 + 1 - 2". A learner cross-checking the table with the player sees different arithmetic. The numbers of the first three windows match the preset prefix.
- Evidence: scratch vitest output: `Slide right: a[3] = 1 enters and a[0] = 2 leaves, so the sum goes 8 - 1 = 7. ... a[4] = 3 enters and a[1] = 1 leaves, so the sum goes 7 + 2 = 9 ... 9 - 3 = 6`. Independent recompute below.
- Proposed fix: write the step message as `${prev} + ${a[r]} - ${a[r-k]} = ${window}`; optionally say the example is a shorter input than the presets.
- Status: open

### F6 (C1, Minor) Fixed tab: the cost tile and message show sliding is not cheaper for k = 1 (and tile says "ADDS" but counts adds plus removals); k > n is not guarded
- Where: `model.ts` `buildFixed` tiles and messages; `explain.ts` `extra`.
- Lesson says: tile "ADDS (VS RE-SUMMING)"; message "Two numbers touched, not 1."; `extra` "Sliding does 2 updates per move".
- Problem: for k = 1 the final tile reads `11 (6)`: sliding touched more numbers than re-summing (sliding costs 2 per move, re-summing costs k per window, so it only wins for k > 2). Nothing explains this, and the preset "k = 1" is shown with that tile. "ADDS" counts every touch (add and subtract). The panel `window = sum(a[:k])` with k > n silently returns the sum of the whole array (`max_window_sum([1, 2], 5)` gives 3, no window exists); the UI clamps k so it is not visible.
- Evidence: scratch vitest: `K1 ... ADDS (VS RE-SUMMING)=11 (6)` and `K1msg ... Two numbers touched, not 1.`; `check.py`: `k>n 3`.
- Proposed fix: rename the tile "NUMBERS TOUCHED (VS RE-SUMMING)"; in `extra` add "(sliding wins when k is more than 2)"; optionally add "k must be at most n" to `limits`.
- Status: open

### F7 (C1, Minor) Pitfall 4 frames counting against `len(t)` as wrong; it is a valid alternative
- Where: `copy.tsx` `pitfalls[3]`.
- Lesson says: "Track `have` against distinct letters, not `len(t)`. A letter needed twice must reach its full count before it adds one to `have`".
- Problem: the panel's convention (`have` counts letters whose need is fully met, compare with `len(need)`) is right. The other common convention (`have` counts matched characters up to the need, compare with `len(t)`, increment on `window[ch] <= need[ch]`) is also correct. The real bug is mixing the two (incrementing at `== need` but comparing with `len(t)`).
- Evidence: `check.py`: the `<=`/`len(t)` variant matched brute force on 2000 random pairs (`have-by-len(t) variant ok? True`).
- Proposed fix: "Keep one convention. Here `have` counts distinct letters that reached their needed count, so compare with `total = len(need)`, not with `len(t)`."
- Status: open

### F8 (C5, Minor) Min-window panel uses `Counter` without an import
- Where: `model.ts` min-window `code[1]`.
- Lesson says: `need = Counter(t)`.
- Problem: running the panel as shown raises `NameError`. Tier 0 lint listed this hit. How-step "a count of each letter" is otherwise reproduced by the panel; only the import is missing. The other two panels run as shown.
- Evidence: `python3 -I run_fresh.py`: `max_window_sum 18`, `longest_unique 3`, `min_window ERR NameError("name 'Counter' is not defined")`.
- Proposed fix: add `from collections import Counter` as the first line (and shift the model's hard-coded `line` indices and hint keys by one) (an import line is clearer than a qualified name).
- Status: open

### F9 (C4, Minor) Row order, no Easy entry (fixed-window tab has no row), and thin notes for 424 and 1004
- Where: `curriculum.ts` `sliding-window` rows.
- Problem: order is 3 M, 424 M, 567 M, 76 H, 209 M, 239 H, 1004 M, so a Hard sits before two Mediums and the list has no Easy. The lesson's first tab (fixed window max sum of k) has no matching row; LC 643 Maximum Average Subarray I (Easy, tag `sliding-window`) is exactly it. 424's note ("maxFreq never needs to decrease") is true but assumes the learner knows what maxFreq is; 1004's note ("Window with at most k zeros") does not say that the flips equal the zeros in the window. 239 also appears under stack-monotonic; the deque is its standard solution there, so listing it here is justified only as the fixed-window cousin.
- Evidence: LeetCode GraphQL: 643 `Easy ['array', 'sliding-window']`; others below. `curriculum.ts` lines 241-298.
- Proposed fix: add 643 (Easy) first; move 76 and 239 after 209 and 1004; 1004 how: "Window is valid while zeros inside <= k (each zero is a flip)."
- Status: open

### F10 (C5, Minor) Analogy and example map only to the fixed window; validity and shrinking have no analogue
- Where: `explain.ts` `analogy`, `example`.
- Lesson says: "A sliding window is exactly this bookkeeping." and outro "The longer variants work the same way, but the summary is a letter count rather than a sum."
- Problem: the analogy has window, entering, leaving, running total. Nothing maps "invalid window" or "move `l` until valid", which is the second idea in how-step 3. "The longer variants work the same way" is the only bridge. A newcomer can predict the first two rows of the example (and the fixed tab) but not the first two shrink steps of the unique tab from idea, analogy and how alone.
- Evidence: reading `analogy.body` against `how.steps[2]` and `model.ts` unique steps.
- Proposed fix: add to the analogy: "Now imagine the station must report the longest run with no repeated weather type: when today's weather repeats one in the span, you drop the oldest days until the repeat is gone."
- Status: open

### F11 (C1, Minor) Complexity chip O(n) time, O(alphabet) space is stated for all tabs
- Where: `curriculum.ts` `complexity` (displayed chip).
- Problem: true for the two string tabs (O(|s|) time, plus O(|t|) for min window; space is the alphabet or `len(t)`), but the fixed-sum tab uses O(1) space and the min-window panel's `best = s[l:r + 1]` copies the window on each improvement. Imprecise, not wrong in the usual alphabet-bounded reading. The "amortised" argument is correct and stated ("Every item entered once and left at most once").
- Evidence: panel code; USACO https://usaco.guide/silver/two-pointers: "Since both pointers will move at most N times, the overall time complexity is O(N)." (stated there for the books example, same argument).
- Proposed fix: "O(n) time (each item enters and leaves once); O(1) space for sums, O(alphabet) for letter counts."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "Every item entered once and left at most once." (how step 5), "at most 2n steps even though there are O(n²) windows" (`why`) | code reading: `r` increments n times; `l` only increments and never exceeds `r + 1`; USACO two-pointers: "Since both pointers will move at most N times, the overall time complexity is O(N)" | OK |
| "Shrinking is safe only because validity is monotone. For the longest window, one that has become invalid stays invalid if it grows. For the shortest window, a valid one stays valid if it grows" (`why`) | reasoning plus `check.py`: greedy shrink on positive numbers 0 wrong in 3000 cases, on mixed signs 442 wrong | OK |
| "With negative numbers, a rule like "sum at least target" breaks this, because removing an item can raise the sum." (`limits`) | `check.py` counterexample `[4, 0, -4, -4, 1, 3, 1, 2], T=7` | OK (precondition stated; remedy wrong, F1) |
| "start `best` from a real window, not from 0" (`limits`, `pitfalls[0]`) | preset "all negative, k = 2" gives -4 (panel) and brute force -4 | OK |
| "For the shortest window, record the answer inside the shrink loop, before moving `l`. Recording after the loop sees an invalid window." | `check.py` after-loop variant returns `''` for `DOBECODEBA`/`ABC` (correct answer `CODEBA`) | OK |
| "Re-adding every window of a 1,000-item array with k = 100 means about 900 windows times 100 additions, roughly 90,000 steps. Sliding does 2 updates per move, about 2,000 steps." | 901 windows, 90,100 additions; 100 + 2 x 900 = 1,900 | OK (rounded) |
| "(The fixed tab's code skips `l` because it is always `r - k + 1`.)" | `model.ts` `l = r - k + 1`; panel uses `a[r - k]` | OK |
| Window length `r - l + 1` in unique and min-window code; update order (add, shrink while invalid, then score; min-window scores inside the shrink loop before removing `s[l]`) | code run on 5000 random inputs per panel versus independent brute force | OK |
| Step `line` indices vs `code` (0-based) for all three tabs | scratch test: 2000 random inputs per tab, every `step.line` in range; manual mapping: fixed 1,2,4,5,6; unique 2,4,5,6,7,8,9; minwin 3,6,8,10,11,13,15,16,17 all point at the intended statement | OK |
| Variant labels "LC 3" and "LC 76" | LeetCode GraphQL: 3 Longest Substring Without Repeating Characters, 76 Minimum Window Substring | OK |
| Row notes 3, 76, 209, 567, 239 | LeetCode tags `sliding-window` on 3, 76, 209, 567, 239, 424, 1004; 567 "Fixed-size window; compare 26-count arrays" is standard | OK |

## Features checked
- "`l` under its left end and `r` under its right end" (watch): `Visual.tsx` pointers `l` and `r` exist (and `l (end)` when `l` passes the end). OK.
- "The orange cell is the item entering or leaving": `hot` cell is orange; the window bracket also turns orange when `hot` is inside it. OK.
- "grey cells are left behind": `dim` range from 0 to `l - 1`. OK.
- "the table shows the live letter counts" in the two string tabs: `counts` table in both, none in the fixed tab. OK.
- "turns green": absent, the colour is blue (F2).
- Custom input "or type k (1 to 8)": exists on the fixed tab only, clamped to 8 (`BASE` length). OK.
- Predict prompts and rounds exist per tab (not mentioned in lesson text).
- No tab for a numeric variable window, none promised in the explainer text apart from `limits` (F4).

## Data hygiene (fields the learner does not see)
- `template`: `l = 0 / for r, ch in enumerate(s): add(ch) / while invalid(): remove(s[l]); l += 1 / best = max(best, r - l + 1)` is correct for the "longest" form; the "shortest" form needs the record inside the loop (not in the template). Minor, hygiene.
- `when` mentions "count"; no variant counts windows (F4, also affects C2).
- `visualization` "a highlighted bracket sliding over a string with a live counter table": the fixed tab has no table; fine.

## C3 by-hand table recomputation
Command: `python3 -I check.py` (panels copied verbatim from `model.ts`, `Counter` injected only for the min-window panel; independent brute force by enumeration of all windows).
By-hand input `[2, 1, 5, 1, 3, 2]`, k = 3:
| window | lesson sum | recomputed (sum of slice) | trace message |
|---|---|---|---|
| `2, 1, 5` | 8 | 8 | 8 |
| `1, 5, 1` | 7 (8 + 1 - 2) | 7 | "8 - 1 = 7" |
| `5, 1, 3` | 9 (7 + 3 - 1) | 9 | "7 + 2 = 9" |
| `1, 3, 2` | 6 (9 + 2 - 5) | 6 | "9 - 3 = 6" |
| best | 9, from 5, 1, 3 | 9 at index 2..4 | n/a |
All four sums match; the table needs the technique (running sum update); the last row is the answer. The example is not a preset (F5). The arithmetic presentation differs only in form.
Presets (panel vs brute force vs model verify, all equal): fixed 18, -4, 10, 8; unique 3 (`abc`), 3 (`wke`), 1, 1; minwin `CODEBA`, `AAB`, `''` (no solution), `A`. Random: 5000 inputs per panel, no mismatch; 2000 random inputs through `buildFixed`, `buildUnique`, `buildMinWindow` gave `verify.ok` true every time, and the fixed final message matched an independent brute force.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 3 | Longest Substring Without Repeating Characters | good | Variant tab 2 exactly; tags hash-table, string, sliding-window; "jump l past the last index" is the true alternative |
| 424 | Longest Repeating Character Replacement | good | Variable window, validity `len - maxFreq <= k`; note true but assumes maxFreq is known (F9) |
| 567 | Permutation in String | good | Fixed-size window over letter counts; tags include sliding-window and two-pointers |
| 76 | Minimum Window Substring | good | Variant tab 3 exactly; Hard |
| 209 | Minimum Size Subarray Sum | good | Standard sliding window on positives (binary search over prefix sums also tagged); note states the positivity precondition, matching `limits` |
| 239 | Sliding Window Maximum | good, taught elsewhere | Standard solution is a monotonic deque (also in stack-monotonic row, `curriculum.ts` ~445); the window itself is fixed-size; the lesson never teaches the deque (F4) |
| 1004 | Max Consecutive Ones III | good | Longest window with at most k zeros; note thin (F9) |
Duplicates inside the topic: none. 239 is listed in two topics (justified, the deque is the point; the stack-monotonic copy has the correct how). Premium: all `false`, GraphQL `isPaidOnly` False for every row. Order: not easy-to-hard (76 Hard before 209 and 1004), no Easy row (F9). Not listed but fitting: 643 Maximum Average Subarray I (Easy, tags array and sliding-window, exactly the fixed tab). LC numbers in lesson text: variant labels "LC 3" and "LC 76" correct; none in explain.ts or copy.tsx.

## C5 consistency notes
Analogy mapping (rolling 3-day rain total):
| Analogy element | Concept element |
|---|---|
| last 3 days | window of size k |
| new day, enters on the right | `a[r]` entering |
| oldest day falls out | `a[r - k]` leaving |
| running total | summary (the sum) |
| Not mapped: invalid window, moving `l` until valid, letter counts, best-so-far, the variable-size cases (F10) |

Step-to-code mapping:
- Fixed panel: how 1 -> `window = sum(a[:k])` (line 1; `l` is implicit); how 2 and 3 -> `window += a[r] - a[r - k]` (line 4, add and drop in one statement; "grown past its allowed size" is the `r - k` term); how 4 -> `best = max(best, window)`; how 5 -> loop end and `return best`. In order.
- Unique panel: how 2 -> `count[ch] = ...`; how 3 -> `while count[ch] > 1: count[s[l]] -= 1; l += 1`; how 4 -> `best = max(best, r - l + 1)` after the shrink; how 5 -> `return best`. In order. The window is non-empty after the shrink loop, so `r - l + 1 >= 1`.
- Min-window panel: how 2 -> `window[ch] += 1` and the `have` increment; how 3 -> `while have == total` (the shrink condition is "still valid" here, not "invalid", the inverse of what how-step 3 literally says: step 3 says shrink when the window is invalid; for the shortest window `l` is moved while the window is still valid, as the `why` text explains for the shortest case); how 4 -> `if best == "" or r - l + 1 < len(best)` inside the loop. The two roles of the while loop (repair vs improve) are explained only in `why` and `pitfalls[2]`, not in how-step 3. Counted under F3/F10; wording fix: how 3 add "(for the shortest window the loop instead runs while the window is still valid, to shrink it)".
- Contradictions between idea, when, limits, why, pitfalls: only F1 (remedy) and F3 (one in, one out).
Newcomer test: the first two rows of the example can be predicted from the analogy and how steps 1-2. The first two shrink steps of the unique tab cannot be predicted from the analogy alone (F10).

## Unverified claims
- "Re-adding every window ... Sliding does 2 updates per move, about 2,000 steps": arithmetic checked (1,900); no external source needed.
- LC 424 note "maxFreq never needs to decrease": reasoned (the non-shrinking-window trick keeps the answer correct), but I did not run an LC 424 implementation or fetch the editorial.
- LC 239, 209 and 1004 statements and editorials were not fetched; fit rests on the GraphQL tags (`sliding-window`, `monotonic-queue`, `prefix-sum`, `binary-search`) and the standard solutions. Premium statements: none needed.
- USACO page and cp-algorithms page loaded; Wikipedia was not used (the "sliding window" article is about network protocols and does not apply).

## Resolution
- F1: fixed. Pitfall now names prefix sums with a monotonic deque (LC 862) and says a prefix-sum map only fits an exact sum (LC 560).
- F2: fixed. Notice now says the best window is filled solid blue at the end and the BEST tile shows it during the scan; legend label reads "Best window (shown at the end)".
- F3: fixed. Idea says the left edge moves only as far as needed (one step fixed, zero or more variable).
- F4: fixed (scope sentence in `extra` for LC 209 and LC 239) and todo (numeric window tab, count windows, deque).
- F5: fixed. Step message now writes "prev + enter - leave = sum"; the example intro says it is a shorter input than the presets. No variable-window by-hand example: todo.
- F6: fixed. Tile relabelled NUMBERS TOUCHED; `extra` says sliding wins for k > 2; `limits` states k <= n; `buildFixed` clamps k to 1..n.
- F7: fixed. Pitfall reworded as keeping one convention.
- F8: fixed. Added `preamble: ['from collections import Counter']`; how-step 3 notes the shortest-window loop runs while valid.
- F9: fixed. Rows reordered Easy to Hard, 643 added (verified via GraphQL: Easy, not premium), 424 and 1004 notes strengthened; 239 removed (deque untaught, in todo).
- F10: fixed. Analogy has a clause for invalid windows and dropping old days.
- F11: fixed. Complexity chip distinguishes O(1) space for sums from O(alphabet) for counts.
