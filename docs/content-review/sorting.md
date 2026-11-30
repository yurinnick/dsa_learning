# sorting: Sorting, Divide & Conquer, Quickselect, Counting

Reviewed: 2026-11-29 · Commit: d760258 · Sources used (cited): Bullinaria *Lecture Notes for DSA* Ch 9 (printed pages from the page footers): 9.3 lower bound p64-66, 9.8 stability p71, 9.12 Quicksort p75-79 (partition p77, complexity p78), 9.13 Mergesort p79-80 (merge, stability, complexity p80), 9.14 summary table p81, 9.16 Bin/Bucket/Radix p83-84 ; Wikipedia Quickselect https://en.wikipedia.org/wiki/Quickselect ; Wikipedia Counting sort https://en.wikipedia.org/wiki/Counting_sort ; Wikipedia Merge sort https://en.wikipedia.org/wiki/Merge_sort ; `docs/content-review/lc-snapshot.json` (identity, tags) ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/so/chk.py`, and a throwaway vitest dump of the real model to `.../so/dump.txt`, scratch test deleted). Fetched, not cited: none. Not read: LeetCode statements (only snapshot titles/tags); cp-algorithms (no quickselect page on the verified list).

## Scope contract
The title names four things: sorting, divide and conquer, quickselect, counting (sort). `when` adds: counting inversions, merging sorted structures, k-th element. `core` adds: bucket sort, "average O(n)" for quickselect. Chip: "merge sort O(n log n); quickselect O(n) average; counting O(n+k)."

Per-technique coverage (explainer = idea/analogy/how/when/limits/extra/example/watch; variant = trace tab with code panel; LC = only a curriculum row):
| Aspect | Sorting (comparison sort) | Divide and conquer | Quickselect | Counting sort |
|---|---|---|---|---|
| Taught by explainer | merge sort only (how[0-4], example, analogy, extra) | merge sort as the instance; the pattern "split, solve, combine" is never named or generalised | one sentence in idea.intro, one in limits (pivot, sorted input) | one sentence in idea.intro, one in limits, one in when |
| Taught by variant | Merge sort tab (4 presets) | same tab (recursion tree) | Quickselect tab (4 presets, custom k) | Counting sort tab (4 presets) |
| Definition / mechanism in explainer | yes (merge) | no named definition | no (partition, invariant, "recurse one side" only in `why` and step messages) | no (counts, running totals, backward fill only in step messages, panel comments, `why`) |
| Cost stated | chip O(n log n), extra gives 1,000 -> ~10,000 writes; space only "extra memory" (no O(n)) | none | chip "O(n) average"; worst case only as "quadratic"/"O(n^2)" in two pitfalls; no reason for O(n) | chip O(n+k); "memory and time grow with k" in pitfall 4 |
| Stability | stated (analogy, pitfall 1, step msg) | n/a | n/a | stated (pitfall 4, step msg, panel comment) |
| Precondition | none needed | none | k in 1..n | "whole numbers in a small known range" (limits); negative values not mentioned |
| Analogy | exam stacks (merge only) | no | no | no |
| By-hand example | merge of [3,6] and [1,8] | same | none | none |
| Only as LC rows | 912, 148, 315, 493 (also 912 can be quicksort/heap/counting) | 148, 315, 493 | 215 (also in heap lesson) | 164, 451 (bucket sort, not taught), 169 (Boyer-Moore, not taught) |
| Not taught at all | quicksort as a sort (only its partition inside quickselect), heap sort, Omega(n log n) lower bound, Hoare partition, three-way partition (named in a pitfall, not shown) | recurrence T(n)=2T(n/2)+O(n) | median-of-medians / introselect (fine to omit), why average O(n) | radix/bucket sort |

Missing or only touched: the lower bound Omega(n log n) (Bullinaria 9.3 p64-66), the divide-and-conquer pattern itself, quickselect mechanism and average-vs-worst reasoning in the explainer, counting-sort mechanism in the explainer, bucket/radix sort (named in `core` and used in LC 164/451), quicksort.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 4 |
| C2 Matches title | fail | 0 | 1 | 2 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | fail | 0 | 1 | 2 |

(Primary check only.) Tier 0 lint (`tier0-code-panels.md`) has no row for sorting; I confirmed by running all three panels verbatim in a fresh `python3 -I` namespace: no errors, no undefined names. All 12 presets verify (`verify.ok` true), every step `line` index is in range and points at the intended statement.

## Findings

### F1 (primary C2, also C5; Major) The explainer teaches only merge sort; quickselect and counting sort, two of the four named techniques, have no mechanism, analogy, how-steps or example outside the step messages
- Where: `explain.ts` `idea.intro`, `how` ("How merge sort works"), `analogy`, `example`, `extra`, `limits`, `watch`.
- Lesson says: how.title "How merge sort works"; idea.intro "This lesson also shows two cousins: quickselect, which finds the item that would sit at one chosen position without sorting everything, and counting sort, which never compares items at all."
- Problem: the title and subtitle name quickselect and counting; the learner gets one sentence each, plus two sentences in limits. What a pivot partition does, the invariant "everything left of the pivot is smaller", why only one side is kept, why the average is O(n) (n + n/2 + n/4 + ... = 2n) while the worst is O(n^2), and the three counting passes (count, running totals, backward fill) are never stated in the explainer. They live only in per-step messages, the `why` paragraph and panel comments. The "divide and conquer" part is likewise only an instance (merge sort) with no statement of the split/solve/combine pattern or the recurrence. The chip's "quickselect O(n) average" is the only place the average cost is claimed and it is never explained.
- Evidence: coverage table above; Bullinaria 9.12 p77: "moving all items with a smaller key than some given value into one sub-array ... is the standard Quicksort strategy", p78 worst case n(n+1)/2 and average O(n log n); Wikipedia Quickselect: "This reduces the average complexity from O(n log n) to O(n), with a worst case of O(n^2)."
- Proposed fix: add a short second and third how-block (or a tabbed how) for quickselect ("1 pick the last item as pivot; 2 sweep once, swapping smaller items to the front; 3 swap the pivot to the slot after them, it is now in its final place; 4 if that index is the target, stop, else repeat on the one side that holds the target. Each round touches about half the previous range on average, so about 2n comparisons in total; a pivot that removes one item each time gives n + (n-1) + ... = O(n^2)") and counting sort ("count each value; running totals tell where each value's block ends; fill the output from the back"). One sentence naming split, solve, combine under merge sort.
- Status: open

### F2 (primary C5, also C4; Major) The merge-sort tab is labelled "LC 912 / 315" and the pitfall mentions LC 315, but the code panel computes the total inversion count, which is not the LC 315 answer, and counts in the opposite direction
- Where: `index.ts` variant label "Merge sort, LC 912 / 315"; `model.ts` `MERGE_CODE` line 12; `copy.tsx` pitfalls[0]; `curriculum.ts` 315 note.
- Lesson says: label "Merge sort, LC 912 / 315"; panel `a[k] = right[j]; j += 1; inv += len(left) - i`, "returns the inversion count"; pitfall "it also stops ties from being counted as inversions in LC 315"; row note "Merge sort counting right-side elements jumped during merge".
- Problem: LC 315 asks for an array: for each element, how many smaller elements lie to its right. The panel adds one running total, credited when a right item is taken (the right item "jumps" over left items). LC 315 needs credit on the left element: when `left[i]` is written, add `j` (right items already taken, all strictly smaller because ties take left), and the original indices must travel with the values. A learner copying the panel for 315 gets a single number. Also the panel sorts in place and returns only `inv`, so for LC 912 it is not a solution as shown (the array is mutated, which is fine in Python, but the function never returns it).
- Evidence: `chk.py`: panel on the LC 315 example `[5,2,6,1]` returns 4 (the sum of the answer `[2,1,1,0]`), not the array. Merge sort sorted output and total inversions match `sorted()` and an O(n^2) pair count on 4 presets plus 5,000 random arrays (len 0-12, values -5..8). `<=` vs `<`: on `[2,2,1]` `<=` gives 2 (brute force 2), `<` gives 3.
- Proposed fix: label "Merge sort, LC 912; inversions as in LC 315" and add one sentence to the how or the row note: "LC 315 wants a count per element: when you write `left[i]`, add `j` to that element's answer, and carry each item's original index." Or add a comment `# total inversions; LC 315 needs the count per element` on line 12.
- Status: open

### F3 (primary C1, also C5; Minor) Pitfall 3 implies `<` is the cause of the equal-items problem, and "Lomuto" is used without being defined
- Where: `copy.tsx` pitfalls[2]; `model.ts` QUICK_CODE.
- Lesson says: "Lomuto partition with `<` sends every item equal to the pivot to the same side, so an all-equal array also degrades to O(n^2)."
- Problem: true, but `<=` does the same (all equal items go to the other side). "Lomuto" is never defined for the learner; Hoare's scheme, which the Bullinaria notes use and which splits equal items between the sides, is not mentioned. A reader may conclude that switching to `<=` fixes it.
- Evidence: `chk.py`: all-equal `[4]*8`, rounds for k=1..8 with `<` = 8,7,6,5,4,3,2,1; with `<=` = 1,2,...,8 (still quadratic in total over the k range, the worst case just flips side). Wikipedia Quickselect pseudocode uses `if list[i] <= pivotValue` and says "This is known as the Lomuto partition scheme, which is simpler but less efficient than Hoare's original partition scheme." Bullinaria p77-78 partition stops markers at equal items on both sides.
- Proposed fix: "This simple one-pass partition (the Lomuto scheme) sends every item equal to the pivot to one side, whether you write `<` or `<=`, so an all-equal array degrades to O(n^2) too. A three-way partition (smaller, equal, larger) avoids it."
- Status: open

### F4 (C1, Minor) The `limits` sentence "already sorted input makes it crawl" depends on which k is asked
- Where: `explain.ts` `limits.body`; `copy.tsx` pitfalls[1].
- Lesson says: "If the pivot is always the last item, already sorted input makes it crawl, because each round rules out only one item." and "Try the sorted preset: each round places only the largest item."
- Problem: each round does rule out only one item, but how many rounds are needed depends on the target. Sorted ascending with k = 1 (target n-1) ends in 1 round; the preset uses k = 8 of 8 (target 0), the worst case. Text does not say the preset was chosen for the far target.
- Evidence: `chk.py` `rounds(range(8), k)`: k=8 -> 8 rounds, k=4 -> 4, k=1 -> 1. Bullinaria p77: "one should never simply choose the first or last key in the array as the pivot, because if the array is almost sorted already, that will lead to the particularly bad choice".
- Proposed fix: "...already sorted input makes it crawl when the target sits at the far end (k = n here)."
- Status: open

### F5 (C1, Minor) Space costs are not stated; the chip lists time only
- Where: `curriculum.ts` `complexity` (chip: "merge sort O(n log n); quickselect O(n) average; counting O(n+k)."); `explain.ts` `limits`.
- Lesson says: "Merge sort needs extra memory for the copies." and "memory and time grow with k, not just n".
- Problem: true and not wrong. Missing: O(n) auxiliary space for merge sort, O(1) extra (plus partition) for quickselect, O(n+k) space for counting sort. The chip omits the quickselect worst case O(n^2) and that merge sort's n log n holds in the worst case as well as average, which the summary table in the source makes explicit. Counting sort time O(n+k) is correct.
- Evidence: Wikipedia Merge sort: "Worst-case space complexity O(n) total with O(n) auxiliary"; Wikipedia Counting sort: "Worst-case performance O(n + k), where k is the range of the non-negative key values" and "Worst-case space complexity O(n + k)"; Wikipedia Quickselect infobox time O(n^2), average O(n), space O(1); Bullinaria p81 table: Mergesort O(n log n) worst and average, Stable yes.
- Proposed fix: chip "merge sort O(n log n) time, O(n) space; quickselect O(n) average, O(n^2) worst; counting O(n + k)".
- Status: open

### F6 (C1, Minor) Counting sort's precondition does not mention negative numbers, and the panel fails silently on them
- Where: `explain.ts` `limits.body`; `model.ts` `COUNT_CODE`.
- Lesson says: "Counting sort only works when values are whole numbers in a small known range." Panel comment: "every value is an int in 0..k".
- Problem: the statement is accurate, but a learner who has "whole numbers" in mind may try negatives (LC 912 allows them: tags include Counting Sort). In Python `count[-2]` indexes from the end, so the panel returns a wrong answer without an error. The offset trick (subtract the minimum) is not mentioned.
- Evidence: `chk.py`: `counting_sort([3,-2,1], 3)` returns `[1, -2, 3]` (no exception). Positive inputs: 4 presets and 5,000 random arrays (0..9) equal `sorted()`; index-tracking run on 2,000 arrays equals a stable sort of indices, so the stability claim holds.
- Proposed fix: limits: "...whole numbers from 0 up to a small k (for negatives, subtract the minimum first)."
- Status: open

### F7 (C1, Minor) Counting-sort "done" message says one pass over the input; the algorithm makes two
- Where: `model.ts` `countOf`, final `push` message (what the learner sees on the last step, every preset).
- Lesson says: "The work was one pass over the input plus one over the 6 buckets."
- Problem: the panel and the trace loop over the input twice (count at line 3, place at line 8) and over the buckets once; the status line itself labels "pass 3: place". Cost is still O(n + k).
- Evidence: step dump (`dump.txt`, count / Gaps step 19) vs `COUNT_CODE` lines 2-3 and 7-8; status labels "pass 1/2/3".
- Proposed fix: "The work was two passes over the input plus one over the 6 buckets: O(n + k)."
- Status: open

### F8 (C2, Minor) No statement of the comparison-sort lower bound, and divide and conquer is shown but not named as a pattern
- Where: `explain.ts` `idea`, `extra`.
- Lesson says: "Comparing every item with every other one is slow." / "Merge sort does around 10,000 writes, with about as many comparisons. Comparing every pair of items would take about 500,000 comparisons."
- Problem: the lesson does not claim a lower bound, so nothing is false; but counting sort is introduced as "never compares", and the reason it can beat O(n log n) (comparison sorts need Omega(n log n); counting uses the values as addresses) is only hinted in `why`. Arithmetic checked: 1,000 x log2(1,000) = 9,966 (about 10,000); pairs n(n-1)/2 = 499,500 (about 500,000); merge sort comparisons are at most n log2 n - n + 1 = 8,977, so "about as many" is fair.
- Evidence: Bullinaria 9.3 p64-66 (lower bound on comparisons, log2 n! reasoning); Bullinaria p84 (radix sort O(n) "never compares any items").
- Proposed fix: one sentence in `extra`: "Any sort that works by comparing items needs on the order of n log n comparisons (there are n! orders and each comparison halves the options at best); counting sort escapes this because it never compares."
- Status: open

### F9 (C3, Minor) By-hand example covers merge only; there is no hand-traceable quickselect or counting example
- Where: `explain.ts` `example`.
- Problem: the table is correct (see recomputation) and needs merge sort. Two of the four named techniques have no by-hand table, so a newcomer cannot predict the first two quickselect or counting rows from idea/analogy/how (they can from the step messages once the player starts).
- Evidence: C3 recomputation below.
- Proposed fix: add a small second table for counting sort on `[2, 0, 2, 1]` (counts 1,1,2; running totals 1,2,4; backward fill: `1` -> out[1], `2` -> out[3], `0` -> out[0], `2` -> out[2]) or reuse a preset.
- Status: open

### F10 (C4, Minor) LC 169 Majority Element is not solved by any technique in this lesson
- Where: `curriculum.ts` row 169 ("Boyer–Moore voting: pairs of different elements cancel.").
- Problem: the note is true, but Boyer-Moore voting is not taught here, and the lesson text never mentions it. Tags include Divide and Conquer and Sorting (sort and take the middle; recursive halves), so it is not wrong, but the stated intended solution belongs to arrays/greedy. It is the only Easy row and sits in the middle of the list.
- Evidence: snapshot tags for 169: Array, Hash Table, Divide and Conquer, Sorting, Counting, Boyer-Moore Majority Vote Algorithm. Appears once in `curriculum.ts` (line 599).
- Proposed fix: either note "Sorting puts the majority at index n/2; divide and conquer also works; Boyer-Moore is the O(1) space answer" and move it first (Easy), or move the row to arrays-hashing.
- Status: open

### F11 (C4, Minor) Variants are thin: no Sort Colors / Dutch flag (75, in two-pointers), 347 only in heap; bucket-sort rows (164, 451) rely on bucket sort that is not taught; order does not rise from easy to hard
- Where: `curriculum.ts` rows 912, 215, 148, 169, 164, 451, 315, 493.
- Problem: 215 (quickselect), 912 (merge/any), 148 and 315/493 (merge) fit. 164 and 451 use bucket sort/pigeonhole, which the lesson never teaches (only counting sort, whose precondition is a small integer range, a different case from 164's bucket-size argument). 75 is the canonical counting-sort and three-way-partition problem and is not listed (it is in two-pointers, which is fine, but the pitfall recommends a three-way partition without a row). Order is Med, Med, Med, Easy, Med, Med, Hard, Hard: the only Easy sits fourth.
- Evidence: snapshot tags: 164 Bucket Sort/Radix Sort/Pigeonhole Principle; 451 Bucket Sort/Counting; 75 Quicksort/Two Pointers; 215 Quickselect/Divide and Conquer. 215, 315, 493 also appear in heap (939) and segment-fenwick (2469, 2485), justified by different intended solutions (heap; BIT). 315's note "(or a BIT, §30)" resolves to the segment-fenwick lesson (n = 30).
- Proposed fix: move 169 first; add to the 164 note "(bucket size = ceil((max-min)/(n-1)); the lesson only teaches counting sort)"; optionally add 75 with note "three-way partition or counting sort with k = 2".
- Status: open

### F12 (C5, Minor) The merge how-steps never mention the inversion count that the panel, problem line and stat tile show
- Where: `explain.ts` `how.steps[3]`; `model.ts` `MERGE_CODE` line 12 (`inv += len(left) - i`), problem line "sort it and count inversions (pairs out of order)".
- Problem: every merge preset shows an INVERSIONS tile and the panel returns `inv`, but how[3] has no inversion step; the term is defined only in `when` ("count pairs that are out of order, called inversions"), and the only explanation is the per-step message ("It jumps over the 3 bigger items still waiting in left"). The panel's code and the how-steps therefore do not match one-to-one.
- Evidence: step mapping below.
- Proposed fix: add to how[3]: "When you take from the right, every item still waiting in `left` is bigger and is out of order with it: add that many to the inversion count."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| Merge panel sorts and counts inversions | `chk.py`: 4 presets + 5,000 random arrays (len 0-12) equal `sorted()` and O(n^2) pair count | OK |
| "Take from the left stack first [on a tie], so papers keep their original order" / `<=` keeps order | Bullinaria p80 merge uses `a[lcount] <= a[rcount]`, "the whole Mergesort algorithm is stable"; Wikipedia Merge sort | OK |
| Merge by hand: `[3,6]` + `[1,8]` -> 1, 3, 6, 8 with 3 comparisons | `chk.py` recomputation | OK |
| "Halving 1,000 items takes about 10 levels"; "about 10,000 writes" | log2(1000) = 9.97; n log2 n = 9,966 | OK |
| "about 500,000 comparisons" for all pairs | 1000*999/2 = 499,500 | OK |
| "MERGES DONE: x of n-1" | n items need n-1 merges; model test asserts 6 for n=7 | OK |
| Quickselect panel returns the k-th largest | `chk.py`: 4 presets, k = 1..9 on the LC 215 example, 5,000 random arrays with duplicates and negatives equal `sorted(reverse)[k-1]` | OK |
| "Quickselect keeps only the side that contains the target index" | panel lines 11-14; `verify.ok` | OK |
| Sorted ascending, k = 8: 8 rounds; all equal [4]*6, k = 3: 4 rounds | `chk.py` rounds() equals preset round counts in the trace (step dump rounds 8 and 4) | OK |
| "invariant: the target index is always inside lo..hi" | panel logic; `lo = store + 1` only when `store < target` | OK |
| Counting panel sorts; backward fill is stable | `chk.py`: 4 presets + 5,000 random arrays; index-tracking run on 2,000 arrays equals stable index sort | OK |
| "count[v] = how many items are <= v" (panel comment) and prefix step messages | step dump (Gaps preset: count[3] += count[2] gives 3, "that many items are <= 3") | OK |
| Counting O(n+k); merge O(n log n); quickselect average O(n), worst O(n^2) | Wikipedia pages above; Bullinaria p78-81 | OK |
| Row notes 912, 215, 148, 164, 451, 493 | snapshot tags (Merge Sort/Heap/Quickselect/Bucket Sort) and standard solutions | OK |
| LC numbers in text and labels: 912, 315, 215, 493 | snapshot titles | correct |
| Step `line` indices (merge 2,3,4,5,6,10,12,13; quick 1,3,5,6,7,9,11,13; count 1,3,5,6,8,9) | step dump read against `code` arrays | each points at the intended statement, none out of range |
| All 12 preset `verify.ok` | vitest dump of the real model | all true |

## Features checked
- Three variants exist (merge, quick, count) with 4 presets each; quickselect has a custom k (1 to 9, applies to the LC example only); merge has predict prompts ("Take left front/right front"), quick ("Smaller/Not smaller"); recursion tree exists for merge; stats tiles named in the model exist.
- `watch.notice` terms: "tree of calls", "merging window" (legend "Merging window", "Taken now"), "pivot", "in-play range" (legend "In play", "Pivot or scan"), "buckets" exist. I did not check colour claims because the notice and legend name no colours.
- The lesson never promises a quicksort tab, a radix/bucket tab, a Hoare/three-way toggle or a lower-bound demo; none exist (the pitfall names a three-way partition and "random pivot" without a demo).

## Data hygiene (fields the learner does not see)
- `template` is truncated: `"...lo = [x for x in a if x "` ends mid-expression and never reaches `hi`/`eq` or the recursion.
- `visualization`: "partition animation for quicksort" - the lesson animates quickselect (single-sided), not quicksort.
- `core` names "Bucket and counting sort" and `when` names "merging sorted structures": bucket sort is not taught, and merging sorted structures (LC 21, 23) is only the merge step.

## C3 by-hand table recomputation
Command: `python3 -I .../so/chk.py` (panels pasted verbatim, `exec` in a fresh namespace). The by-hand input `[6, 3, 8, 1]` is not a preset; the table is the final merge of `[3, 6]` and `[1, 8]` (both halves sorted by the same method).
| Row | Lesson | Recomputed |
|---|---|---|
| 1 | 3 and 1, take `1`, out `[1]` | 3 vs 1, right, `[1]` |
| 2 | 3 and 8, take `3`, `[1, 3]` | 3 vs 8, left, `[1, 3]` |
| 3 | 6 and 8, take `6`, `[1, 3, 6]` | 6 vs 8, left, `[1, 3, 6]` |
| 4 | left empty, take `8`, `[1, 3, 6, 8]` | rest of right, `[1, 3, 6, 8]` |
Final row equals `sorted([6,3,8,1])`; 3 comparisons for 4 writes. No row differs. The splitting claim ("[6, 3] and [8, 1] ... giving left = [3, 6] and right = [1, 8]") is right. Variant labels refer to LC 912/315/215, correct (but see F2).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 912 | Sort an Array | good | Tags Divide and Conquer, Merge Sort, Bucket/Radix/Counting Sort, Heap; note "Implement merge sort, heap sort or quicksort" is true but gives no direction; counting sort also works (values -5e4..5e4 with an offset, constraints Unverified). |
| 215 | Kth Largest Element in an Array | good | Quickselect tag; note "average O(n) (or a heap)". Naive last-item Lomuto quickselect is quadratic on sorted or equal-heavy tests, as the lesson's pitfalls say. Also in heap (different method). |
| 148 | Sort List | good | Merge sort on a linked list; slow/fast split. Overlaps the linked-lists lesson, justified. |
| 169 | Majority Element | weak | Intended Boyer-Moore voting is not taught here (F10); only Easy row. |
| 164 | Maximum Gap | good (technique not taught) | Bucket sort / pigeonhole; note is true; lesson teaches counting sort only (F11). |
| 451 | Sort Characters By Frequency | good | Bucket/counting by frequency; thin note. |
| 315 | Count of Smaller Numbers After Self | good | Merge sort tag; but panel counts differently (F2). Also in segment-fenwick. |
| 493 | Reverse Pairs | good | Merge sort with a separate two-pointer count before merging; note and pitfall are accurate. Also in segment-fenwick. |
Duplicates inside the topic: none. 215 is in heap, 315/493 in segment-fenwick, 75 in two-pointers, 347 in heap (all with different intended techniques). Premium: none (snapshot `paid: false`). Statements not fetched, fit judged from snapshot tags and standard solutions (partly Unverified).

## C5 consistency notes
Analogy mapping (two sorted stacks of papers):
| Analogy element | Concept element |
|---|---|
| two teachers' sorted stacks | `left` and `right` halves |
| top paper of each stack | `left[i]`, `right[j]` |
| the new sorted pile | slots `a[k]` |
| "take left first on equal scores" | `<=`, stability |
| Not mapped: recursion (where the sorted stacks come from), quickselect, counting sort, inversions. |

Step-to-code mapping (merge): how[0] -> lines 1-2; how[1] -> lines 3-5; how[2] -> lines 6-7; how[3] -> lines 8-12 (but `inv += len(left) - i` has no step, F12); how[4] ("when one half runs out...") -> the `i < len(left)` / `j == len(right)` terms of line 9 (no separate code, fine). Quickselect and counting have no how-steps (F1), so there is nothing to map; the panel comments carry the counting steps.

Running how[0..4] on `[6, 3, 8, 1]` reproduces the four by-hand rows. idea, limits, why and pitfalls do not contradict each other (`why` says "about log n levels of merging, each touching n items"; extra says 10 levels for 1,000). Terms: "pivot" is explained in `limits`, "quickselect" in idea.intro, "Lomuto" and "inversion" are used with thin or no definition (F3, F12). Loop invariant statements: merge "both halves are sorted before they are merged" (true), quickselect "the target index is always inside lo..hi" (true), counting "after pass 2, count[v] is the end of the block for value v" (true; checked on the Gaps preset). A newcomer can predict the first two merge rows from idea/analogy/how, not the first two quickselect or counting rows.

## Unverified claims
- LC constraints (e.g. 912 value range, 215 n) and whether LC 169/164/451 intended solutions match the notes beyond tags: statements not fetched.
- Quickselect "average O(n)" derivation: Wikipedia states the result; I did not find a second independent fetched source (cp-algorithms has no verified quickselect page). Bullinaria p79 only says quicksort can be modified to need only one sub-array for the top m items, and gives average O(n log n) for quicksort.
- Counting sort in Bullinaria: the notes cover bin/bucket/radix (p83-84), not the prefix-count formulation; counting sort claims rest on Wikipedia and the code run.

## Resolution
- F1: todo (quickselect and counting how-steps, analogy, example in `fixes/sorting.todo.md`); partly fixed: `extra` now names divide and conquer, and explains quickselect's average O(n) versus O(n^2).
- F2: fixed. Tab relabelled "Merge sort and inversion count (related to LC 315)"; panel comment, pitfall and LC 315 row say what LC 315 needs (add j when writing left[i], carry indices).
- F3: fixed. Pitfall defines the Lomuto scheme and says `<=` does not help.
- F4: fixed. Limits and pitfall say sorted input is slow when the target is at the far end (k = n), one round for k = 1.
- F5: fixed. Chip now gives space and quickselect worst case; `extra` states space for all three.
- F6: fixed. Limits and pitfall state non-negative integers and the offset; panel comment documents it (panel unchanged, so lines do not shift).
- F7: fixed. Done message says two passes over the input plus one over the buckets.
- F8: fixed. `extra` has the n log n comparison lower bound and why counting sort escapes it.
- F9: todo (by-hand example for counting sort and quickselect).
- F10: fixed. Row 169 removed (Boyer-Moore moved to the TODO file).
- F11: fixed. 164 and 451 removed (TODO: bucket sort), 75 Sort Colors and 88 Merge Sorted Array (Easy, verified via GraphQL) added, order Easy then Med then Hard.
- F12: fixed. Merge how-step 4 now explains the inversion count.
- Data hygiene: fixed in `sorting.curriculum.json` (complete template, visualization, when, core).
