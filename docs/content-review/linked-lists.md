# linked-lists: Linked Lists

Reviewed: 2026-11-29 · Commit: d760258 · Sources used (cited): Bullinaria PDF 3.1 Linked Lists (p12-15), 3.2 Recursion (p15), 3.5 Doubly Linked Lists (p18-19); Wikipedia Linked list https://en.wikipedia.org/wiki/Linked_list (200); Wikipedia Doubly linked list https://en.wikipedia.org/wiki/Doubly_linked_list (200); code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/ll/chk.py`, dump of the real model in `.../ll/dump.json`); `lc-snapshot.json` tags. · Fetched, not cited: Wikipedia `Sentinel_node` returned 404 (no such article; the sentinel/dummy claim was checked in the Linked list article instead). The PDF has no text on linked-list costs, reversal, merge or remove-nth (Ch 5 only gives generic Big-O definitions), so costs were verified by running code plus Wikipedia.

## Scope contract
Concepts the title, subtitle, `when` and `core` name: linked list (singly), pointer rewiring, in-place reorder, merging, "designs needing O(1) removal", dummy head, prev/cur/next, "combine with fast/slow for the midpoint", O(n) time / O(1) space. The lesson text also names: reverse, reorder, merge two sorted lists, delete a node, nth from the end, two-pointer gap.
Taught: reverse (idea, analogy, how, by-hand, code, pitfalls), merge two sorted lists (variant, dummy/tail, `<=` stability pitfall; only in step messages and the `why` sentence), remove nth from end (variant, dummy, fast/slow gap; only in step messages and pitfall 3-4), dummy node reasons.
Missing or only touched: array vs linked list tradeoffs (O(1) insert/delete after a known node, O(n) access by position, cache locality; only "no jumping to position 5" is said), doubly linked lists and why they give O(1) removal (needed by the LC 146 row and `when`), reorder (LC 143: midpoint + reverse + merge, never shown; `core` says fast/slow but the lesson does not teach it, it is a different lesson), recursion cost (PDF 3.2 says recursion is the natural way to process lists; no recursive reverse or stack cost mentioned), tail/head insertion.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 3 |
| C2 Matches title | fail | 0 | 1 | 0 |
| C3 Example matches topic | fail | 0 | 1 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | fail | 0 | 1 | 2 |

(Findings are counted under their primary check. 0 Blockers, 3 Majors, 7 Minors.)

## Findings

### F1 (primary C3, Major) Reverse preset label says five nodes, the list has four
- Where: `src/lessons/linked-lists/model.ts` `REVERSE_PRESETS[0]` (`label: '1 → 2 → 3 → 4 → 5', vals: [1, 2, 3, 4]`); shown as the first preset chip of the Reverse tab.
- Lesson says: preset chip "1 → 2 → 3 → 4 → 5" and, right under it, problem line `head = [1, 2, 3, 4]`.
- Problem: the chip names a 5-node list, the trace builds a 4-node list (the by-hand example is also 1→2→3→4). The default preset the learner sees first contradicts itself.
- Evidence: dump of the real model: `reverse 1 → 2 → 3 → 4 → 5 head = [1, 2, 3, 4] True [4, 3, 2, 1]`.
- Proposed fix: change the label to `'1 → 2 → 3 → 4'` (matches the by-hand table), or change `vals` to `[1, 2, 3, 4, 5]` and add a fifth round to the by-hand table.
- Status: open

### F2 (primary C2, Major) Title "Linked Lists" but the data structure's tradeoffs, doubly linked lists and O(1) insert/delete are never taught
- Where: `explain.ts` (`idea`, `limits`, `extra`), `copy.tsx`; curriculum `when` "designs needing O(1) removal"; LC 146 row.
- Lesson says: only "You cannot jump to the middle" and "There is no jumping to position 5: reaching a node costs one step per node before it."
- Problem: the lesson is titled for the data structure but is three pointer-rewiring recipes. A learner never reads (a) why a list is chosen over an array (O(1) splice once you hold the node, no shifting; vs O(n) access, poor cache locality), (b) what a doubly linked list adds (prev pointer, O(1) delete of a known node), although the LRU row's note ("doubly linked list: O(1) lookup and O(1) move-to-front or evict") depends on it and the curriculum `when` promises it. The PDF treats both: 3.1 (p12-15) and 3.5 doubly linked lists (p18-19).
- Evidence: Wikipedia Linked list: "Insertion or deletion of an element at a specific point of a list, assuming that a pointer is indexed to the node ... already, is a constant-time operation (otherwise without this reference it is O(n)), whereas insertion in a dynamic array at random locations will require moving half of the elements on average"; "Arrays have better cache locality compared to linked lists"; "dynamic arrays ... allow constant-time random access, while linked lists allow only sequential access". Wikipedia Doubly linked list: "To remove a node, we simply modify the link pointed by prev, regardless of whether the node was the first one of the list." PDF p18: "the doubly linked list also has an easy way to get the previous element, as well as to the next element." `grep` of `explain.ts` and `copy.tsx` for "doubly", "prev " (as a pointer field), "array", "cache", "O(1)": no hits except `prev` the loop variable.
- Proposed fix: add to `limits.body` or `extra`: "A list trades indexing for cheap splicing: reaching position k costs k steps (an array does it in one), but once you hold a node, inserting or unlinking next to it is O(1) with nothing to shift (an array moves up to n items). Nodes are scattered in memory, so scanning is slower in practice than an array. A doubly linked list adds a `prev` link so you can unlink a node you hold in O(1); LRU Cache (146) uses that." Alternatively scope out explicitly ("this lesson covers singly linked lists only").
- Status: open

### F3 (primary C5, also C2; Major) `how`, analogy and by-hand cover only Reverse; Merge and Remove-nth have no steps, so two of three tabs cannot be reproduced from the text
- Where: `explain.ts` `how` (title "How reversing works"), `analogy`, `example` ("Reverse 1 → 2 → 3 → 4 by hand"), `watch.notice`.
- Lesson says: "Then try the Merge and Remove tabs: a dummy node `D` appears in both." and "The three variants in the visualizer use the same trick of small helper pointers."
- Problem: judged per tab, the merge tab (dummy, `tail`, `<=`, attach remainder) and the remove tab (advance `fast` n steps, move both until `fast.next` is null, `slow.next = slow.next.next`, return `dummy.next`) have no numbered how-steps, no analogy mapping and no by-hand rows; the gap idea is only in `why` ("turns 'n from the end' into 'n steps apart'") and generated step messages. `tail` and `fast`/`slow` are never defined in the explainer. The conga-line analogy has no element for dummy, tail or the gap.
- Evidence: `explain.ts` read in full; step messages in the dump (`merge`, `remove` presets) are the only place the steps appear.
- Proposed fix: add two short how-blocks (or extend `extra`): Merge: "Make a dummy node and a `tail` that points at it. Compare the fronts of a and b; hang the smaller (a on ties) after `tail`, advance that list, move `tail` onto it. When one list runs out, hang the other whole." Remove nth: "Start `fast` and `slow` on a dummy. Move `fast` n steps. Move both until `fast.next` is null; now `slow.next` is the node to delete. Set `slow.next = slow.next.next`." Optionally rename `how.title` to "How reversing works (the other two tabs below)".
- Status: open

### F4 (primary C1, Minor) Merge message says the remainder is "larger than everything merged"; with ties it is only not smaller
- Where: `model.ts` `mergeModel` step line 7 message.
- Lesson says: "Link tail.next to the remaining list (2, 3). It is already sorted and larger than everything merged, so it attaches in one move."
- Problem: on the "Ties 1,2 + 2,3" preset the merged part is 1, 2 and the remainder starts with 2, which equals, not exceeds, the merged 2.
- Evidence: dump, Ties preset, step 9: `[7, 'Link tail.next to the remaining list (2, 3). It is already sorted and larger than everything merged ...']`.
- Proposed fix: "... and no smaller than anything merged ...".
- Status: open

### F5 (primary C5, also C1; Minor) Code panels are function bodies and cannot run as shown
- Where: `model.ts` `REVERSE_CODE`, `MERGE_CODE`, `REMOVE_CODE` (tier0-code-panels.md hits).
- Lesson says: panels start at `prev, cur = None, head`, `dummy = tail = ListNode()`, `dummy = ListNode(0, head)` and end with `return ...`.
- Problem: no `def` line, so Python raises `SyntaxError: 'return' outside function`, and `head`, `a`, `b`, `n`, `ListNode` are never introduced. Triage of the Tier-0 hits: all are snippet shorthand (no how-step depends on an unset name), not bugs. But the merge panel's parameter names `a`, `b` differ from LeetCode's `list1`, `list2`, so a learner pasting into LC 21 gets a NameError. `ListNode()` with no args relies on LeetCode's default-argument class, which is not shown.
- Evidence: ran each panel verbatim in a fresh interpreter (`python3 -I chk.py`): `AS SHOWN reverse SyntaxError 'return' outside function (<string>, line 7)`; same for merge (line 9) and remove (line 8). Wrapped as `def f(head)`, `def f(a, b)`, `def f(head, n)` with LeetCode-style `ListNode(val=0, next=None)`: 5000 random cases each (lists 0-8 nodes, values 0-5, merge inputs sorted) vs `reversed`, `sorted(a+b)`, and delete-at-index: 0 mismatches.
- Proposed fix: add a first line to each panel (`def reverse_list(head):`, `def merge_two_lists(a, b):`, `def remove_nth_from_end(head, n):`) with the body indented (shift `step.line` by one), or add a caption "inside a function; `ListNode(val=0, next=None)` as on LeetCode".
- Status: open

### F6 (primary C1, Minor) `extra` says merge and remove "are also linear" without the right variable; space is stated for reverse only
- Where: `explain.ts` `extra.body[1]`; curriculum `complexity` chip "O(n) time, O(1) space."
- Lesson says: "Merge sorted lists and remove nth from the end are also single walks, so each is linear too."
- Problem: merge is O(m + n) over two lists (n is not defined for it); O(1) extra space for merge and remove is not said. The chip applies to the three taught variants but not to rows the same page lists: 138 hash-map version O(n) space, 23 heap O(k) or recursion stack O(log k), 146 O(capacity). Recursion (the PDF's natural way to process lists, 3.2 p15: "When items are stored as linked-lists, there is no index for each item, and recursion provides the natural way to process them.") is not mentioned; a recursive reverse costs O(n) stack, so "O(1) space" is the iterative version.
- Evidence: counts verified with the Python panels above (each node touched a constant number of times; no allocation except the dummy). Wikipedia/PDF give no list-reversal cost, so the claim rests on the code run (Unverified against an outside page).
- Proposed fix: "Merge makes one pass over both lists, O(m + n); remove-nth is one pass, O(n); all three relink nodes in place, so extra memory is O(1) (a recursive version would use O(n) stack)."
- Status: open

### F7 (primary C3, Minor) `watch.notice` and legends misdescribe a few visuals
- Where: `explain.ts` `watch.notice`; `model.ts` legends; `src/components/visuals/LinkedList.tsx`, `LinkedList.css`.
- Lesson says: "the labelled pointers `prev`, `cur` and `next` sitting under the nodes"; legend "Node being removed" (remove tab); legend "Dummy" (dim swatch); legend "Compared or tail" (merge tab).
- Problem: `LinkedList` default `below = ['next', 'tail']`, so `prev` and `cur` are drawn above the nodes and only `next` is under. The removed node is drawn with tone `detached` (dashed border, `.linkedlist-node--detached`) but its legend entry is `kind: 'node'` (plain); the dummy is drawn dashed (`--dummy`) but its legend swatch is `dim` (grey fill). In the merge tab only the `tail` node gets tone `hot`; the compared nodes in lists a and b have no tone (only the `a`/`b` pointer chips turn orange), so "Compared" has no node colour.
- Evidence: `LinkedList.tsx` line 45 (`below = ['next', 'tail']`); `LinkedList.css` lines 10-14 (`--hot` orange-soft with orange border, `--done` ink fill, `--detached, --dummy` dashed); `mergeModel` `rest()` builds chains with no `tone`. "Orange node is cur" and "Already reversed" (dark ink node) are true.
- Proposed fix: "sitting above the nodes (next sits below)"; legend kinds `dashed` or text "dashed outline" for dummy/removed (or add a `dashed` swatch); rename merge legend to "Tail (end of merged list)".
- Status: open

### F8 (primary C1, Minor) Remove-nth: precondition on n missing; first message calls the dummy "a real node"
- Where: `explain.ts` (no precondition); `model.ts` `removeModel` line 0 message; custom control `n (1-4)`.
- Lesson says: "If the node to delete is the head, slow can still stop on a real node (the dummy) just before it."
- Problem: the dummy is by definition not a real node (the lesson itself calls it "a fake node"); the sentence contradicts `limits`. Also the shown code assumes 1 <= n <= length (LeetCode constraint); with n > length `fast` becomes `None` and the first loop raises. The custom control caps n at the list length but no text says why.
- Evidence: `rem(mk([1,2]), 3)` -> `AttributeError 'NoneType' object has no attribute 'next'`.
- Proposed fix: "... slow can still stop on the dummy, the node just before the head." and add "n must be between 1 and the length of the list" to the `limits` text.
- Status: open

### F9 (primary C5, Minor) Pitfalls cover only one of the pointer-order mistakes; the others are not shown
- Where: `copy.tsx` `pitfalls[0]`; `explain.ts` `how.steps[3]`.
- Lesson says: "Overwrite `cur.next` before saving it and the remainder of the list is lost."
- Problem: that is true, but the README-requested question "what happens if the order is wrong" has more cases: moving `cur` before `prev`, or returning `cur`. Results are wrong in different ways and the lesson names only one.
- Evidence: ran variants on 1→2→3→4: flip before save -> `[1]`; `cur = nxt` before `prev = cur` -> `[]` (prev ends as None); `return cur` instead of `prev` -> `[]`. Verified OK: the single-assignment form in curriculum `template` (`cur.next, prev, cur = prev, cur, cur.next`) returns `[4, 3, 2, 1]` (right-hand side is evaluated first, then assigned left to right, so `cur.next` is set while `cur` is still the old node); only reordering its left side breaks it.
- Proposed fix: add a pitfall: "Step 4 has an order too: set `prev = cur` first, then `cur = nxt`. Swap them and `prev` ends up on the wrong node (the result is empty)."
- Status: open

### F10 (primary C4, Minor) Row order, one weak row, one duplicate, and untaught prerequisites
- Where: `src/data/curriculum.ts` linked-lists `problems`.
- Problem: order is 206 E, 21 E, 19 M, 143 M, 234 E, 138 M, 2 M, 25 H, 23 H, 146 M: Easy 234 sits after two Mediums and Medium 146 after two Hards (Minor, row order). 143 and 234 (middle, reverse half, merge/compare) need the midpoint from the fast-slow lesson and an interleave never taught here (fit is good, but the "How" note is the whole explanation). 138 (tags Hash Table, Linked List; no pointer reversal or merge) is a good "list with extra pointer" problem but unrelated to the three variants. 2 Add Two Numbers: "Digit by digit with carry." is thin (no dummy-head mention although a dummy is the standard solution). 146 LRU Cache is also listed in the `design` topic; its standard solution is hash map plus doubly linked list, which this lesson never teaches (see F2), so it belongs in `design` and is better here only with a doubly-linked section. 23 appears also in the heap lesson; the divide-and-conquer approach (pairwise LC 21 merges) fits here, the heap approach there: acceptable. No premium rows. No Easy-side problems for the dummy-head idea besides 21 (e.g. LC 203 Remove Linked List Elements, 83, 24, 92 are absent).
- Evidence: `lc-snapshot.json` tags: 206 [Linked List, Recursion]; 21 [Linked List, Recursion]; 19 [Linked List, Two Pointers]; 143 [Linked List, Two Pointers, Stack, Recursion]; 234 same; 138 [Hash Table, Linked List]; 2 [Linked List, Math, Recursion]; 25 [Linked List, Recursion]; 23 [Linked List, Divide and Conquer, Heap (Priority Queue), Merge Sort, Tournament Sort]; 146 [Hash Table, Linked List, Design, Doubly-Linked List].
- Proposed fix: order 206, 21, 234, 19, 143, 138, 2, 146, 25, 23 (or move 146 to design only and say so); expand the note of 2 to "Dummy head plus a carry; walk both lists at once." Optionally add LC 203 or 24 as an easy dummy-head row.
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "Each node holds a value and one link, called `next`" | PDF 3.1 p12 (two-cells: element pointer + pointer to the rest); Wikipedia Linked list | OK |
| "You cannot jump to the middle ... reaching a node costs one step per node before it." | Wikipedia: "linked lists allow only sequential access to elements"; "Faster access, such as random access ... is not possible." | OK (O(n) access) |
| By-hand table rows 1-4 and final "4 → 3 → 2 → 1, new head is 4" | `reverseModel([1,2,3,4])` and a Python reverse: (cur, nxt, new cur.next, prev) = (1,2,None,1), (2,3,1,2), (3,4,2,3), (4,None,3,4); result [4,3,2,1] | OK, every row equal |
| Reverse "visits each node once ... linear time ... only ever holds three pointers" (iterative) | `chk.py`, 5000 random lists; loop body runs len times | OK |
| All 12 presets, 3 custom n values, 3000 random cases (0-8 nodes, 0-5 values) pass the model's own brute force | scratch vitest (`cases 3000 bad 0`); `verify.ok` True for every preset | OK |
| Merge `<=` is stable; "Merge with `<` ... equal values from the second list jump ahead" | Python: with `<`, the tie node from b precedes a's (`'<' tie: b's 2 first: True`); with `<=`, a's 2 first | OK |
| Remove-nth pitfall "check `fast.next`, not `fast` ... leaves slow on the node to delete" | `while fast:` variant on [1,2,3,4], n=2 returns [1,2,3] (deletes 4, the node after slow=3); the shown `while fast.next:` returns [1,2,4] | OK (consequence: it deletes the wrong node) |
| "A dummy node ... removes the special case where the head itself changes" | Wikipedia Linked list, Sentinel nodes: "This convention simplifies and accelerates some list-handling algorithms, by ensuring that all links can be safely dereferenced and that every list ... always has a 'first' and 'last' node." Without dummy, `rem_nodummy` mishandles n = length | OK |
| Gap = n, so slow ends one before the nth from the end; ordinal text ('1st','2nd','3rd','4th') | `removeModel` dump for n=1..4 | OK |
| Orange node is `cur`; flipped arrow highlighted; "Already reversed" nodes finished | `LinkedList.css` lines 10-11, 36-38; `reverseModel` `hotLinks: [cur]` | OK |
| LC numbers in variant labels (206, 21, 19) | `lc-snapshot.json` (206 Reverse Linked List, 21 Merge Two Sorted Lists, 19 Remove Nth Node From End of List) | OK |
| Row notes for 206, 21, 19, 143, 234, 25, 23, 138 | tags above; standard solutions as stated (138 interleave is the O(1)-space solution) | OK |

## Features checked
- Variants: Reverse (LC 206), Merge sorted (LC 21), Remove nth from end (LC 19) exist; presets 4 / 4 / 4; the `n (1-4)` custom control exists on the Remove tab only and clamps to the list length.
- "a dummy node `D` appears in both" Merge and Remove tabs: true (Reverse has none, as `limits` implies).
- Pointers `prev`, `cur`, `next` (the picture writes `next` for `nxt`): present as stated in `watch.notice`; position claim "under the nodes" is partly wrong (F7).
- Decision prompt "Which node is attached next?" exists on merge compare steps.
- Nothing in the text promises a doubly linked list, a recursion toggle or a node-count slider; none exists.

## Data hygiene (fields the learner does not see)
- `template` is the compact tuple-assignment reverse; it runs correctly (see F9) but differs from the three-line panel the lesson teaches (Minor, hygiene).
- `when` "designs needing O(1) removal" and `core` "combine with fast/slow for the midpoint" are not taught (see F2, F10) (hygiene unless F2 is fixed by scoping out).
- `complexity` "O(n) time, O(1) space." is displayed; see F6.
- `visualization` "nodes as boxes with arrows; animate pointer reassignment step by step with named pointers": matches.

## C3 by-hand table recomputation
Ran in Python (`chk.py`, class `ListNode(val=0, next=None)`) and in the real model (`reverseModel([1,2,3,4])` messages). Recomputed rows (cur, saved nxt, cur.next becomes, prev after): (1,2,null,1), (2,3,1,2), (3,4,2,3), (4,null,3,4); final prev = 4, list 4 → 3 → 2 → 1. Identical to the lesson's table; no differing row. The by-hand input 1→2→3→4 equals preset 1's `vals` (not its label, see F1). The table needs this technique (reversal) and the watch.notice words exist in the model (`prev`, `cur`, `next`, "Already reversed"); merge and remove tabs have no by-hand table.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 206 | Reverse Linked List | good | Exactly the taught three-pointer loop (also recursive). |
| 21 | Merge Two Sorted Lists | good | Dummy plus tail; taught in the Merge tab. |
| 19 | Remove Nth Node From End of List | good | Two-pointer gap plus dummy; taught in the Remove tab. |
| 143 | Reorder List | good | Needs midpoint (fast-slow lesson), reverse, then interleave; interleave not taught here. Medium before an Easy (see 234). |
| 234 | Palindrome Linked List | good | Same pieces, easier; should precede 19/143 or at least 143. |
| 138 | Copy List with Random Pointer | weak | Pointer rewiring, but hash-map or interleave technique is not any taught variant; tags Hash Table, Linked List. |
| 2 | Add Two Numbers | good | Dummy head plus carry; note is thin. |
| 25 | Reverse Nodes in k-Group | good | Applies the reverse loop per segment and reconnects borders. Hard. |
| 23 | Merge k Sorted Lists | good | Pairwise LC 21 merges (divide and conquer) fits; heap version overlaps heap topic. Also listed in `heap`. |
| 146 | LRU Cache | weak here | Hash map plus doubly linked list; doubly linked list is not taught here; also listed in `design`. Medium after two Hards. |
No premium rows. No `LC <n>` appears in explainer or copy text; variant labels use 206, 21, 19 (all correct).

## C5 consistency notes
Analogy mapping (conga line): hand on shoulder = `next` (1:1); person you just turned = `prev`; person you are turning = `cur`; note of who is next = `nxt`. Not mapped: head, tail/null (the end of the line is not described), dummy, `fast`/`slow`, merge `tail`. The first sentence "each with a hand on the shoulder of the person in front" matches the direction of `next` consistently.
How-steps to code lines (reverse): step 1 -> line 0; step 2 -> line 2; step 3 -> line 3; step 4 -> lines 4-5; step 5 -> lines 1 and 6. All map in order. Step lines in the model (`line: 2` save, `3` flip, `4` prev, `5` cur, `1` loop test, `6` return) agree with the 0-based `REVERSE_CODE`. Merge and remove tabs have no how-steps (F3); their `step.line` values match their code arrays (merge 0,2,3/5,6,1,7,8; remove 0,1,3,5,4,6,7).
Idea, when, limits, extra, why, pitfalls do not contradict each other. `when` ("wants it done in place without a new list") is true for the three taught variants; 138 builds a new list. A newcomer could predict the first two reverse rows from idea, analogy and how; the first two merge or remove steps cannot be predicted from text (F3).

## Unverified claims
- "O(n) time, O(1) space" and the linear claims for merge/remove rest on the code I ran; the Bullinaria PDF (3.1, 3.2, 3.5, Ch 5) and the Wikipedia articles do not state reversal, merge or remove-nth costs.
- LeetCode editorial approaches for 143, 138, 25, 23, 2 were not fetched; fit judged from `topicTags` and standard solutions.

## Resolution

- F1 fixed: first reverse preset label is now "1 → 2 → 3 → 4" (matches `vals`, problem line and by-hand table); the other preset labels were checked against their values and problem lines.
- F2 todo: array-vs-list trade-offs and doubly linked lists go to the TODO file; `when` no longer promises "designs needing O(1) removal"; LC 146 removed from the table (covered by the LRU lesson in `design`) and listed in the TODO file. `limits` now defines the dummy and states the n precondition.
- F3 todo: how-steps, analogy and by-hand rows for Merge and Remove-nth are in the TODO file.
- F4 fixed: merge remainder message says "no smaller than anything merged", true on the tie preset.
- F5 fixed: all three panels now start with a `def` line (`reverse_list`, `merge_two_lists`, `remove_nth_from_end`) and have a `ListNode` preamble; `step.line`, hints, rounds and tests shifted. Each panel matched brute force on 3000 random cases and lints clean. The curriculum `template` is now a complete function.
- F6 fixed: `extra` states O(m + n) merge, O(n) remove, O(1) extra space for all three and O(n) stack for a recursive version; the complexity chip is per variant.
- F7 fixed: `watch.notice` says prev/cur sit above and only `next` below, and mentions the dashed dummy; legends use `warm` for cur/fast/tail, `dashed` for the dummy and the removed node, `range` for plain nodes; the merge entry is renamed "Tail (end of merged list)" since compared nodes carry no colour.
- F8 fixed: the first remove message no longer calls the dummy a real node; the 1 <= n <= length precondition is in `limits`.
- F9 fixed: a pitfall covers the `prev = cur` / `cur = nxt` order and returning `cur`.
- F10 fixed: rows ordered Easy first (206, 21, 234, 203, then 19, 143, 2, then 25, 23); Easy 203 added (verified via GraphQL); notes of 2 and others rewritten; 138 and 146 removed and listed in the TODO file. `when` and `core` rewritten to the taught content.
