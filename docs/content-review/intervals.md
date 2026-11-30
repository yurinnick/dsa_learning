# intervals: Intervals & Sweep Line

Reviewed: 2026-11-29 · Commit: 132e1a8 · Sources used (cited): Wikipedia Interval scheduling https://en.wikipedia.org/wiki/Interval_scheduling ; USACO Guide https://usaco.guide/silver/greedy ; Wikipedia Sweep line algorithm https://en.wikipedia.org/wiki/Sweep_line_algorithm ; `docs/content-review/lc-snapshot.json` tags ; code I ran (scratchpad `iv/chk.py`, `iv/dump.txt`, a vitest scratch run, deleted). The Bullinaria PDF has no interval or sweep-line content (Ch 9 sorting p63-84 is only background for the sort), so it is not cited. · Fetched, not cited: none. · Not read: LeetCode statements (GraphQL not attempted; 252/253 are premium). `tier0-code-panels.md` has no row for intervals (the `greedy [intervals]` row belongs to the greedy lesson).

## Scope contract
Concepts the title, subtitle, `when`, `core` name: interval problems (overlap, merge, insert, calendar booking, counting concurrent events, skyline), sort by start, `next.start <= cur.end`, sweep line with +1/-1 events in time order, "O(n log n)".

| Technique | Definition | Build | Query / recover | Update | Cost | Analogy | Edge cases | Verdict |
|---|---|---|---|---|---|---|---|---|
| Sort + merge (LC 56) | idea.intro | how 1-3 | answer = `out` | max-extend (how 2, pitfall 1) | extra | wall-calendar strips | touching, nested, empty (presets) | taught |
| Insert into sorted disjoint list (LC 57) | none (only pitfall 4, watch) | none in `how` | model messages + panel | min/max fold | "one pass" in extra, outro of model | none | touching, swallow-all, empty (presets) | tab only, no how-steps |
| Sweep line, +1/-1 events (LC 253) | not defined in idea (only `why`, `watch`) | how 4 | how 5 | n/a | no cost line for the 2n-event sort | doorman clicker | tie order (how 4, pitfall 3), back-to-back preset | taught thinly |
| Min-heap of end times (LC 253 alternative) | absent | absent | absent | absent | absent | absent | absent | named only in LC row notes (253, 218, 1851) |
| Sort by end, greedy max non-overlapping (LC 435/452) | absent | absent | absent | absent | absent | absent | absent | absent (these rows live in the greedy lesson) |
| Calendar booking (LC 729/731) | absent | absent | absent | absent | absent | absent | absent | LC rows only |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 2 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | warn | 0 | 0 | 2 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | fail | 0 | 2 | 1 |

## Findings

### F1 (primary C5, also C2; Major) `how` has steps for merge and rooms but none for Insert Interval, the third tab
- Where: `explain.ts` `how.steps`, `idea`, `analogy`.
- Lesson says: steps begin "To merge: ..." and "To count rooms: ..."; `watch.title` "Now step through the three variants".
- Problem: the Insert tab (panel lines `while ... intervals[i][1] < new[0]`, `while ... intervals[i][0] <= new[1]`, `max`/`min` fold, append, copy rest) has no how-step, no idea sentence and no analogy element. The three-phase case analysis (entirely before: `end < new.start`; overlapping: `start <= new.end`; entirely after) only appears inside step messages and pitfall 4. A learner who reads idea, analogy and how cannot predict the Insert trace; the by-hand table is merge only.
- Evidence: `explain.ts` has 5 how-steps, none mentions `new`, "before", "absorb" or "append"; model dump insert p=0 messages 1-13 carry the whole explanation. Code run: panel `insert` equals the closed-interval brute union on 20000 random sorted/disjoint inputs (bad 0), so the missing text is not hiding a bug.
- Proposed fix: add a how-step: "To insert N into a sorted, disjoint list: copy every interval that ends before N starts (`end < N.start`). Then fold in every interval that starts at or before N's end (`start <= N.end`): N becomes [min of starts, max of ends]. Append N, then copy the rest unchanged. No sort is needed, so it is one pass, O(n)."
- Status: open

### F2 (primary C5, also C2; Major) Idea and heading describe one technique ("sort by start, then sweep once") and call it the key insight for "how many are happening at once?", which the rooms tab does not do
- Where: `explain.ts` `idea.title`, `idea.intro`.
- Lesson says: title "Sort by start, then sweep once from left to right"; intro asks "how many are happening at once?" and concludes "once the intervals are sorted by start, any interval that overlaps the stretch you have built so far must come right after it, so one pass over the list is enough."
- Problem: that argument is the merge argument. The rooms tab sorts 2n events (every start and every end) by time, with a tie rule, and never sorts meetings by start; the term "sweep line" (named in the lesson title) is never defined in the idea; it only appears in `why` and `watch`. A learner of the title's second technique gets no definition ("a vertical line moves across the timeline; the count of live intervals only changes at event points") before step 4.
- Evidence: panel `ROOMS_CODE` line `events.sort()` sorts `(t, +-1)` tuples, no sort of `intervals`. Wikipedia Sweep line algorithm: "an algorithmic paradigm that uses a conceptual sweep line or sweep surface to solve various problems in Euclidean space" (the page does not define events for intervals, so the definition has to come from the lesson).
- Proposed fix: retitle `idea.title` "Sort first, then sweep once", and add to `intro`: "Merging sorts the intervals by start. Counting overlaps uses a **sweep line**: turn every start and end into an event, sort the events by time, and move a vertical line across them keeping a running count of live intervals."
- Status: open

### F3 (primary C2; Minor) The heap alternative and the sort-by-end greedy are never taught; the sort key "by start" is stated without saying when it is by end
- Where: `explain.ts` `limits.body`, `how.steps[0]`; `curriculum.ts` rows 253, 218, 1851.
- Lesson says: "it must be by start for merging."
- Problem: true, but incomplete for the topic family: maximum non-overlapping intervals (LC 435/452, sitting in the greedy lesson) needs sort by end, and Meeting Rooms II has a standard second solution (min-heap of end times). Neither is mentioned in the lesson text; rows 253, 218 and 1851 name a heap that the learner has not met here.
- Evidence: Wikipedia Interval scheduling: "Select the interval, x, with the earliest finishing time." and "The greedy algorithm can be executed in time O(n log n)". USACO Guide silver/greedy: section "Earliest Ending Next Event": "we can select the event that ends as early as possible", code sorts "by second element (ending time)".
- Proposed fix: add to `limits`: "Merging sorts by start. If the question is how many non-overlapping intervals you can keep, sort by end instead (see Greedy). Meeting Rooms II can also be solved by sorting by start and keeping a min-heap of end times."
- Status: open

### F4 (primary C2; Minor) Calendar booking and skyline are named in `when` and rows but have no taught mechanism
- Where: `curriculum.ts` `when` ("calendar booking ... skyline"); rows 729, 731, 218.
- Problem: they are LeetCode rows only. 729 is solved by a pairwise overlap test, 731 by the same +1/-1 difference idea as the rooms tab (or two lists), 218 by events plus a max-heap. Fine as stretch rows; the `when` field is not displayed (Data hygiene) but the rows are.
- Proposed fix: none required beyond sharpening the row notes (see C4).
- Status: open

### F5 (primary C1, also C5; Minor) Space cost is never stated; the chip "O(n log n)" is an upper bound
- Where: `explain.ts` `extra.body`; `curriculum.ts` `complexity` (displayed chip "O(n log n).").
- Lesson says: "Sorting dominates. For 1,000 intervals the sort takes roughly 10,000 steps ... the pass itself takes 1,000."
- Problem: time numbers are right (1000*log2(1000) ~ 9966; 1000*999/2 = 499,500 pairs). Space is absent: merge O(n) output plus the sort, rooms O(n) for 2n events. The chip applies to merge and rooms; Insert is O(n) (said in `extra`).
- Evidence: arithmetic above; code panels (list `out`, list `events` of size 2n).
- Proposed fix: add "Extra space is O(n) for the output or the 2n events." Chip: "O(n log n) with the sort; O(n) for Insert."
- Status: open

### F6 (primary C1; Minor) Merge panel mutates the caller's intervals through aliasing
- Where: `model.ts` `MERGE_CODE`.
- Lesson says: `out = [intervals[0]]` ... `out[-1][1] = max(out[-1][1], e)`.
- Problem: `out[0]` is the same list object as `intervals[0]`, so the input is changed (and `intervals.sort()` reorders it). Run: `a=[[1,3],[2,6]]; merge(a)` returns `[[1, 6]]` and leaves `a == [[1, 6], [2, 6]]`. The result is correct and LeetCode accepts it; it is a trap when the learner reuses the input. Tuples as intervals raise `TypeError` (`'tuple' object does not support item assignment`).
- Evidence: run in a fresh namespace (`chk.py`).
- Proposed fix: `out = [intervals[0][:]]` or `out = [list(intervals[0])]` (or one comment: "LeetCode gives lists; this edits them in place").
- Status: open

### F7 (primary C3; Minor) Rooms return step resets the counter to 0 / 6, grammar, and +1/-1 event chips are not in the legend
- Where: `model.ts` `roomsTrace` (`cur = -1` before the final push, message `${rooms} meetings are running at once`), `legend`.
- Problem: final step shows `EVENTS DONE=0 / 6` (preset Back to back, step 10) though all 6 events are done; with 1 room the message reads "1 meetings are running at once"; the blue (+1) and ink (-1) event chips under the axis have no legend entry (CSS `.timeline-event`, `.timeline-event--down`).
- Evidence: `dump.txt` rooms Back to back steps 4 and 10.
- Proposed fix: final step `EVENTS DONE` = `events.length / events.length`; message "${rooms} ${rooms === 1 ? 'meeting is' : 'meetings are'} running at once"; add legend "Start (+1) / End (-1)".
- Status: open

### F8 (primary C3; Minor) By-hand table never shows a touching pair, the convention the lesson stresses
- Where: `explain.ts` `example`.
- Problem: all comparisons are strict overlaps or clear gaps (`2<=3`, `5<=6`, `8>7`, `9<=10`). The touching convention (`<=`) is only seen in preset "Touching and nested". The table itself recomputes correctly (see C3 section).
- Proposed fix: change one input to touch, e.g. `[8,10]` and `[10,11]`, or add one sentence "start 4 vs end 4 would also merge".
- Status: open

### F9 (primary C5; Minor) Analogy: "each meeting needs its own room" misstates the doorman rule
- Where: `explain.ts` `analogy.body[1]`.
- Lesson says: "picture a doorman with a clicker, where each meeting needs its own room: press +1 when a meeting starts and -1 when it ends."
- Problem: meetings that do not overlap share a room; the clicker counts rooms in use at one moment. The sentence could be read as every meeting getting a distinct room (answer n).
- Proposed fix: "where two meetings that run at the same moment cannot share a room".
- Status: open

### F10 (primary C4; Minor) LeetCode rows: order, thin notes, 729 mismatch with the lesson's technique, heap prerequisites
- Where: `curriculum.ts` intervals `problems`.
- Problem: order is Med, Med, Easy (252), Med ... Hard, Hard; 252 (Easy) should be first. Notes "Sort and merge." and "Sorted; any overlap means false." are thin (252: after sort by start, check `intervals[i][0] < intervals[i-1][1]`, strict because of half-open). 729 has tags Binary Search, Segment Tree, Ordered Set and is solved by a pairwise `s < e2 and s2 < e` check; it uses neither sort nor sweep. 218 and 1851 require a heap, not taught here. 435 (a sort-by-end interval problem) is not in this lesson; it is in greedy, with 452 (no cross-reference).
- Proposed fix: move 252 first; expand notes; add "(prerequisite: Heap)" to 218 and 1851 notes.
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "`s <= out[-1][1]` ... set the run's end to `max(end, e)`" | `chk.py`: 20000 random sets, `merge` vs half-unit-point brute union | 0 mismatches |
| pitfall 1 "[2,3] inside [1,6] would otherwise shrink the run" | logic; preset "Touching and nested" has nested [2,3] in [1,4] | true |
| pitfall 2 "Merge Intervals uses closed ranges, so s <= end joins [1,4] and [4,5]" | `merge([[1,4],[4,5]])` -> `[[1, 5]]` | true; LC statement Unverified |
| "Meeting rooms treat [1,3] and [3,5] as half-open" | `min_meeting_rooms([(1,3),(3,5)])` -> 1 | consistent; LC 253 statement Unverified (premium) |
| pitfall 3 "sort ends before starts at equal times; with starts first the answer is too high" | tuples `(t,-1) < (t,1)`; preset Back to back peak 1; with starts first it would be 2 | true |
| rooms panel comment "at equal times -1 sorts before +1" | Python tuple order | true |
| rooms vs min-heap of end times (LC 253 alternative) | `chk.py` 20000 random sets: `min_meeting_rooms` == heap solution | 0 mismatches |
| Insert panel uses `<` / `<=` consistent with closed ranges | `insert([[1,5]],[5,6])` -> `[[1, 6]]`; `insert([[1,2],[3,4]],[2,3])` -> `[[1, 4]]`; 20000 random vs brute union | 0 mismatches |
| "Insert Interval ... one pass, no sort: O(n)" | panel is three linear loops over one index | true |
| "sort takes roughly 10,000 steps ... pairs about 500,000" | 1000*log2(1000)=9966; 1000*999/2=499,500 | true |
| all 12 presets: `verify.ok` | vitest scratch dump + 3000 random sets per variant through the TS traces | all true, bad 0 |
| watch/legend colours | `Timeline.css`: active blue-soft, conflict orange-soft double border, merged ink, removed dim dashed line-through, sweep orange; `styles.css` swatches | match |
| Title "Sweep line", variant labels "LC 56 / LC 57 / LC 253" | tabs' panels solve those problems with the same input and output shape | match |
| Empty, single preset | `merge([])` -> `[]`; trace shows return step | true |

## Features checked
Variants (merge, insert, rooms), 4 presets each, predict prompts (`decision`), sweep line with live count, event strip, result row, stats tiles, verify line: all exist. No toggle or counter is promised that is missing, except the heap (never promised in text, named only in LC row 253 note).

## Data hygiene (fields the learner does not see)
- `template` for the intervals topic crashes on an empty list (`out = [intervals[0]]` raises `IndexError`); the lesson panel guards it with `if not intervals: return []`.
- `core` "merge when next.start <= cur.end" matches the panel; "sweep line turns intervals into +1/-1 events processed in time order" matches the rooms tab but omits the tie order.
- `visualization` matches the UI.

## C3 by-hand table recomputation
Input `[[8,10],[1,3],[2,6],[9,11],[5,7]]` is preset 0 of the merge tab. Model dump (`iv/dump.txt`, steps 3-11) and `merge(...)` produce: sorted `[1,3],[2,6],[5,7],[8,10],[9,11]`; run after each: `[1,6]`, `[1,7]`, new run `[8,10]`, `[8,11]`; result `[[1,7],[8,11]]`. Lesson rows (`[1,6]`, `[1,7]`, `[1,7]` closed + `[8,10]`, `[8,11]`, result `[1,7]` and `[8,11]`): identical, no row differs. Last row is the answer. The table needs this technique (sort + one pass). Preset names are about intervals. `watch.notice` words exist in the legend (Examined now orange, Open run blue, Absorbed dark / N blue / struck-through dim / live count).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 56 | Merge Intervals | good | tags Array, Sorting; exactly the lesson's tab |
| 57 | Insert Interval | good | tag Array only; the lesson's three-phase panel is the standard solution |
| 252 | Meeting Rooms (premium, marked) | good | Easy placed third (Minor); sort + adjacent check, half-open; Unverified statement |
| 253 | Meeting Rooms II (premium, marked) | good | sweep tab matches; heap alternative not taught; Unverified statement |
| 986 | Interval List Intersections | good | tags include Sweep Line, Two Pointers; closed intervals (touching counts); not taught here |
| 729 | My Calendar I | weak | pairwise `s < e2 and s2 < e`, tags Binary Search, Segment Tree, Ordered Set; no sort or sweep |
| 731 | My Calendar II | good | +1/-1 boundary counting (sweep) or two lists; row note names the two-list method only |
| 218 | The Skyline Problem | good | tags Sweep Line, Heap; needs max-heap (not taught); Hard |
| 1851 | Minimum Interval to Include Each Query | good | tags Sweep Line, Heap; offline sort + heap; Hard |

LC 435 (asked about) is not a row of this lesson; it is in greedy (sort by end). No duplicates inside the lesson; 435 and 452 belong to greedy only.

## C5 consistency notes
- Analogy mapping: strip = interval; departure order = sort by start; open run = open run; "stick on" = extend with max; "begin a new run" = gap. Doorman = sweep counter; +1/-1 = events. Unmapped: Insert (nothing), heap (nothing). "needs its own room" is wrong (F9).
- how-step to code lines (merge): 1 -> lines 2-3 (`sort`, `out = [intervals[0]]`); 2 -> lines 5-6; 3 -> lines 7-8. Rooms: 4 -> lines 2-4 (`events.append`, `events.sort()`); 5 -> lines 5-9. Insert: no how-step (F1).
- Conventions per tab: merge `<=` (closed, touching merges); insert `<` then `<=` (closed); rooms tuple sort -1 before +1 (half-open). Text (limits, pitfall 2) states the merge vs rooms difference correctly and consistently with the traces; LC 729/731 row note uses [s, e) correctly.
- Newcomer prediction: first two merge rows predictable. Rooms tie order stated twice. Insert not predictable from idea/analogy/how.

## Unverified claims
- That LC 252/253 use half-open meetings, and that LC 57 treats touching intervals as overlapping: statements are premium or not fetched; judged by the lesson's own consistency and the standard accepted solutions only.
- Wikipedia Sweep line algorithm has no interval/event section (page quoted above covers only the geometric paradigm), so the +1/-1 sweep for counting overlaps has no outside citation beyond the brute-force and heap cross-checks I ran.

## Resolution
- F1: fixed (partly todo). One how-step now names the three Insert phases (`end < N.start`, `start <= N.end`, append and copy the rest); full how-steps, analogy and a by-hand table go to the TODO file.
- F2: fixed. `idea.title` is "Sort first, then sweep once"; the intro covers merge (sort by start) and the rooms sweep line, with "sweep line" defined in one sentence.
- F3: fixed (partly todo). `limits` now says sort by end for maximum non-overlapping intervals (see Greedy); the min-heap alternative and the sort-by-end tab are in the TODO file.
- F4: fixed. 729, 218 and 1851 removed from the rows and listed in the TODO file; 731 note now uses the rooms sweep count.
- F5: fixed. `extra` states the O(n log n) time for merge and rooms (2n events), O(n) for Insert, and O(n) extra space; the chip says so.
- F6: fixed. Panel is `intervals = sorted(intervals)` and `out = [intervals[0][:]]`; the caller's list is unchanged (checked `[[1,3],[2,6]]`); curriculum template updated the same way and guarded for an empty list.
- F7: fixed. The final rooms step shows "n / n" events done; "1 meeting is" grammar; legend has "Start event (+1)" and "End event (-1)".
- F8: fixed. The by-hand outro adds a sentence on the touching (`<=`) convention.
- F9: fixed. Analogy now says two meetings running at the same moment cannot share a room.
- F10: fixed. Rows ordered Easy first (252 first), notes rewritten, 729/218/1851 removed, and 2848 (Easy) and 1288 (Med) added, verified via LeetCode GraphQL.
