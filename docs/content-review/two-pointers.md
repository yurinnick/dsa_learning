# two-pointers: Two Pointers

Reviewed: 2026-11-29 · Commit: e72dc48 · Sources used (cited): USACO Guide "Two Pointers" https://usaco.guide/silver/two-pointers (HTTP 200); Wikipedia "Dutch national flag problem" https://en.wikipedia.org/wiki/Dutch_national_flag_problem (HTTP 200); LeetCode GraphQL `topicTags` for the 7 rows; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/tp/chk.py`, trace dump from the real model via a throwaway vitest file, deleted). The Bullinaria PDF does not cover this topic; not used. · Fetched, not cited: none. Failed: Wikipedia `Two-pointer_technique` returned 404 (do not use); cp-algorithms `others/ternary_search.html` 404 (guess, there is no cp-algorithms two-pointers page in the verified list).

## Scope contract
Title and subtitle: "Two Pointers" (no subtitle). `core` (curriculum, not displayed): "two indices move toward each other (or the same way) under an invariant that lets you discard candidates safely". `when` (not displayed): "sorted array or string, pair/triplet sums, in-place partition, palindrome checks". Displayed `explain.ts` `when`: "pairs (or triples) in a sorted list, or in a list you may sort first ... reverse something or check a palindrome from both ends". Displayed complexity chip: "O(n) after sorting."
Taught: opposite-end pointers (Two Sum II, LC 167), the discard argument for sorted pair sum, 3Sum (fix i, pair search, dedupe at i/l/r), Container With Most Water (move the shorter wall), predict-the-move decisions, brute-force verification.
Missing or only touched: same-direction pointers (write/read pointer, LC 283; slow/fast), in-place partition / three-region pointers (LC 75), palindrome check (LC 125, only a one-clause mention in `when`), trapping rain water (LC 42, row only), 3Sum time cost O(n^2), space O(1), "closest to the target" (named in `when`, no variant).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 2 | 4 |
| C2 Matches title | fail | 0 | 1 | 0 |
| C3 Example matches topic | pass | 0 | 0 | 0 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

(A finding is counted under its primary check. C1 Minors include one Data hygiene item.)

## Findings

### F1 (primary C1, also C5; Major) `limits` says the method "only works if" the list is sorted, but one of the three tabs needs no sorting
- Where: `explain.ts` `limits` (title and body); also `idea.intro` "They start at the two ends of a sorted list".
- Lesson says: title "It only works if" ... "Order tells you which pointer to move. On an unsorted list a too-small sum says nothing about which side to drop, so the method fails."
- Problem: true for pair sum and 3Sum (3Sum sorts first), false for Container With Most Water, which the same page teaches as a tab and which `when` itself says needs "no sorting" ("there the values are wall heights and need no sorting"). The `limits` title is the general claim "only works if" and then states only the sorted-sum reason; a learner leaves believing two pointers always requires sorted input. The real precondition is a monotonic discard argument: for sums it comes from sorted order, for water from "width shrinks while height is capped by the shorter wall". `why` has the "(or the width only shrinks)" hint but `limits` contradicts it.
- Evidence: ran `python3 -I chk.py`: the lesson's water panel on unsorted `[1,8,6,2,5,4,8,3,7]` returns 49 = brute force; 20000 random unsorted inputs, 0 mismatches. The sum panel on unsorted `[8,1,6,3,4,11]`, target 10 returns `[]` although 4+6 exists (so the sorted precondition is real for sums). USACO https://usaco.guide/silver/two-pointers: "The \"Opposite Ends\" method allows us to find the target pair in linear time if the array is sorted."
- Proposed fix: retitle `limits` "When it works" and write: "For pair sums the list must be sorted: order is what tells you which pointer to move, and on an unsorted list a too-small sum says nothing about which side to drop. (Sort first, which costs O(n log n) and scrambles the original positions, or use a hash map.) Container With Most Water needs no sorting: moving the shorter wall is safe because the width only shrinks and the shorter wall caps the height." Change `idea.intro` to "...for the sum problems they start at the two ends of a sorted list".
- Status: open

### F2 (primary C2, Major) Same-direction pointers (half of the topic by `core`, two of seven LeetCode rows) are neither taught nor scoped out
- Where: `curriculum.ts` `core` ("or the same way") and rows 283 ("Same-direction pointers: the write pointer collects non-zeros.") and 75 (three regions); `explain.ts` `idea.title`, `idea.intro`, `when`; `index.ts` variants (`sum`, `triple`, `water`, all opposite-end).
- Lesson says: "Start at both ends and only ever move inward"; `when`: "reverse something or check a palindrome from both ends".
- Problem: the displayed title "Two Pointers" is the name of the whole technique. The lesson teaches only the opposite-end family and never says another family (a read/write pointer that moves the same way, used for Move Zeroes and Sort Colors, which the displayed LeetCode table lists) exists. Under the README scope contract a concept named in the title that is not taught or scoped out is a Major. The USACO Guide treats the same-direction variant as one of "two common variations", and files it as Sliding Window, so the omission is defensible only if stated (this site has a separate sliding-window lesson).
- Evidence: `index.ts` variants; `grep -n -i "same direction\|write pointer\|slow\|fast" src/lessons/two-pointers/*` returns nothing. USACO https://usaco.guide/silver/two-pointers: "There are two common variations: Two pointers starting at different ends of the array and moving towards each other. Two pointers moving in the same direction at different speeds. This variation is known as the Sliding Window algorithm." Wikipedia Dutch national flag https://en.wikipedia.org/wiki/Dutch_national_flag_problem: "arrange them such that all balls of the same colors are together" (LC 75 is a three-region partition, three markers, not two).
- Proposed fix: add one sentence to `extra` or `limits`: "This lesson animates pointers that start at opposite ends. Pointers that move the same way (a slow write pointer behind a fast read pointer, as in Move Zeroes, LC 283; Sort Colors, LC 75, uses three markers) rely on the same idea of a settled region behind a pointer; the Sliding Window lesson covers the window version." Or add a same-direction variant (remove duplicates / move zeroes). Also drop "in-place partition" from `when`/`core` or teach it.
- Status: open

### F3 (primary C1, Major) Cost claims never cover 3Sum (O(n^2)) or the sort (O(n log n)); the "work grows with the list" sentence and the chip imply linear for the whole lesson
- Where: `explain.ts` `extra.body[0]`, `limits.body`; curriculum `complexity` chip "O(n) after sorting."
- Lesson says: "Each step moves one pointer ... In short: the work grows in step with the list, not with its square." and "Sorting first costs extra time"; chip: "O(n) after sorting."
- Problem: the sentence is the lesson's only cost statement and is placed right before the sentence introducing the 3Sum tab ("3Sum fixes one item `i` and runs this same pair search on the items after it"). 3Sum is n pair-searches of O(n), so O(n^2) after the sort; the lesson never says so, and the 3Sum tab's stats ("ALL TRIPLES WOULD BE" = C(n,3)) show a saving without stating the cost. The chip "O(n) after sorting" is true only for the single pass over sorted data, hides that sorting is O(n log n) so an unsorted pair sum is O(n log n) overall, and omits O(1) extra space. The sort cost O(n log n) appears only in the pitfall.
- Evidence: 3Sum preset `many duplicates` (n=7): trace dump shows 9 sums, bounded by about n per i, i.e. n*(n-1) in the worst case; USACO https://usaco.guide/silver/two-pointers: "Instead of checking every possible pair (which would take O(N^2) time), we use the sorted property to narrow down the search space in a single pass" and "We can start by sorting the array" (so the pass is linear, the sort comes first).
- Proposed fix: `extra.body[0]` append: "On a sorted list one pass is O(n) time and O(1) extra space; sorting first costs O(n log n). 3Sum repeats that pass once per i, so O(n^2) overall, against O(n^3) for all triples." Chip: "O(n) pass on sorted input; O(n log n) with the sort; 3Sum O(n^2); O(1) space."
- Status: open

### F4 (primary C1, Minor) `watch.notice`: ruled-out cells "never come back" is false on the 3Sum tab
- Where: `explain.ts` `watch.notice`.
- Lesson says: "the cells outside it turn grey as \"ruled out\" and never come back."
- Problem: in 3Sum each new `i` resets `l = i + 1` and `r = n - 1`, so cells that were grey (for example the right-hand cells after a finished i) are back "in play" for the next i. True per fixed i only.
- Evidence: dump of preset `many duplicates`: step `shrinkR` has l=5, r=5, then step `fix` for i=1 has l=2, r=6 (range grows back from 1 to 5 cells).
- Proposed fix: "...turn grey as \"ruled out\" and never come back (on 3Sum, that holds for one fixed `i`; a new `i` starts a fresh search)."
- Status: open

### F5 (primary C1, Minor) 3Sum trace message "Moving only one pointer would just make the sum nonzero" is false when values repeat
- Where: `model.ts` `traceTriples`, step kind `shrinkR` message.
- Lesson says: "Move r to 5 as well. Moving only one pointer would just make the sum nonzero."
- Problem: with duplicate values, moving one pointer to an equal value keeps the sum at 0 (it records the same triple again), which is exactly what the `skipL`/`skipR` steps right after it handle. The shown preset `many duplicates` displays the contradiction (shrinkR at l=3,r=5 then `skipL` "a[3] repeats the value just used").
- Evidence: dump above; `chk.py`: `[-2,0,0,2,2]` sums to zero for l on either 0 and moving only l by one index leaves sum 0.
- Proposed fix: "Move r as well: with i and l changed, the old r cannot pair with anything new (a repeated value is handled by the skips below)." Or "Moving only one pointer would either change the sum or just repeat this triple."
- Status: open

### F6 (primary C1, Minor) Stat "CANDIDATES LEFT" counts cells, not candidate pairs, and shows 1 when the status says no pair is left
- Where: `model.ts` `left`, `sumModel` stats; status label.
- Lesson says: stat "CANDIDATES LEFT" = `r - l + 1`; the status line at the same moment says "no pair left in range".
- Problem: with l == r the stat reads 1 (and for the one-element preset also 1 with "ALL PAIRS WOULD BE 0") while no pair remains. Next to "ALL PAIRS WOULD BE" the learner reads it as pairs.
- Evidence: dump: preset `target 100 (no pair)` final stats `CANDIDATES LEFT 1`; preset `one element` `CANDIDATES LEFT 1`, `ALL PAIRS WOULD BE 0`.
- Proposed fix: rename to "ITEMS IN PLAY" or compute pairs left (`C(r-l+1, 2)`).
- Status: open

### F7 (Data hygiene, counted C1 Minor) `template` is truncated
- Where: `curriculum.ts` `two-pointers.template` = `"l, r = 0, len(a) - 1\nwhile l "` (not displayed on this lesson).
- Problem: cut at the first `<` (likely HTML-stripped), so the scope-contract template is unreadable.
- Evidence: line 170 of the file.
- Proposed fix: `"l, r = 0, len(a) - 1\nwhile l < r:\n    ...\n    if too_small: l += 1\n    else: r -= 1"`.
- Status: open

### F8 (primary C5, Minor) The how-steps teach only Two Sum; the discard reason for water is not in the explainer and `why` overclaims for water
- Where: `explain.ts` `how.steps`, `extra.body[1]`; `copy.tsx` `why`.
- Lesson says: how-step 1 "Make sure the list is sorted ..."; extra: "Container With Most Water moves the shorter of two walls inward, because the shorter wall limits the water however far away the other one is."; why: "no pair involving the dropped index can succeed, so ruling it out loses nothing."
- Problem: (a) steps 1-6 are for the sum tab (sorted, `s`, `target`); the water tab (compare heights, record the area, move the shorter) and 3Sum tab have no step list, though two of three tabs are about them; (b) the water sentence says why the shorter wall limits the area, not why discarding it is safe (every container keeping that wall is narrower and no taller than the one just measured); that argument exists only in the trace message; (c) `why` says no pair with the dropped index "can succeed": for water the pairs still exist, they just cannot beat the area already recorded, so "succeed" needs "beat the best so far"; (d) `why` says "about 2n pointer moves" while `extra` says the pointers travel "at most the length of the list in total" (n-1 moves; 2n is a loose bound that reads as a contradiction).
- Evidence: reading `how.steps[0..5]` against the three `build` functions; run: classic water trace has 8 moves for n=9.
- Proposed fix: `extra.body[1]`: "...moves the shorter wall inward: a container that keeps the shorter wall but moves the other side in is narrower and still capped by that wall, so it cannot beat the area just measured." `why`: "no pair involving the dropped index can succeed (or, for water, beat the best so far) ... at most n moves instead of n(n-1)/2 pair checks."
- Status: open

### F9 (primary C5, Minor) Analogy covers pair sum only
- Where: `explain.ts` `analogy`.
- Problem: the gifts-on-a-shelf analogy maps to the sum tab only (see table below). Nothing maps to 3Sum's fixed i or to walls and width; a newcomer cannot predict the first water move (shorter wall) from analogy plus how-steps. Acceptable, but say so.
- Proposed fix: one sentence "This picture is for the sum tab; the other tabs change the rule for which pointer moves."
- Status: open

### F10 (primary C4, Minor) Row order is not easy-to-hard; some notes thin
- Where: `curriculum.ts` rows order 125 Easy, 167 Med, 15 Med, 11 Med, 42 Hard, 283 Easy, 75 Med.
- Problem: Easy 283 comes after Hard 42; the same-direction rows are appended after the Hard one. Row 167 does not say the answer is 1-indexed while the lesson returns 0-indexed `[l, r]`, and that the problem guarantees one solution and O(1) space (why a hash map is not the intended answer). Row 75 "low, mid, high pointers" is three markers, not two (it fits the topic by LeetCode tag, but the lesson does not teach it). Row 42 "the lower side is bounded by its own max, so process it" is vague: say "if leftMax < rightMax, the water at l is fixed by leftMax (a taller wall exists on the right), so settle l and move it".
- Evidence: LeetCode GraphQL topicTags (below); `curriculum.ts` lines 164-231.
- Proposed fix: order 125, 283, 167, 75, 15, 11, 42 (or 125, 283, 167, 15, 11, 75, 42); sharpen notes as above.
- Status: open

### F11 (primary C4, Minor) Rows 283/75/125 depend on material the lesson does not teach (see F2)
- Where: rows 125, 283, 75.
- Problem: fit of the problem to the topic is good (all tagged Two Pointers), but 2 of 7 displayed rows are same-direction/partition and 125 needs the skip-non-alphanumeric loop; the lesson has no tab that previews them. Recorded under C4 as the learner-facing consequence of F2.
- Proposed fix: resolved by F2.
- Status: open

### F12 (C1, Info) Pitfall "move the shorter wall, not the taller ... On a tie either is safe" is correct
- Evidence: `chk.py`: variant that moves the taller (or tied) wall right gives 8 on the classic input (true answer 49); variant that on a tie moves the left wall gives 0 mismatches in 20000 random arrays. Wording nit only: on a tie neither wall is "taller", the phrase "moving the taller wall" applies to unequal walls.
- Status: informational

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "1,000 items make about 500,000 pairs" | 1000*999/2 = 499,500 | OK |
| "Trying every pair would mean up to 15 sums" (6 items) | `itertools.combinations(a,2)` count | 15, OK |
| By-hand table, 5 rows, final pair indices 2 and 3 | `chk.py` | all 5 rows and the answer match |
| "Five sums instead of up to fifteen" | `chk.py` | 5 sums, OK |
| Pair-sum discard: "Even with the biggest item still available, the item `l` was on falls short" | 20000 random sorted arrays vs all-pairs brute force | 0 mismatches |
| Water: move the shorter wall | 20000 random arrays vs all-pairs | 0 mismatches |
| 3Sum dedupe at i, l and r | 20000 random arrays (incl. duplicates, length 0-10) vs set of sorted triples | 0 mismatches |
| "Checking only `i` still records `[-2, 0, 2]` twice on the duplicates input" | `tri_noLRskip([2,-4,0,2,-2,0,2])` | `[[-4,2,2],[-2,0,2],[-2,0,2]]`, OK |
| "compare `a[l]` with `a[l - 1]`" after l += 1 | code panel lines 17-20, random test | OK |
| Variant labels "LC 167", "LC 15", "LC 11" | `lc-snapshot.json`: 167 Two Sum II, 15 3Sum, 11 Container With Most Water | OK |
| Trace arithmetic ("Add the ends", "Add the three", "Width x lower wall = area") on all 12 presets | regex check of every step message against `vals`, `l`, `r`, `i` | 0 bad, `verify.ok` true for all 12 presets |
| Stats (sums checked, all pairs/triples) | model dump: C(8,2)=28, C(6,3)=20, C(7,3)=35, C(9,2)=36, C(7,2)=21, C(5,2)=10 | OK |
| Code-panel line indices (0-based) | read against the three code arrays: sum 1/3/5/7/9/10, water 1/4/5/7/9/10, 3Sum 1/5/6/8/10/12/14/15/16/18/20/21 | each points to the intended statement |
| Code panels run as shown | fresh `exec` with no imports; tier0 report has no row for two-pointers | no NameError, correct results (no code-panel finding) |
| `watch.notice` words "in play", "ruled out", labels `l`, `r`, `i` | model legends and `Visual.tsx` (`label: 'in play'`, legend `In play`, `Ruled out`) | OK |

## Features checked
- Predict-the-move decisions (`options`, `decision: true`) exist on all three tabs. Presets: 4 per tab, one-element/too-short edge cases handled (steps = 2 rounds fallback).
- "an extra pointer `i` stays put while `l` and `r` move" (3Sum): exists. "small number under `l`" = `tag`: exists.
- "Bar" view for water: exists (`bars`). No custom-input feature is promised.
- Not present: any same-direction demonstration, any O(n^2) or sort-cost display, palindrome or partition variant (F2, F3).

## Data hygiene (fields the learner does not see)
- `template` truncated at `while l ` (F7).
- `core` "(or the same way)" and `when` "in-place partition, palindrome checks" are not taught (F2).
- `visualization` "two colored pointers walking an array, with the discarded region greyed out" matches `Visual.tsx`.

## C3 by-hand table recomputation
Command: `python3 -I /tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/tp/chk.py` (panels exec'd verbatim; independent `itertools.combinations` brute force).
The by-hand example is its own input (`[1,3,4,6,8,11]`, target 10), not a preset; recomputed independently:
| l, r | pair | sum | compare | lesson | recomputed |
|---|---|---|---|---|---|
| 0, 5 | 1, 11 | 12 | big | 12, too big, r to 4 | same |
| 0, 4 | 1, 8 | 9 | small | 9, too small, l to 1 | same |
| 1, 4 | 3, 8 | 11 | big | 11, too big, r to 3 | same |
| 1, 3 | 3, 6 | 9 | small | 9, too small, l to 2 | same |
| 2, 3 | 4, 6 | 10 | equal | found, indices 2 and 3 | same; panel returns `[2, 3]` |
No row differs; last row is the answer; the table needs this technique (sorted, pairs). Presets: sum 26 -> `[2,7]`, 100 -> `[]`, -6 -> `[0,3]` (a[0]+a[3] = -6+0), `[5]` -> `[]`; water 49, 12, 20, 0; 3Sum `[[-1,-1,2],[-1,0,1]]`, `[[-4,2,2],[-2,0,2]]`, `[]`, `[]`; each equals the brute force, plus 20000 random trials per function (0 failures). Model `verify.ok` true for all 12 presets. Words in `watch.notice` exist in the legend.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 125 | Valid Palindrome | good | Opposite ends; tags Two Pointers, String. Easiest entry, but not previewed by any tab (F11). |
| 167 | Two Sum II - Input Array Is Sorted | good | The lesson's first tab; tags Array, Two Pointers, Binary Search. Note could add 1-indexed, one solution, O(1) space (F10). |
| 15 | 3Sum | good | Standard solution is sort + two pointers; tags Array, Two Pointers, Sorting. Note "skip duplicates at all three positions" is accurate (the third skip is implied by the other two, but harmless). |
| 11 | Container With Most Water | good | Standard solution; tags Array, Two Pointers, Greedy. Note "the only move that can improve area" is true. |
| 42 | Trapping Rain Water | good (hard) | Two-pointer is the O(1)-space standard (others: prefix/suffix max, monotonic stack); tags include Two Pointers, DP, Stack. Note vague (F10). Rating a Hard here is fine, but it is not the same discard argument as 11. |
| 283 | Move Zeroes | good | Read/write pointers; tags Array, Two Pointers; not taught (F2), Easy listed after Hard (F10). |
| 75 | Sort Colors | good | Dutch national flag; tags Array, Two Pointers, Sorting; three markers, not two (F10). |
Duplicates inside this topic: none. Each of the 7 `no` values appears once in `curriculum.ts` (grep). Premium: all `premium: false`, and the snapshot agrees. LC numbers quoted in lesson text and variant labels (167, 15, 11): correct; no other `LC <n>` in text. Coverage: opposite-end sum, triple, area, palindrome, trapping; same-direction (283, 75). Missing but common and a natural fit: 16 3Sum Closest (named in `when` as "closest to the target"), 26 Remove Duplicates from Sorted Array, 392 Is Subsequence.

## C5 consistency notes
Analogy mapping (gifts), sum tab only:
| Analogy element | Concept element |
|---|---|
| shelf sorted by price | sorted list |
| the 10 euros | `target` |
| cheapest in left hand / priciest in right | `a[l]`, `a[r]` |
| "too little" | `s < target` |
| put the cheap gift back, take the next | `l += 1` |
| "too much", put the pricey one back | `r -= 1` |
| two gifts total exactly 10 | `s == target`, return the pair |
| Not mapped: 3Sum's fixed `i`, walls and width, duplicates, sorting step, "hands meet" ending. |
Step-to-code mapping (sum tab): step 1 -> lines 1-2 (`l, r = 0, len(a)-1`; sorting is a precondition, not in the panel); step 2 -> `s = a[l] + a[r]` (line 3); step 3 -> `if s == target: return [l, r]`; steps 4-5 -> `l += 1` / `else r -= 1`; step 6 -> `while l < r` and `return []`. In order. For the water and 3Sum panels no how-steps exist (F8); their trace messages follow their panels (checked by line index above). Running the how-steps on the by-hand example reproduces the five rows. A newcomer can predict the first two sum rows after idea, analogy, how (12 then 9). For water, not from the text (F8, F9). `limits` vs `when` vs `idea` contradict each other on sorting (F1). Terms: "pointer" and "index" are defined in idea; "discard"/"ruled out" used consistently.

## Unverified claims
- "Trying every pair is slow: ..." and cost claims were verified by arithmetic only, not from a text source for the pointer-move bound; USACO page states the linear pass after sorting.
- LeetCode statements and editorials not fetched; fit judgements rest on `topicTags` (GraphQL, fetched) and the standard solutions I ran for 167, 15 and 11 only. 42, 283, 75, 125 fit judged from tags and known standard solutions; no run.
- Wikipedia "Two-pointer technique" does not exist at that URL (404); no second encyclopedic source for the technique was found, so the discard argument rests on my own brute-force runs plus the USACO page.

## Resolution
- F1 fixed: `limits` retitled "When it works", per tab (sums need sorted input, Most Water does not); `idea.intro` says "for the sum problems".
- F2 fixed/todo: one sentence says the lesson covers opposite-end pointers; `when`/`core` reworded; rows 283 and 75 removed; same-direction tab in TODO.
- F3 fixed: sort O(n log n), 3Sum O(n^2), O(1) space in `extra`; chip rewritten.
- F4 fixed: `watch.notice` qualifies "never come back" for 3Sum.
- F5 fixed: shrinkR message no longer claims the sum would change.
- F6 fixed: stat is now "PAIRS LEFT" (C(r-l+1, 2)), 0 when no pair remains.
- F7 fixed: complete `template`.
- F8 fixed/todo: water discard reason in how-step 5 and `extra`; `why` says "beat the best area so far" and "at most n moves"; full how-steps for other tabs in TODO.
- F9 fixed: analogy third paragraph covers Most Water; other tabs' analogies in TODO.
- F10 fixed: rows ordered Easy to Hard; notes for 167 and 42 strengthened; Easy row 344 Reverse String added (verified via GraphQL).
- F11 fixed: depended rows removed (see F2).
- F12 not an issue (informational, correct).
