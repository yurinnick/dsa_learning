# fast-slow-pointers: Fast & Slow Pointers, Cycle Detection, Cyclic Sort

Reviewed: 2026-11-29 · Commit: e72dc48 · Sources used (cited): Wikipedia Cycle detection https://en.wikipedia.org/wiki/Cycle_detection ; LeetCode GraphQL `topicTags` for the 7 rows (command in C4); code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/fsp/chk.py`, `c2.py`, plus a throwaway vitest run of the real models, deleted afterwards). The Bullinaria PDF (Ch 3.1, p12-15) was not needed: it has no Floyd or cyclic sort. · Fetched, not cited: Wikipedia Cycle sort https://en.wikipedia.org/wiki/Cycle_sort (loaded, but it is a different algorithm: minimal-writes in-place comparison sort, not the "swap value v to index v-1" pattern); Wikipedia `Cyclic_sort` returned 404 (page does not exist). cp-algorithms has no Floyd page on the verified list, so none was used.

## Scope contract
Concepts the title names: (1) fast/slow pointers, (2) cycle detection, (3) cyclic sort. Subtitle: none. `when`: cycle in a linked list or functional graph, find the middle, "duplicate in 1..n array". `core`: Floyd, meet iff cycle, reset to head finds the start.

| Concept | Where taught | Verdict |
|---|---|---|
| Fast/slow pointers, speeds 1 and 2 | idea, analogy, how 1-2, tabs Cycle/Middle | taught |
| Middle of list (second middle on even length) | how 3, limits, pitfall 3, Middle tab | taught, code matches |
| Cycle detection (meet iff cycle) | how 2-4, why, Cycle tab | taught |
| Cycle start (phase 2) | how 5, why, example table, Cycle tab | taught, math verified |
| Cycle length | nowhere | not taught (not in title, Info) |
| Why speed 2 / other speeds | nowhere (only "gap shrinks by one") | not stated (Info) |
| Array as implicit linked list (LC 287) | extra, pitfall 4, Duplicate tab | taught, precondition partly in limits (F5) |
| Cyclic sort | only LC 41 row ("Cyclic sort: swap value v to index v-1") and a 442 row that does not use it | **not taught** (F1) |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 3 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | pass | 0 | 0 | 0 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 1 |

(Primary check only. Tier 0 code-panel lint has no row for this lesson; all three panels ran exactly as shown with no NameError.)

## Findings

### F1 (primary C2; Major) "Cyclic Sort" is in the displayed title but is never taught
- Where: title in `curriculum.ts` (`"Fast & Slow Pointers, Cycle Detection, Cyclic Sort"`); `src/lessons/fast-slow-pointers/` (explain.ts, copy.tsx, model.ts, index.ts); LC row 41.
- Lesson says: nothing. `grep -rn -i "cyclic\|swap\|first missing\|in-place" src/lessons/fast-slow-pointers/` (excluding tests) hits only `copy.tsx` pitfall 4 ("values in 1..n"). `when`, `core`, `template` and the three variants (`cycle`, `middle`, `duplicate`) are all Floyd. The only trace of cyclic sort is the LC 41 row note "Cyclic sort: swap value v to index v−1; the first mismatch is the answer." and LC 442 whose note describes negation instead.
- Problem: a learner who opens a lesson titled "... Cyclic Sort" gets no explanation, no animation, no code, no by-hand table for it. It is also the least related of the three ideas (it uses no pointers at different speeds), so it needs its own explanation, not a passing mention.
- Evidence: grep above. Independent check that the technique in the row is real and correct: `c2.py` ran `while 1<=a[i]<=n and a[a[i]-1]!=a[i]: swap` then first mismatch, against a set-based brute force on 20000 random arrays (values -3..9, length 0..8) for LC 41: all equal ("LC41 cyclic sort ok"). Wikipedia "Cycle sort" is a different algorithm (cited under Fetched, not cited) so it cannot be used to support this pattern; Wikipedia "Cyclic sort" does not exist (404).
- Proposed fix: either (a) add a fourth variant `cyclic` (array `[3,1,5,4,2]` and `[3,4,-1,1]` for LC 41: pointer `i`, swap `nums[i]` into slot `nums[i]-1` until it is home, then scan for the first `nums[i] != i+1`; O(n) time because each swap places one value permanently, O(1) space) plus one how-step and an `extra` paragraph, or (b) rename the lesson and curriculum title to "Fast & Slow Pointers, Cycle Detection" and move LC 41 and 442 to a lesson that teaches array index-marking. Option (a) keeps the title.
- Status: open

### F2 (primary C4; Minor) LC 442 is listed under this topic but its note describes a different technique, and no row but LC 41 is cyclic sort
- Where: `curriculum.ts` row 442 `how`: "Mark visited by negating nums[abs(x)−1]."
- Problem: sign-marking is neither fast/slow, cycle detection nor cyclic sort. It is a real standard solution of LC 442 (tags: Array, Hash Table, Sorting), and swapping each value into slot `v-1` also solves it (I ran it against a Counter on 5000 random arrays with each value at most twice: equal), so the problem fits the title only if the note teaches the swap. LC 41 (tags: Array, Hash Table) is a fit for cyclic sort (the O(1)-space solution), but it is Hard, so the learner's only cyclic sort exposure starts at the hardest level.
- Evidence: GraphQL tags (see C4); `c2.py`.
- Proposed fix: 442 `how`: "Cyclic sort: swap each value v into index v−1; afterwards every index i with nums[i] != i+1 holds a value that appeared twice." Add an easier cyclic sort row, e.g. LC 268 Missing Number (note: LC 268 already appears in `bit-manipulation`, so decide whether to keep it there too) or LC 448 Find All Numbers Disappeared in an Array (not in the curriculum at all).
- Status: open

### F3 (primary C4; Minor) The row order is not easy-to-hard
- Where: `curriculum.ts` problems order 141 (Easy), 142 (Med), 876 (Easy), 202 (Easy), 287 (Med), 41 (Hard), 442 (Med).
- Problem: two Easy rows follow a Medium one and a Medium row follows the Hard one.
- Proposed fix: order 141, 876, 202, 142, 287, 442, 41 (or group by technique: cycle 141, 202, 142, 287; middle 876; cyclic sort 442, 41).
- Status: open

### F4 (primary C1; Minor) The two parts of `fast and fast.next` are attributed to odd-length lists only
- Where: `explain.ts` `limits.body`; `copy.tsx` pitfall 1.
- Lesson says: "Check that `fast` and the node after it exist before every double step, or odd-length lists crash." and "Test `fast and fast.next` in that order. Reading `fast.next.next` with a null `fast.next` crashes on odd-length lists."
- Problem: dropping `fast.next` crashes on odd-length lists (fast is the last node: `fast.next.next` reads `None.next`); dropping the `fast` check, or reversing the order, crashes on even-length lists (fast becomes `None` after the last double step: `None.next`). The pitfall tells the learner the order matters but gives the reason for only one of the two checks. The step messages in the trace do state both cases correctly ("fast is null ... (even length)", "fast.next is null ... (odd length)"), so the text and the trace are inconsistent.
- Evidence: ran the middle panel on lists of length 1..12 (`chk.py`): second middle `n//2` for all; with the loop condition `while fast.next and fast.next.next` the result is `(n-1)//2` for all, matching pitfall 3. Reasoning for the crashes follows from the trace: after the last double step fast is `None` when `n` is even.
- Proposed fix: limits: "... before every double step: `fast.next` is missing on odd-length lists and `fast` itself is null on even-length lists, and either one would crash the double step." Pitfall 1: "Test `fast` first, then `fast.next`: on an even-length list fast ends as `None`, and `None.next` crashes."
- Status: open

### F5 (primary C1; Minor) LC 287 precondition is in the pitfalls and `extra` but not in "It only works if"; the equal-distance claim in the reset message holds only modulo the cycle length
- Where: `explain.ts` `limits`; `model.ts` `runFloyd` reset message; `explain.ts` how step 5 gives no reason.
- Lesson says: reset message: "Both are now the same number of steps from the cycle entry (head to entry equals meeting point to entry, going around), so one step each lands them together." `limits`: "Each step moves along a single path, so a node has just one next." Precondition for arrays is in `extra` ("n + 1 numbers, each between 1 and n") and pitfall 4 ("needs values in 1..n, so index 0 has no incoming edge").
- Problem: (a) with a = head-to-entry and b = entry-to-meeting, the true statement is a = kL - b for some whole k >= 1 (L = cycle length), i.e. a is congruent to L - b (mod L); "equals ... going around" hides the possibly many laps (see `why`, which is correct). (b) The array case needs both parts: values in 1..n so every value is a valid index and 0 is never a successor, and n+1 entries so a repeat is guaranteed (pigeonhole). `limits` lists neither.
- Evidence: `chk.py` over three lists (n,e) = (5,2), (7,2), (12,3): L = 3, 5, 9, meeting offset b = 1, 3, 6, and `(a+b) mod L = 0` in all three, `a = (L-b) mod L` (2, 2, 3). Wikipedia Cycle detection: "i = kλ ≥ μ for some k if and only if x_i = x_2i" and "2i = i + kλ, which implies that i = kλ". Exhaustive run of the Duplicate panel on every array of n+1 values in 1..n for n = 1..6 (296675 arrays): the returned value occurs at least twice in all of them.
- Proposed fix: reset message: "... head to entry is the same as meeting point to entry once you allow the hare's extra laps (a = kL - b)". `limits`: add "For the array version the values must be 1..n in an array of n + 1 numbers: then every value is a valid index, nothing points to index 0, and a repeat must exist."
- Status: open

### F6 (primary C2; Minor) Cycle length and "why speed 2" are not covered
- Where: `explain.ts`, `copy.tsx`.
- Problem: the lesson explains why the gap closes (speed difference 1, `why`) but never says that other speeds also work for detection (speed 3 also meets, only the "can never hop over" argument and the phase 2 distance identity are specific to 2), and never shows cycle length (keep one pointer fixed, step the other until it returns). Neither is named in the title, so this is not a Major; the learner may infer wrongly that 2 is required.
- Evidence: `chk.py`: slow 1, fast 3 starting together meets on every list with n = 2..9 and every entry (no failures, only checked at round ends); cycle length 5 recovered on an 8-node list with entry 3 by the loop Wikipedia gives ("The hare moves one step at a time while tortoise is still ... lam is incremented until λ is found", https://en.wikipedia.org/wiki/Cycle_detection).
- Proposed fix: one sentence in `extra`: "Speed 2 is the convention: any faster speed also meets, but a gap that shrinks by exactly one can never be jumped over, and phase 2 needs the 2:1 ratio. Once they meet, keep one pointer still and step the other until it returns to count the cycle length."
- Status: open

### F7 (primary C5; Minor) The analogy stops after the first race; the reset phase and the array case have no counterpart
- Where: `explain.ts` `analogy.body`.
- Problem: the runners map to the pointers, the road to the list, "they meet" to "there is a loop" (and "the jogger stands at the middle of the road" to the Middle tab). Not mapped: phase 2 (why one runner is sent back to the start and both then walk at equal speed), the cycle entry, and the array tab. A newcomer can predict the first two rows of the by-hand table (Race 1: 8/15, Race 2: 15/23) but not the Reset and Walk rows from analogy plus how. Also, when the road is straight and the list has an even length the jogger is at the second middle, not "exactly half" - the analogy is exact only for odd lengths (the second paragraph of `limits` covers the even case).
- Proposed fix: add: "Phase 2: after they meet, send the jogger back to the start line and let both walk at the same speed; they next meet exactly where the loop begins."
- Status: open

### F8 (primary C1; Minor) Step-message wording slips
- Where: `model.ts`: middle return message `slow took ${st.slowMoves} steps` and `race` message for the empty list.
- Lesson says: "slow took 1 steps for 2 nodes" (Two nodes preset); for the empty-list preset the trace says "fast is null: the hare ran off the end of the list (even length), so there is no cycle."
- Problem: plural slip; an empty list has no length parity to speak of (0 is even but the learner never sees nodes), and the head is already null, so it never moved. Cosmetic.
- Proposed fix: `${n} step${n === 1 ? '' : 's'}`; for empty list say "the list is empty".
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "they meet iff there is a cycle" (core), "the gap shrinks by exactly one node per round and must hit zero, because the hare can never hop over the tortoise" (why) | `chk.py` exhaustive: n = 0..12 nodes, every entry -1..n-1: `detect_cycle` returned the first repeated node (None for no cycle) in all cases ("cycle exhaustive bad 0"); Wikipedia Cycle detection: "x_i = x_2i ... if and only if" i = kλ | OK |
| "the tortoise has walked a + b nodes when they meet ... a + b is a whole number of laps. Going a more steps from the meeting point therefore lands on the entry" (why) | `chk.py`: (a+b) mod L = 0 for the three lists; Wikipedia: "2i = i + kλ, which implies that i = kλ" | OK |
| Phase 2 "both move one node per round, the node where they meet again is the start of the loop" | exhaustive run above; Wikipedia Floyd code: "Hare and tortoise move at same speed" in the second loop | OK |
| Pitfall 2 "Keeping the hare at speed two overshoots the entry" | follows from a = kL - b; with equal speeds only, the pointers are in phase. Not run with speed 2 in phase 2 | OK (reasoned) |
| "An even-length list has two middles and this loop returns the second" (limits, pitfall 3, Middle step message) | `chk.py`: `middle()` returns node `n//2` for n = 1..12; LC 876 statement "If there are two middle nodes, return the second middle node" (not fetched, from memory; the identity row is verified) | OK |
| Pitfall 3 "stop one round earlier with `while fast.next and fast.next.next`" gives the first middle | `chk.py`: result `(n-1)//2` for n = 1..12 | OK |
| "Two pointers need just two variables, whatever the length" and "a list of 1000 nodes needs at most a few thousand moves" (extra) | Slow steps at meeting < a + L = n, so total pointer moves < 3n = 3000; Wikipedia Cycle detection: Floyd's and Brent's "use only a constant number of memory cells" | OK |
| "in an array of n + 1 numbers, each between 1 and n ... the repeated value is the one node with two arrows pointing at it, which is exactly where the loop starts" (extra) | all 296675 arrays n = 1..6, and the four presets give 2, 6, 2, 1 equal to the repeated value | OK |
| "Use the same start for both phases (index 0 here)" (pitfall 4) | the code panel starts both at 0 and resets to 0; nothing points to index 0 | OK |
| Complexity chip "O(n) time, O(1) space." | as above (two pointers; <= 3n moves); Wikipedia | OK |
| Code panel lines per variant (`LIST_LINES`, `ARRAY_LINES`, middle lines 2-5) | vitest dump of every distinct `step.line` with its `code[line]`: 1 `slow = fast = head`, 2 `while`, 3 `slow = slow.next`, 4 `fast = fast.next.next`, 5 `if slow is fast`, 6 `break`, 9 `slow = head`, 10 `while slow is not fast`, 11, 12, 13 `return slow` (list); 3-11 for array; no step line out of range | OK |
| Python `while ... else` returns None only when the loop exits without `break` | ran the three panels verbatim in fresh interpreters (`python3 -I`, `exec` of the panel text), no NameError | OK |
| LC 202 Happy Number via Floyd | `c2.py`: Floyd result equals a seen-set brute force for 1..2999 | OK |

## Features checked
- Variants (Cycle start LC 141/142, Middle LC 876, Duplicate LC 287): all exist; the three LC numbers are correct and the labels name the right problem. LC 141 and 142 are a single tab (detect, then locate); no separate "detect only" view, fine.
- "Try the 'Middle' tab to see slow stop halfway when fast hits the end": exists (tab named "Middle, LC 876").
- "The third tab shows a surprising use" (extra): the Duplicate tab is third. Exists.
- "watch the gap close until the meeting node is highlighted", "see slow jump back to the head", "the green entry node": step messages and legend ("Meeting point", "Cycle entry" kind `done`, "Duplicate" kind `answer`) match; the Meeting-point marker disappears in phase 2 by design (`meet = racing ? step.meetAt : null`). Visual colours not viewed in a browser.
- Custom inputs: Cycle accepts entry 0..6 (all 7 verified by `verify.ok`), Middle accepts length 1..8 (all 8 verified). Presets (4, 4, 4) all `verify.ok`.
- Stats tiles (PHASE, SLOW STEPS, FAST STEPS, NODES/ARRAY LENGTH) exist as listed in `tiles`. Predict prompts (`decision` steps) exist for the check and the phase 2 loop.
- Not present: cyclic sort (F1), cycle length (F6).

## Data hygiene (fields the learner does not see)
- `when` says "functional graph" (a term the lesson never defines; `extra` explains the array-as-list idea without the word) and "duplicate in 1..n array"; none of `when`, `core`, `template` mentions cyclic sort (consistent with F1: either add it or drop it from the title).
- `template` shows only phase 1 (`slow, fast = slow.next, fast.next.next; if slow is fast: break`), not the `fast and fast.next` guard being tested on the other branch or phase 2; harmless.
- `visualization`: "race track animation": the actual visual is a node list / array strip with labelled pointers, not a race track.

## C3 by-hand table recomputation
The lesson's by-hand list `4 -> 8 -> 15 -> 16 -> 23` (last points to 15) is different from every preset (the presets use 7, 6, 1, 0 nodes with entry at index 2), so I recomputed it independently with real `ListNode` objects and the code panel text (`chk.py`, `python3 -I`):

| Row | Lesson (slow, fast) | Recomputed |
|---|---|---|
| Race 1 | 8, 15 | 8, 15 |
| Race 2 | 15, 23 | 15, 23 |
| Race 3 (meet) | 16, 16 | 16, 16 |
| Reset | 4, 16 | 4, 16 |
| Walk 1 | 8, 23 | 8, 23 |
| Walk 2 (meet, entry 15) | 15, 15 | 15, 15 |

No row differs. The last row is the answer (`detect_cycle` returns node 15). The table needs this technique. Variant labels and preset names refer to LC 141/142, 876, 287 (all correct). `watch.notice` words: "slow", "fast", "highlighted", "green entry node", "Middle tab" all exist. Presets run through the real model (vitest dump): Cycle enters at 2 -> node 15, No cycle -> None, One node self-loop -> node 4, Empty list -> None; Middle 7 -> 16, 6 -> 16, 1 -> 4, 2 -> 8 (second middle); Duplicate `[1,3,4,2,2]` -> 2, `[1,4,6,6,3,2,5]` -> 6, `[2,2,2,2,2]` -> 2, `[1,1]` -> 1. Each equals the independent implementation and a brute force (first repeated node / `n//2` / repeated value). Also exhaustively: cycle panel on every list of 0..12 nodes and every entry; Duplicate panel on 296675 arrays.

## C4 LeetCode table
Tags command: `curl -sS -A "Mozilla/5.0" -H 'Content-Type: application/json' -H 'Referer: https://leetcode.com' https://leetcode.com/graphql -d '{"query":"query($s:String!){question(titleSlug:$s){topicTags{name}}}","variables":{"s":"<slug>"}}'`. No row is premium; premium flags in curriculum are all false and match the snapshot.

| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 141 | Linked List Cycle | good | Tags: Hash Table, Linked List, Two Pointers, Floyd's Cycle Finding Algorithm. Note is true but terse ("Hare catches tortoise iff a cycle exists."). |
| 142 | Linked List Cycle II | good | Same tags. Note is accurate and specific. |
| 876 | Middle of the Linked List | good | Tags: Linked List, Two Pointers. Note true; add "second middle when even" to match the lesson. |
| 202 | Happy Number | good | Tags include Floyd's Cycle Finding Algorithm; I ran Floyd against a seen-set for 1..2999. Also listed in `math-matrix` (different note, "Cycle detection on the digit-square map"): fine, both topics use it for different reasons. |
| 287 | Find the Duplicate Number | good | Tags include Floyd's Cycle Finding Algorithm, Pigeonhole Principle. Note true. Also solvable with cyclic sort/binary search (not mentioned; the O(1)-space/read-only statement is why Floyd is intended). |
| 41 | First Missing Positive | good (cyclic sort) | Tags: Array, Hash Table only; the O(1)-space solution is cyclic sort (ran it, F1). Hard, and the topic's only cyclic sort row. |
| 442 | Find All Duplicates in an Array | weak | Note describes negation marking, not cyclic sort or fast/slow (F2). |

Duplicates inside the topic: none. 141, 142, 876, 287, 41, 442 appear in no other topic (count 1 each in `curriculum.ts`); 202 is also in `math-matrix`. Ordering: not easy-to-hard (F3). Variants covered: cycle detect, cycle start, middle, implicit list (287), functional graph (202), cyclic sort (41 only). Not listed but belonging here: 268/448/645 (cyclic sort; 268 is in bit-manipulation, 448 and 645 are in no topic), 143 and 234 (middle then reverse; both in `linked-lists`). LC numbers in lesson text and labels (141/142, 876, 287) are correct.

## C5 consistency notes
Analogy mapping:
| Analogy element | Concept element |
|---|---|
| jogger / sprinter | `slow` / `fast` |
| straight road, sprinter finishes first, jogger at half | list ends, `slow` at middle (exact for odd length; second middle on even) |
| road bent into a loop, sprinter laps | cycle |
| sprinter comes up behind the jogger | slow is fast (they meet) |
| Not mapped: phase 2 reset and equal speeds, cycle entry, the array/implicit-list case, cost. (F7) |

Step to code (Cycle panel): how 1 -> line 1 `slow = fast = head`; how 2 -> lines 2-4 (`while fast and fast.next`, two moves); how 3 -> lines 7-8 (`else: return None`) and, for the middle, `return slow`; how 4 -> lines 5-6 (`if slow is fast: break`); how 5 -> lines 9-13. In order. Steps 3 then 4 appear in reverse of loop order in the text but both are loop-exit rules; fine. Middle panel: how 1-3 -> lines 1-5. Duplicate panel: no how-step text addresses its different shape (do-while with `while True`, no null check) except the `explain` copy in the trace step 1 message; acceptable.
Running the five how-steps on the by-hand list reproduces the six rows exactly (C3). Idea, how, when, limits, why and pitfalls use "cycle" and "loop" interchangeably (defined in the idea intro) and do not contradict each other. The only inconsistency is F4 (limits and pitfall 1 blame odd-length lists for both missing checks while the trace messages correctly give both cases) and the title/cyclic sort gap (F1).

## Unverified claims
- LC problem statements for 876 ("return the second middle node") were not fetched, only GraphQL `topicTags`; the claim rests on my memory of the statement and on `chk.py` agreeing with the lesson's own stated rule.
- No second, independent source was found for the claim that other speeds (k = 3, 4) also detect a cycle when started together; supported only by my exhaustive check of n = 2..9 in `chk.py` and the Wikipedia derivation (`x_i = x_2i` iff `i = kλ`, generalising to `(k-1)i = mλ`, which is my own extension, not quoted).
- Visual colours ("blue", "orange", "green") not rendered in a browser.

## Resolution
- F1: fixed by retitling to "Fast & Slow Pointers, Cycle Detection" (curriculum json: title, core, visualization); cyclic sort tab moved to `fixes/fast-slow-pointers.todo.md`.
- F2: fixed by removing LC 442 and LC 41 from `problems` (listed in the TODO file with the cyclic-sort tab). No added Easy row: 141, 876, 202 already Easy.
- F3: fixed; rows ordered 141, 876, 202 (Easy), 142, 287 (Med); notes for 141, 876, 202, 142, 287 sharpened.
- F4: fixed; `limits` and pitfall 1 now give both crash cases.
- F5: fixed; `limits` adds the n+1 values in 1..n precondition; reset message and phase-2 invariant now say a = kL - b.
- F6: fixed; one `extra` paragraph on speed 2 and cycle length.
- F7: fixed; analogy gets a phase 2 and array clause.
- F8: fixed; "1 step" singular and a distinct empty-list message.
