# binary-search: Binary Search (including search on the answer)

Reviewed: 2026-11-29 · Commit: fa11f5f · Sources used: Bullinaria DSA notes (Ch 4.4 pp23-24, 2.3 p10, Ch 5 p27); https://cp-algorithms.com/num_methods/binary_search.html ; https://usaco.guide/silver/binary-search ; https://en.wikipedia.org/wiki/Binary_search ; https://docs.python.org/3/library/bisect.html ; LeetCode statements via GraphQL (`https://leetcode.com/graphql`, all 10 loaded); code run locally (Python 3, `python3 -I`, scripts in the scratchpad `bs/` folder). https://algs4.cs.princeton.edu/11model/ loaded (HTTP 200) but I did not quote it, so it is not a source for any finding. https://dsa.yurinnick.dev/topics/binary-search returned 200 but I reviewed the source files, not the rendered page.

## Scope contract
Concepts the title and subtitle name: binary search on a sorted array; why halving gives O(log n); "search on the answer" (monotone feasibility predicate, feasible/infeasible boundary). From `when` and `core` in curriculum.ts: rotated sorted data, any monotonic predicate, "minimize the maximum" / "maximize the minimum", greedy or simulation feasibility check, cost "O(log N) x cost of ok".
Taught: exact-match search with `lo <= hi` and `mid +/- 1` (idea, how, code panel 1, visualization); the log2 cost (guessing game, by-hand table, growth chart with 10/100/1000/10000/1e6); the answer-space loop (`lo < hi`, `hi = mid`) as code panel 2 and visualization on LC 875; the monotone yes/no idea in the `extra` card.
Missing or only touched: the first-true (lower-bound) loop is never named or explained in prose, only shown in code panel 2; no explanation of how to pick answer bounds (`lo = 1`, `hi = max(piles)`); the cost of `ok` is not discussed in the lesson body; "minimize the maximum / maximize the minimum" appears only in the curriculum `when`; lower/upper bound with duplicates (LC 34), rotated arrays (33, 153) and peak finding (162) appear only as table rows; the unsorted-but-binary-searchable case contradicts the `limits` card (F1); the random-access precondition is missing (F5); no overflow note (F10).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 2 | 7 |
| C2 Matches title | fail | 0 | 1 | 0 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 4 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

Counting rule: each finding is counted once under the check named in its heading (F1-F2 C1 Major, F3 C2 Major). Totals: 0 Blockers, 3 Majors, 14 Minors (F4-F17). C1 minors: F4-F8, F10, F16; C3: F11; C4: F12-F14, F17; C5: F9, F15.

What passed: arithmetic (7 guesses for 100, 20 for a million, whole growth table), the by-hand table, both code panels on every preset and every custom input, the step-to-code-line mapping, the invariants, and the identity and technique fit of all 10 LeetCode rows.

## Findings

### F1 (C1, Major) The `limits` card says binary search needs a sorted array, but three problems in the same practice table binary search unsorted data
- Where: `explain.ts` field `limits`; `curriculum.ts` `core`, rows 33, 153, 162
- Lesson says: "Order tells you which side to discard. In an unsorted array a too-small middle says nothing about the items before it, so the method breaks." Title of the card: "It only works if". Row 162 (Find Peak Element) "Move toward the larger neighbor"; row 153 "Compare mid to right to find the pivot"; row 33 "One half is always sorted".
- Problem: the actual requirement is that a single test at `mid` must let you safely discard one side. Sorted order, a monotone predicate, and a rotated-sorted structure are three ways to get that. LC 162 runs binary search on an array with no sorted order at all (statement constraint: "nums[i] != nums[i + 1] for all valid i", with the boundary read as minus infinity), so "it only works if sorted, in an unsorted array the method breaks" is false as stated and contradicts a row the lesson itself lists. `core` also says "testing a monotonic condition", which is not literally true for 33 and 162 (the predicate `nums[mid] < nums[mid+1]` flips several times on a general array; correctness comes from "a peak exists on the side you keep"). The `limits` card also gives no precondition at all for the search-on-the-answer half (monotone predicate, which the `extra` card only implies).
- Evidence: LeetCode 162 statement (GraphQL, loaded): "nums[i] != nums[i + 1] for all valid i" and the problem asks for any peak in O(log n). USACO Guide: "binary search on the answer only works if the answer function is monotonic". cp-algorithms: "It is possible to use arbitrary monotonous predicate instead of k < A_M". Wikipedia: binary search "finds the position of a target value within a sorted array".
- Proposed fix: retitle and reword, for example "It only works if one look lets you discard a side. Usually that means the array is sorted, or the yes/no question flips only once. In an unsorted array a too-small middle says nothing about the items before it, so the method breaks. (A few special structures, such as a rotated sorted array or a single peak, also give a safe side to discard, see the practice problems.)" Also change `core` "testing a monotonic condition" to "testing a condition that tells you which half can be discarded (a monotonic condition for most problems)".
- Status: open

### F2 (C1, Major) "After every comparison the bracket loses at least half its cells" is false on the answer-space variant
- Where: `explain.ts` field `watch.notice`; applies to variant 2 (`model.ts` `answerModel`)
- Lesson says: "After every comparison the bracket loses at least half its cells."
- Problem: with `hi = mid` (code panel 2, line `hi = mid`) the kept range is `[lo, mid]`, which has ceil(size/2) cells, so it loses at most half, not at least half. The learner who follows the notice to the second tab will see counterexamples on the preset `h = 8` (bracket 11 -> 6, then 3 -> 2) and `h = 5` (5 -> 3, 3 -> 2). Only the array variant (`mid +/- 1`, kept size at most floor(n/2)) satisfies the sentence.
- Evidence: command `python3 -I s.py` (scratchpad `bs/s.py`), pairs are (size before, size after) for each round: `8 [(11, 6), (6, 3), (3, 2), (2, 1)]`, `5 [(11, 5), (5, 3), (3, 2), (2, 1)]`, `4 [(11, 5), (5, 2), (2, 1)]`. Sizes 6 after 11 and 2 after 3 keep more than half.
- Proposed fix: "After every comparison the bracket roughly halves (it never keeps more than half plus one cell)." Safer: "After every comparison the bracket shrinks to about half its size."
- Status: open

### F3 (C2, Major) "Search on the answer" is half the title, but idea, how, when and limits describe only the exact-match loop; the answer-space loop is shown in code and never explained
- Where: `explain.ts` fields `idea`, `how.steps[2]`, `how.steps[3]`, `when`, `limits`, `extra`; `copy.tsx` `pitfalls[0]`
- Lesson says: how step 3 "If it is larger, move `hi` to just before it." Step 4 "If `lo` ends up past `hi`, nothing is left and the target is not there." Idea: "A single look at the middle item tells you which half the answer cannot be in". Extra: "you can binary search the speeds themselves."
- Problem: variant 2 (code panel 2) uses a different range convention: `while lo < hi`, `hi = mid` (mid kept), `lo = mid + 1`, ends when `lo == hi`, and returns `lo`, the smallest speed that works. Nothing in the numbered how-steps matches this (step 3 says `hi` goes to just before mid, step 4 says the loop ends when lo passes hi, the visualization ends with `lo and hi meet at 4`). The `extra` card says answers go "no, no, no, yes, yes, yes" but never says the goal is the first yes (the boundary), never says how to choose the first bracket (`lo = 1`, `hi = max(piles)`, and why `max(piles)` is guaranteed to work), and never mentions that every probe costs a full feasibility check (so the cost is log(range) x cost of check, the curriculum chip says "O(log N) x cost of ok" but `ok` and `N` are never defined). The only mention of the first-true loop is the unexplained pitfall "`lo < hi` for first-true searches" ("first-true" is not defined anywhere). "Minimize the maximum / maximize the minimum", the `when` signals for this half, are not in the lesson body.
- Evidence: `model.ts` `answerModel` code array lines 3, 6-9; cp-algorithms: "binary search finds the unique index L such that f(L) = 0 and f(R)=f(L+1)=1" (the boundary of a monotone predicate); USACO Guide: "we want to find the maximum or minimum value of x such that f(x) is true" and covers the two loop shapes separately.
- Proposed fix: add a short second how-block (or extend `extra`) for the answer variant: "1. Pick a bracket `[lo, hi]` that surely contains the answer (the slowest speed 1, the fastest useful speed `max(piles)`). 2. Test `mid`: can Koko finish at that speed? 3. If yes, `mid` might be the answer, so keep it: `hi = mid`. If no, `mid` and everything slower fail: `lo = mid + 1`. 4. Stop when `lo == hi`: that is the smallest speed that works." Define "feasible" in the idea or extra, add `when` wording for "smallest value that still works / largest value that still works", and state the cost as "about log2(range) checks, each costing one pass over the piles".
- Status: open

### F4 (C1, Minor) Pitfall "Reusing it can loop forever" is only true for one of the two loops the lesson shows
- Where: `copy.tsx` `pitfalls[1]`
- Lesson says: "Move to `mid + 1` or `mid - 1` when mid is ruled out. Reusing it can loop forever."
- Problem: code panel 2 deliberately reuses mid (`hi = mid`) and terminates because the loop is `lo < hi`. Reusing mid with `lo <= hi` does loop forever (when `lo == hi`, `hi = mid` changes nothing). The sentence reads as a general rule and, taken literally, contradicts panel 2.
- Evidence: reasoning about panel 2 (`lo < hi`, floor `mid` is always `< hi`, so `hi = mid` strictly shrinks); Bullinaria p23 pseudocode uses `while left < right` with `right = mid` and says nothing wrong with reuse.
- Proposed fix: "With `lo <= hi`, always move to `mid + 1` or `mid - 1`: reusing `mid` can loop forever. If you keep `mid` (`hi = mid`), loop on `lo < hi` instead."
- Status: open

### F5 (C1, Minor) Preconditions omit random access
- Where: `explain.ts` field `limits`
- Lesson says: "It only works if ... Order tells you which side to discard."
- Problem: binary search also needs O(1) access to the middle item. On a sorted linked list it does not give O(log n). Bullinaria raises this explicitly. (Missing precondition; Minor here because the lesson is array-only.)
- Evidence: Bullinaria Ch 4.4 p24: "Converting the binary search to linked list form is problematic, because there is no efficient way to split a linked list into two segments."
- Proposed fix: add one sentence: "It also needs to jump straight to the middle, which an array allows but a linked list does not."
- Status: open

### F6 (C1, Minor) Code panel 2 uses `ceil` without importing it
- Where: `model.ts` `answerModel` `code[4]`
- Lesson says: `hours = sum(ceil(p / mid) for p in piles)`
- Problem: copied as shown into Python, this raises `NameError`. My run needed `from math import ceil`. Code panel 1 is self-contained and runs as shown.
- Evidence: command `python3 -I t.py` (scratchpad `bs/t.py`, with `from math import ceil`): `h 8 4 4`, `h 5 7 7`, `h 4 11 11`, columns are h, function result, brute force. Python docs: `math.ceil` is not a builtin.
- Proposed fix: add a first code line `from math import ceil`, or write `hours = sum(-(-p // mid) for p in piles)`.
- Status: open

### F7 (C1, Minor) Curriculum `template` for this topic is truncated
- Where: `curriculum.ts` line 477, `template` of `binary-search`
- Lesson says: `"lo, hi = 0, n            # answer in [lo, hi]\nwhile lo "`
- Problem: the string stops after `while lo ` (looks like text after a `<` character was stripped during extraction; other topics, for example line 169, show the same truncation). The template is not valid code. `TraceLesson.tsx` line 228 only shows the template card when `!def`, so I believe it is not visible on this lesson today (Unverified: I did not render the page).
- Evidence: `sed -n 477p src/data/curriculum.ts` output above.
- Proposed fix: restore the full template, for example `lo, hi = 0, n  # answer in [lo, hi]\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if ok(mid): hi = mid\n    else: lo = mid + 1\nreturn lo`.
- Status: open

### F8 (C1, Minor) Curriculum complexity chip uses undefined `N` and `ok`
- Where: `curriculum.ts` `complexity`, shown as a chip by `LessonLayout.tsx` line 47
- Lesson says: "O(log N) x cost of ok."
- Problem: the rest of the lesson uses `n` (items) and never defines `ok`; the code panel names the check `hours <= h`. `N` for answer search means the size of the value range (max(piles) here), not the number of items, which is a different variable from the array variant. The cost claim itself is correct.
- Evidence: cp-algorithms: "h approx log_2(R-L) in O(log n)" with R-L the range being searched; Wikipedia: worst case "floor(log2(n) + 1) iterations of the comparison loop".
- Proposed fix: "O(log n) for a sorted array; O(log(range) x cost of the check) when searching on the answer."
- Status: open

### F9 (C5, Minor) Analogy does not map `lo`, `hi`, the missing-target case or the written-down array
- Where: `explain.ts` field `analogy`
- Lesson says: "I'm thinking of a number from 1 to 100, and I will only answer 'higher' or 'lower'... Binary search is this exact game, played on a sorted array, where comparing with the middle item is the 'higher or lower' answer."
- Problem: see the mapping table in C5 below. The game has no "target is absent" ending (the secret number always exists), no analogue for `lo`/`hi` beyond "numbers you have ruled out", and the host also has a third answer ("correct") that the lesson text does not mention. The game is in fact search on the answer space (numbers 1..100 are values, not stored items), which is a good bridge to the extra card but is described as "played on a sorted array".
- Evidence: reading the card against how-steps 1-4.
- Proposed fix: one added sentence: "(If you are told 'higher' and no numbers are left, the number was never there.)" and say the numbers 1..100 are like the positions or values in the array.
- Status: open

### F10 (C1, Minor) No mid-overflow note (nothing wrong in Python, but LeetCode users write C++/Java)
- Where: `model.ts` `code` (both panels), `explain.ts` pitfalls
- Lesson says: `mid = (lo + hi) // 2`
- Problem: correct in Python (unbounded ints). Not mentioned that in fixed-width integer languages `lo + hi` can overflow and `lo + (hi - lo) // 2` is the safe form. For the ten listed problems the constraints keep `lo + hi` under 2^31 (largest: LC 875 piles up to 1e9, `hi` up to 1e9, so `lo + hi` is up to 2e9 < 2147483647), so this is a general-knowledge omission, not a bug for these rows.
- Evidence: Wikipedia Binary search: "If L and R are nonnegative, this can be avoided by calculating the midpoint as L + (R - L)/2". cp-algorithms: "m = l + (r - l) / 2 which always works for positive integer l and r".
- Proposed fix: optional one-line pitfall: "In C++ or Java write `mid = lo + (hi - lo) // 2` so lo + hi cannot overflow (Python does not need it)."
- Status: open

### F11 (C3, Minor) By-hand list is not one of the visualization inputs, and every range in it is odd
- Where: `explain.ts` field `example`; `model.ts` `ARRAY`
- Lesson says: "The list is `[1, 3, 6, 8, 9, 12, 15]`, indices 0 to 6."
- Problem: no contradiction (table verified, see below), but the visualization uses `[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]` so the learner cannot check one against the other, and all three ranges in the table have an odd number of items (7, 3, 1), so the rounding of `mid` (floor) on an even range is never shown. The first preset (23) in the visualization does hit an even range (10 items, mid index 4).
- Evidence: recomputation below.
- Proposed fix: either use the visualization's array for the by-hand example, or add one phrase in how step 2: "the middle item (if there are two middle items, take the left one)".
- Status: open

### F12 (C4, Minor) Row order does not rise in difficulty: 162 (Medium) is after 4 (Hard)
- Where: `curriculum.ts` `problems` order
- Lesson says: order 704 E, 74 M, 33 M, 153 M, 34 M, 875 M, 1011 M, 410 H, 4 H, 162 M.
- Problem: README asks the list to rise from easy to hard. 162 is a standard Medium that is easier than 410 and 4. Moving it next to 153 would also group the "no sorted order, discard by local rule" problems.
- Evidence: snapshot difficulties in `docs/content-review/lc-snapshot.json`; LeetCode statements.
- Proposed fix: order 704, 74, 34, 33, 153, 162, 875, 1011, 410, 4.
- Status: open

### F13 (C4, Minor) Lower/upper-bound variants are only a table row; the lesson never teaches the first-true / last-true loop on arrays
- Where: `curriculum.ts` row 34 `how`: "Two binary searches: lower bound and upper bound."
- Problem: the row is true (standard solution, see C4 table), but the lesson's code panels teach exact match (panel 1) and first-true on an answer range (panel 2); it never says that panel 2's loop is "lower bound" and that LC 34 is panel 2 applied to an array index (`a[mid] >= target` first-true; upper bound is first-true of `a[mid] > target`). A learner who only read the lesson meets "lower bound" for the first time in the table. Duplicates (LC 34 allows them, LC 704 does not) are never mentioned in the lesson.
- Evidence: LeetCode 34 statement: "nums sorted in non-decreasing order"; Python docs `bisect_left` "Locate the insertion point for x in a to maintain sorted order... If x is already present in a, the insertion point will be before (to the left of) any existing entries"; `bisect_right` "returns an insertion point which comes after".
- Proposed fix: add one sentence in the `extra` card or pitfalls: "The `lo < hi` loop finds the first position where a condition becomes true. On an array that is 'lower bound' (first `a[i] >= target`); LC 34 runs it twice."
- Status: open

### F14 (C4, Minor) Row 410 uses the old variable `m`; current statement says `k`
- Where: `curriculum.ts` row 410 `how`: "Search the max sum; greedy count of subarrays <= m."
- Problem: the current LeetCode statement names the number of pieces `k` ("split nums into k non-empty subarrays"). `m` is the older name; a learner opening the problem will not find `m`. The technique claim itself is right (binary search on the largest allowed sum, greedy pieces count, feasible if count <= k, which is monotone). Also unstated: bounds are `lo = max(nums)`, `hi = sum(nums)` (lo = 1 would let a single element exceed the cap).
- Evidence: LeetCode 410 statement (GraphQL, loaded): "split nums into k non-empty subarrays such that the largest sum of any subarray is minimized".
- Proposed fix: "Binary search the largest allowed sum (between max(nums) and sum(nums)); greedy count of pieces, feasible if it is <= k."
- Status: open

### F15 (C5, Minor) Newcomer cannot compute `mid` for an even range from the how-steps
- Where: `explain.ts` field `how.steps[1]`
- Lesson says: "Look at the middle item, called `mid`."
- Problem: the formula and its rounding (`(lo + hi) // 2`, floor) appear only in the code panel and the trace messages, after the how card. For a range of even length the learner cannot predict which of the two middle items is `mid`. First two rows of the by-hand example are predictable (odd ranges), so the C5 "predict first two rows" test passes, but the first preset (target 23) is not predictable from how alone.
- Evidence: model run, target 23: first probe is index 4 of `[0..9]` (value 16) (command below).
- Proposed fix: step 2: "Look at the middle item, `mid = (lo + hi) // 2` (round down when two items tie for middle)."
- Status: open

### F16 (C1, Minor) Idea sentence ignores the equal case
- Where: `explain.ts` field `idea.intro`
- Lesson says: "A single look at the middle item tells you which half the answer cannot be in, so you can ignore that half completely."
- Problem: when the middle item equals the target, it tells you the answer is the middle item (neither half). Harmless for a first sentence, and how step 3 covers it. Wording nit only.
- Evidence: how step 3.
- Proposed fix: "A single look at the middle item either finds the target or tells you which half it cannot be in".
- Status: open

### F17 (C4, Minor) Row 74 `how` uses `n` without saying it is the number of columns
- Where: `curriculum.ts` row 74 `how`: "mid -> (mid//n, mid%n)".
- Problem: correct for LC 74 where `n` is the number of columns (statement: `m x n` matrix, `n == matrix[i].length`), but the lesson uses `n` for the item count everywhere else. Minor ambiguity.
- Evidence: LeetCode 74 statement: "m == matrix.length, n == matrix[i].length".
- Proposed fix: "Treat the m x n matrix as a flattened sorted array of m*n items; item `i` is at row `i // n`, column `i % n` (n = columns)."
- Status: open

## C3 by-hand table recomputation
Command: `python3 -I /tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/bs/t.py` (the lesson's code panel 1 verbatim, with a trace list, plus panel 2 and brute force). Output for the by-hand list:

```
by hand 4 [(3, 8, 0, 6), (5, 12, 4, 6), (4, 9, 4, 4)]    # (mid index, value, lo, hi) per look, result index 4
```

| Look | Lesson: index | value | lo..hi at that look | Recomputed | Match |
|---|---|---|---|---|---|
| 1 | 3, "middle of 0 to 6" | 8 | 0..6 | mid 3, value 8, 8 < 9 so lo = 4 | yes |
| 2 | 5, "middle of 4 to 6" | 12 | 4..6 | mid 5, value 12, 12 > 9 so hi = 4 | yes |
| 3 | 4 | 9 | 4..4 | mid 4, value 9, found | yes |

"What is left" cells: after look 1 indices 4..6 = 9, 12, 15 (yes); after look 2 index 4 only = 9 (yes). Last row is the answer (index 4, value 9), after 3 looks (yes). "Scanning from the left would look at five items": index of 9 is 4, so 5 items (yes). Technique check: the table needs binary search (a sorted list is given, halving shows). No row differs.

Visualization presets and custom inputs (panel 1 on `ARRAY = [2,5,8,12,16,23,38,56,72,91]`, probes counted):

```
23 -> idx 5 (list.index 5), 3 probes       91 -> idx 9 (9), 4 probes
2  -> idx 0 (0), 3 probes                  7  -> -1 (-1), 3 probes
```
Also asserted for every target 0..99: `search(A, t) == (A.index(t) if t in A else -1)` (no assertion error). The model's own `verify` compares to `A.indexOf`, consistent.

Panel 2 on `piles = [3,6,7,11]`, hours table (k, hours) = (1,27) (2,15) (3,10) (4,8) (5,8) (6,6) (7,5) (8,5) (9,5) (10,5) (11,4):

| Preset | Lesson answer (model) | Panel 2 | Brute force |
|---|---|---|---|
| h = 8 | 4 | 4 | 4 |
| h = 5 | 7 | 7 | 7 |
| h = 4 | 11 | 11 | 11 |

Asserted for every custom h in 4..30: `min_speed(P, h)` equals brute force (no assertion error). LeetCode's own examples run through panel 2: `[30,11,23,4,20]`, h=5 gives 30 (expected 30); h=6 gives 23 (expected 23); `[3,6,7,11]`, h=8 gives 4 (expected 4).

Extra card claim "no, no, no, yes, yes, yes": with h = 8 the verdicts for k = 1..11 are no, no, no, yes (8 <= 8) and yes onward; "if the answer is yes at speed 5, it is also yes at 6, 7 and 8" (hours 8, 6, 5, 5): correct.

Variant labels and presets: "Sorted array, LC 704" and "Search on the answer, LC 875" refer to correct problems (704 Binary Search; 875 Koko Eating Bananas). Preset labels "23", "91 (last)", "2 (first)", "7 (missing)" match the model (idx 5, 9, 0, -1). The custom range label "type h (4 to 30)" matches the clamp `Math.max(4, Math.min(30, custom))` and LC 875's `piles.length <= h` (4 piles). `watch.notice` words vs legend: "blue bracket" (`.array-strip__window` is `var(--blue)`), "orange cell" (`.array-strip__cell--hot` is `var(--orange)`), legend labels are "In range", "Checked (mid)", "Ruled out", "Answer": colour words are in `ArrayStrip.css`, not in the legend; no mismatch, but the notice never uses the legend's names. The "at least half" claim in the same notice is wrong for variant 2 (F2).

Number-of-steps claims (command: probes of `search` on `range(n)` for every target -1..n, worst case):

```
n=1:1  2:2  3:2  7:3  10:4  100:7  1000:10  10000:14  1000000:20     (all equal ceil(log2(n+1)))
```
Lesson: "Seven guesses are always enough for 100 numbers" (7: yes), "with a million items, about 20 looks" (20: yes), GrowthChart `TABLE` [10,4] [100,7] [1000,10] [10000,14] [1000000,20] (all yes), chart formula `Math.ceil(Math.log2(n + 1))` equals `floor(log2 n) + 1`, the worst-case count. Wikipedia: "binary search makes floor(log2(n) + 1) iterations of the comparison loop". Bullinaria p24: "log2 1000000 is approximately 20, so ... only 20 iterations are needed in the worst case".

Bullinaria's pseudocode (p23) uses `while left < right` and `right = mid` plus a final `a[left] == x` check: a third convention. The lesson's panel 1 (`<=`, `mid +/- 1`, early return) is also correct; I checked all three agree on results and note only that two conventions coexist in the lesson (panel 1 and 2), each consistent with its own trace lines (see C5).

## C4 LeetCode table
All identities pre-verified (snapshot). Statements loaded via GraphQL, no premium rows. Each problem appears in only one topic in curriculum.ts (checked all categories), so no cross-topic duplicates.

| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 704 | Binary Search | good | Baseline; statement "You must write an algorithm with O(log n) runtime complexity". Unique ints. Matches variant 1. |
| 74 | Search a 2D Matrix | good | Standard solution is binary search on the flattened `m*n` index (rows sorted and each row starts above previous row's end). `n` undefined in `how` (F17). |
| 33 | Search in Rotated Sorted Array | good | "One half is always sorted" is the standard idea; values distinct (statement). Not a monotone predicate (see F1). |
| 153 | Find Minimum in Rotated Sorted Array | good | `nums[mid] > nums[hi]` -> `lo = mid + 1` else `hi = mid` is the first-true loop of panel 2. Never linked in the lesson (F13). |
| 34 | Find First and Last Position of Element in Sorted Array | good | Two bound searches is the standard; duplicates allowed (non-decreasing). Lower/upper bound not taught in the lesson (F13). |
| 875 | Koko Eating Bananas | good | Matches variant 2, panel 2 and the model exactly; `piles.length <= h` matches the 4..30 range. |
| 1011 | Capacity To Ship Packages Within D Days | good | Binary search capacity, greedy day count. Bounds `max(weights)..sum(weights)`, not `1..max`, not stated anywhere. |
| 410 | Split Array Largest Sum | good | Standard binary-search-on-the-answer plus greedy (DP is the other standard). `m` vs `k` (F14). |
| 4 | Median of Two Sorted Arrays | good | Partition-point binary search on the shorter array is the O(log(m+n)) standard. A different kind of search (over a cut position with a cross-array condition), not the lesson's two loops; fine as the Hard capstone, but nothing in the lesson prepares it. |
| 162 | Find Peak Element | good | Standard O(log n) binary search by slope; non-sorted array (F1). Misplaced after two Hards (F12). |

Coverage of variants: exact match (704), 2D index mapping (74), rotated (33, 153), bounds (34), answer-space (875, 1011, 410), partition (4), local-property (162). Missing, if wanted: a plain first-true on a sorted array with duplicates beyond 34 (for example LC 35 Search Insert Position, Easy) as the easy stepping stone to panel 2; not a defect.

LC numbers quoted in lesson text and labels: `index.ts` "LC 704" and "LC 875", `model.ts` comment "LC 875 (Koko Eating Bananas)", `patterns.ts` "704. Binary Search" and "875. Koko Eating Bananas": all correct.

## C5 consistency notes

Analogy mapping (guessing game -> binary search):

| Game element | Concept element | Notes |
|---|---|---|
| "a number from 1 to 100" | the sorted array / the range of candidates | the secret is always present |
| the secret number | the target | no game counterpart for "target missing" (F9) |
| "higher" / "lower" | `a[mid] < target` / `a[mid] > target` | stated in the card |
| "correct" | `a[mid] == target` | third answer not stated in the card |
| your guess "50" | `mid` | yes |
| "ruled out 50 numbers at once" | `lo = mid + 1` / `hi = mid - 1` | yes |
| (none) | `lo`, `hi` markers | not mapped; "keep going with the middle of what is left" implies them |
| (none) | sorted order requirement | game has numbers in order implicitly |

Idea -> how -> code (panel 1). Code lines are 0-based in `model.ts` `line` fields (checked: init line 1, mid line 3, `==` line 4, return line 5, `<` line 6, `lo =` line 7, `hi =` line 9, `return -1` line 10).

| How step | Code panel 1 | Trace kind |
|---|---|---|
| 1 keep `lo`, `hi` around everything | `lo, hi = 0, len(a) - 1` | init |
| 2 look at `mid` | `mid = (lo + hi) // 2` | mid |
| 3 equal / smaller / larger | `if a[mid] == target` / `if a[mid] < target: lo = mid + 1` / `else: hi = mid - 1` | compare, found / right / left |
| 4 repeat; `lo` past `hi` means absent | `while lo <= hi` / `return -1` | missing |

Steps 1-4 reproduce the by-hand table exactly (run above). They do not map onto panel 2: no step covers `hi = mid`, `while lo < hi`, or the stop condition `lo == hi` (F3). Panel 2 to trace: line 1 init, 3 mid, 4 hours, 5 `hours <= h` hints, 6 `hi = mid`, 8 `lo = mid + 1`, 9 `return lo`: consistent.

Invariants: panel 1 "if the target exists, its index is inside the bracket": holds after each update (checked on all 0..99 targets). Panel 2 "the smallest working speed is inside the bracket": holds given `hi = max(piles)` always works; true for all h >= 4 (the custom range).

Contradictions found: `how` step 3-4 vs panel 2 (F3); `pitfalls[1]` vs panel 2 (F4); `watch.notice` "at least half" vs variant 2 (F2); `limits` "only works if sorted" vs rows 33, 153, 162 (F1). `when` ("The data is sorted, ... or it asks for the smallest or largest value that satisfies a condition") is consistent with the `extra` card but omits "monotone condition" (included in F1/F3). Term use is otherwise consistent (`lo`, `hi`, `mid`, "bracket", "range" in trace messages; "candidates left" stat equals `hi - lo + 1`).

Visualization vs code: array status label `a[lo..hi]` and `lo <= hi` check agree; answer variant maps k to cell index k-1 (`lo: lo - 1`), status label `k in [lo+1, hi+1]` converts back correctly; `done` highlights `i === step.lo` (the answer); after `missing`, all cells dim (range empty), consistent with the message.

## Unverified claims
- Whether the curriculum `template` truncation (F7) is visible to learners: `TraceLesson.tsx` line 228 suggests the template card is not shown when the lesson has a definition, but I did not render the page or trace what `def` is.
- Rendered page at https://dsa.yurinnick.dev/topics/binary-search: returned HTTP 200, but I reviewed source files only, so layout, order of cards and colours as shown to the learner are unchecked (colour names checked in `ArrayStrip.css` only).
- LeetCode editorials and discuss pages were not loaded; "standard or intended solution" for rows 74, 33, 153, 34, 1011, 410, 4, 162 rests on the problem statements' complexity requirements plus my own knowledge, not on a fetched editorial. The statements do require O(log n) for 704, 34, 4 ("The overall run time complexity should be O(log (m+n))"), and 162 ("You must write an algorithm that runs in O(log n) time").
- I did not run the React components (visual rendering, interaction); trace data and code were checked by re-implementing the lesson's algorithms in Python from `model.ts`, not by executing the TypeScript. The Python re-implementation reproduces the same hours table and answers that `model.ts` computes (formulae are identical), but the exact trace messages were not diffed.

## Resolution
- F1 fixed: `limits` card reworded ("needs one safe look": yes/no question that flips once, sorted array the common case, rotated/peak rules noted); curriculum `core` and `when` reworded; row notes for 33, 153, 162 made consistent.
- F2 fixed: `watch.notice` now says the bracket shrinks to about half its size.
- F3 fixed: `extra` card gained two paragraphs (first-true loop `lo < hi` / `hi = mid`, bounds, definition of "first true", cost log(range) x one check); `when` names "minimize the maximum / maximize the minimum". Full how-steps and example for the answer tab are in the TODO file.
- F4 fixed: pitfall now scopes the "loop forever" warning to `lo <= hi` and points to `lo < hi` when keeping `mid`.
- F5 fixed: random-access precondition added to `limits`.
- F6 fixed: `preamble: ['from math import ceil']` on the answer panel.
- F7 fixed: complete `template` in curriculum JSON.
- F8 fixed: complexity chip reworded without `N` and `ok`.
- F9 fixed: analogy says numbers are the positions and covers the missing-target case.
- F10 fixed: overflow pitfall added.
- F11 fixed: example intro notes the visualization uses a ten-item list; how step 2 gives the rounding rule.
- F12 fixed: rows reordered by difficulty (162 after 153, before the answer-space rows and Hards).
- F13 fixed: `extra` card links the first-true loop to lower bound, LC 34 and LC 35; rows 35, 34, 153 notes say so. Full teaching is TODO.
- F14 fixed: row 410 uses `k` and states bounds.
- F15 fixed: how step 2 gives `mid = (lo + hi) // 2` and rounding.
- F16 fixed: idea sentence covers the equal case.
- F17 fixed: row 74 note defines `n` as columns.
- Added Easy row LC 35 Search Insert Position (verified via LeetCode GraphQL: Easy, not premium).
