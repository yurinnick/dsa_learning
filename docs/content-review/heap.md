# heap: Heap / Priority Queue

Reviewed: 2026-11-29 · Commit: 5594ad0 · Sources used (cited): Bullinaria DSA notes Ch 8 (`scratchpad/refs/dsa.txt`): 8.1 p51, 8.2 p52, 8.4 p55, 8.6 p56 and p58, 8.10 p62, Heapsort p73-74 (page numbers are the printed footers); Python docs https://docs.python.org/3/library/heapq.html ; `docs/content-review/lc-snapshot.json` (identity, premium, tags); code I ran in `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/hp/` (`chk.py`, `cmp.py`, `cost.py`, `dump.json`, `res.json`, `inv.txt`; throwaway vitest files deleted). Fetched, not cited: none. Not read: LeetCode statements and editorials (fit judged from tags and the standard solution).

## Scope contract
Concepts the title names: Heap, Priority Queue. No subtitle. Curriculum `when` (undisplayed): top-K, k-th element, streaming median, merging sorted streams, scheduling. `core`: O(log n) push and pop, top-K largest uses a min-heap of size K. Chip: "O(n log k)." Tabs: Top K (LC 215), Heapify and pop / heap sort, Two heaps (LC 295).

| Aspect | Heap | Priority queue |
|---|---|---|
| Definition / invariant | idea.intro: parent no bigger than children, "Nothing else is promised"; why: siblings unordered | the term never appears in text, panels or messages (`grep -i priority src/lessons/heap/*` = no hit) |
| Array layout | how[0], 0-based `2i+1`, `2i+2`, `(i-1)//2`; array strip under the tree (Top K and heapify tabs) | n/a |
| Insert / sift-up | how[1], code, messages | not named as "push" in the PQ sense |
| Remove root / sift-down | how[2], code, messages | "pop" only in messages |
| Peek | "sits on top" (idea), no cost | never stated as O(1) |
| Build (heapify) | tab 2, code, pitfall 3 (O(n)) | n/a |
| Max-heap by negation | limits, pitfall 1, median panel (`-x`) | n/a |
| Top-K | how[4], example, tab 1 | n/a |
| Two-heap median | extra, pitfall 4, tab 3 | n/a |
| Costs | how[3] (about 20 swaps for a million), why (log n), chip O(n log k) | |
Missing or only touched: the term "priority queue" (and ADT versus implementation), peek O(1), a cost table, heap sort cost and in-place version, the "complete tree" shape requirement, the mirror top-K (max-heap of size K for the K smallest), Python `heapq` API (tab 1 and 2 panels are hand-written sifts).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 4 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 4 |

Tier 0 (`tier0-code-panels.md`): only `heap [median]` is flagged (`heapq`, `stream`). Triaged in F10: two Minors. The topk and heapify panels have no hits (they define their own sifts).

## Findings

### F1 (primary C3, also C5; Major) Legend swatches contradict the colours on screen
- Where: `model.ts` `assemble().legend`, `explain.ts` `watch.notice`, `src/lessons/TraceLesson.tsx` `LEGEND_CLASS`, `src/styles/styles.css` `.legend i`, `src/components/visuals/Tree.css`.
- Lesson says: legend "Compared with" (kind `range`) and "Settled sub-heap or answer" (kind `done`); notice: "the light blue node is the one it is compared with ... In the Top K tab the final root turns solid blue as the answer."
- Problem: `LEGEND_CLASS.range` is `''`, so the "Compared with" swatch is the default white square, but the compared nodes are `tree-node--visited` (light blue `--blue-soft` with blue border). `LEGEND_CLASS.done` is `round done` = black circle (`--ink`); black is only used for settled heapify nodes. The Top K final root and the two median roots are `answer` = solid blue (`--blue`), yet the legend says "or answer" next to a black swatch. In the final Top K step the other k nodes are all marked `visited` (light blue, legend "Compared with") although nothing was compared. The notice is right; the legend is not.
- Evidence: `Tree.css`: `.tree-node--visited { background: var(--blue-soft) ...}`, `.tree-node--done { background: var(--ink) ...}`, `.tree-node--answer { background: var(--blue) ...}`; `styles.css`: `.legend i.done { background: var(--ink); }`, no rule for `''`. Model dump (`dump.json`, topk preset 0 last step): marks `{0:'answer', 1:'visited', 2:'visited'}`.
- Proposed fix: legend `[{hot, 'Value being moved'}, {seen (round soft), 'Compared with or kept'}, {done, 'Settled in heapify'}, {answer, 'Answer'}]`; use `kind: 'seen'` for the compared swatch and add an `answer` entry (the legend type already has `answer: 'ans'`).
- Status: open

### F2 (primary C2; Major) "Priority Queue" is in the title but is never named, defined or taught as an abstract data type
- Where: `explain.ts` (all fields), `copy.tsx`, panels; `index.ts` has no subtitle.
- Lesson says: nothing; idea.title "A heap always hands you the smallest value fast"; when: "repeatedly take the next best item".
- Problem: a learner who searches for "priority queue" meets a lesson that only teaches the heap. The PQ operations (insert with a priority, peek the best, remove the best) are performed in the trace but never named, and there is no sentence that a priority queue is the interface and the heap is how it is built. Tuples as `(priority, item)` are not shown either.
- Evidence: `grep -i priority src/lessons/heap/*.ts*` has no hit. Bullinaria 8.2 p52: "Priority queues and binary heap trees"; the chapter uses the heap "as a priority queue" (8.5 p55: "To use a binary heap tree as a priority queue, we will regularly need to delete the root"). Python docs heapq: "Heap elements can be tuples ... assigning comparison values (such as task priorities)".
- Proposed fix: add to idea.intro: "A heap is the usual way to build a **priority queue**: a collection where you can add an item with a priority, look at the best item, and remove the best item. Here the smallest value has the best priority." Name the operations in how: push, peek (read slot 0), pop.
- Status: open

### F3 (primary C2; Minor) Operation costs are scattered and some are never stated; "heap sort" is labelled but not explained
- Where: `explain.ts` how[3], `copy.tsx` why, pitfall 3; curriculum chip; `index.ts` tab 2 label.
- Lesson says: chip "O(n log k)."; how[3]: "a push or a pop needs about 20 swaps at most"; tab label "Heapify and pop, heap sort".
- Problem: peek O(1), push O(log n), pop O(log n) and heapify O(n) are never listed together; heapify O(n) appears only in pitfall 3 and nothing on the tab shows it (no stat contrasts it with n pushes). The chip only fits tab 1, with no meaning given to n and k. Heap sort is in a tab label only; its cost (O(n) heapify plus n pops of O(log n) = O(n log n)) and that real heap sort is in place and unstable are not said; the panel builds a separate `out` list and also copies `h = nums[:]`, so it is not in place.
- Evidence: Bullinaria 8.10 p62 table: Binary heap Insert O(log2 n), Delete O(log2 n), Heapify O(n); Heapsort p73-74: "The average and worst-case time complexities of the entire Heapsort algorithm ... O(n log2 n)" and "there is no way to render the Heapsort algorithm stable"; panel `heap_sort` (`h = nums[:]`, `out = []`).
- Proposed fix: add one line to how[3] or extra: "Peek is O(1) (slot 0). Push and pop are O(log n). Building a heap from n values with heapify is O(n). Popping everything gives heap sort, O(n log n)." Change the chip to "Top-K O(n log k); push and pop O(log n); heapify O(n)." Label the tab "Heapify and pop (heap sort idea)" or note "the in-place version swaps the root to the end of the array".
- Status: open

### F4 (primary C1; Minor) "Python has only min-heaps" is out of date
- Where: `explain.ts` `limits.body`; `copy.tsx` `pitfalls[0]`.
- Lesson says: "Python has only min-heaps, so negate the numbers to get the effect of a max-heap."
- Problem: since Python 3.14 `heapq` has `heapify_max`, `heappush_max`, `heappop_max`. Negation is still right for older Pythons and still common on LeetCode.
- Evidence: https://docs.python.org/3/library/heapq.html : "heapq.heapify_max(x) ... Added in version 3.14", "heapq.heappush_max(heap, item) ... Added in version 3.14". `python3 3.15.2` shows `heapify_max`, `heappop_max`, `heappush_max` in `dir(heapq)`.
- Proposed fix: "`heapq` is a min-heap (Python 3.14 added `_max` variants; on older versions negate the values or keys)."
- Status: open

### F5 (primary C1; Minor) Pitfall 3 states the worst case as if it were the general cost, and gives half the reason
- Where: `copy.tsx` `pitfalls[2]`.
- Lesson says: "Building a heap by pushing n values costs O(n log n); bottom-up heapify costs O(n), because most nodes are leaves that never move."
- Problem: n pushes cost O(n log n) in the worst case (each new value smaller than everything, for a min-heap, such as a descending input); on random input the average is about 1.3 swaps per push, O(n). The reason for heapify's O(n) is that the sift cost of a node is its height and most nodes are near the bottom (the sum over levels of 2^i (h - i) is about 2^(h+1)); "leaves never move" explains only half the nodes.
- Evidence: `cost.py`: n = 100000, descending input: push 1,468,946 swaps vs heapify 99,990; random input: push 128,425 swaps. Bullinaria 8.6 p56: "insert the n items one by one ... would clearly have overall time complexity of O(n log2 n)"; p58: "at each level as you go down the tree, there are more nodes, and fewer potential bubble down steps ... O(2^(h+1)) = O(n)".
- Proposed fix: "Pushing n values one by one costs O(n log n) in the worst case; bottom-up heapify costs O(n), because half the nodes are leaves that never move and most of the rest only sink a level or two."
- Status: open

### F6 (primary C1, also C5; Minor) The shape requirement (complete tree) is never stated
- Where: `explain.ts` idea.intro, how[0].
- Lesson says: "you draw the values as a tree ... Nothing else is promised."; how[0]: "Store the tree in a plain array".
- Problem: the order rule is the only property named, yet array storage, "first free slot at the bottom" and "move the last value to slot 0" depend on the tree being complete (filled level by level, left to right); the word appears only in step messages ("The shape stays complete"). "Nothing else is promised" reads as if no shape rule exists.
- Evidence: Bullinaria 8.2 p52: "A binary heap tree is a complete binary tree which is either empty or satisfies ..." ; Python docs: list with `heap[k] <= heap[2*k+1]` and `heap[k] <= heap[2*k+2]`.
- Proposed fix: idea.intro: "...you draw the values as a tree filled level by level, left to right (a complete tree), and every parent must be no bigger than its children. Nothing else about the order is promised."
- Status: open

### F7 (primary C3; Minor) Ordinal grammar "1-th", "2-th", "3-th" in the problem line and step messages
- Where: `model.ts` `buildTopK` (`problem`, `done` message, `verifyText` detail).
- Lesson says: "Stream [5, 2, 8, 1, 9, 3, 7], find the 3-th largest"; "Matches brute force: 3-th largest is 7".
- Problem: wrong ordinals for k = 1, 2, 3 (and every k with the typed input).
- Evidence: `dump.json` problem lines and verify text; `inv.txt`: `k=1 ... 1-th largest is 9`.
- Proposed fix: write "the k = 3 largest, so the answer is the 3rd largest" or compute an ordinal helper (1st, 2nd, 3rd, 4th).
- Status: open

### F8 (primary C1; Minor) Pitfall 2 wording: "the other child above its new parent"
- Where: `copy.tsx` `pitfalls[1]`.
- Lesson says: "Swapping with the wrong one leaves the other child above its new parent and breaks the rule."
- Problem: the other child sits below its new parent; what is broken is that it is smaller than that parent. "Above" can be read geometrically and says the opposite of the tree.
- Evidence: example min-heap `[9, 2, 3]`: swapping 9 with 3 gives `[3, 2, 9]`, where child 2 < parent 3 (heap rule broken). The model message says the safe choice "would then sit above the other child".
- Proposed fix: "Swapping with the larger child puts it above the smaller one, so the smaller child is now less than its parent and the rule breaks."
- Status: open

### F9 (primary C4; Minor) No row for the heapify tab, and the mirror top-K (K smallest, 973) and key negation (1046) are used by rows but not shown
- Where: `curriculum.ts` rows 973 ("Max-heap of size k by distance") and 1046 ("Max-heap (negated values)"); `index.ts` tab 2.
- Problem: the lesson teaches only "K largest with a min-heap". 973 and the same trick for "K smallest" need the opposite heap (a max-heap of size K keeps the K smallest), and 1046 needs a max-heap by negation; the only negation example is the median panel. The heapify and heap sort tab has no matching problem (912 Sort an Array lives in sorting). Row order and difficulty are fine (E, E, M x6, H x3). 215 also in sorting as quickselect: justified, since 215's standard solutions are quickselect (sorting lesson) or a size-k min-heap (this lesson), and both rows say so ("Quickselect, average O(n) (or a heap)" / "Size-k min-heap").
- Evidence: `curriculum.ts` rows; lc-snapshot tags (all rows carry `Heap (Priority Queue)`).
- Proposed fix: add a sentence to limits: "For the K smallest, flip it: keep a max-heap of size K (negate values in Python); the root is the one to evict." Optionally add 912 as a heap-sort cross-reference note.
- Status: open

### F10 (primary C5; Minor) Median panel: missing import, undefined `stream`, and the negation of `lo` is not shown
- Where: `model.ts` `MEDIAN_CODE`.
- Lesson says: panel `heapq.heappush(self.lo, -x)`, `for x in stream:`.
- Problem: tier 0 hits confirmed. Run verbatim in a fresh namespace: `NameError: name 'stream' is not defined` (`heapq` is also not imported; with `{'heapq': heapq}` supplied `stream` still fails). Neither blocks a how-step (the logic is all in `MedianFinder`), so both are Minor. Also the displayed panel never says that `lo` holds negated values (the source comment is a JS comment, not on screen), while the tree titled "Lower half: max-heap" shows the original positive values; a learner cannot map `-self.lo[0]` to the tree root without that note.
- Evidence: `chk.py`: `median verbatim: NameError name 'stream' is not defined`; with `heapq` and no driver loop: 3000 random streams, running median equals `statistics.median`, `len(lo)-len(hi)` always 0 or 1, every lower value <= every upper value.
- Proposed fix: add `import heapq` as line 0 and `stream = [5, 15, 1, 3, 8, 7]`; comment line 1 `# lo is a max-heap stored as negated values`.
- Status: open

### F11 (primary C5; Minor) Median text: "sizes within one of each other" versus the real invariant, and "a few swaps"
- Where: `explain.ts` `extra.body`; `model.ts` invariant.
- Lesson says: "Keep the sizes within one of each other, and every new value costs only a few swaps." Model invariant: "the lower half has the same size or one more."
- Problem: the code keeps `len(lo) - len(hi)` in {0, 1}, and that is what makes the median `-lo[0]` for odd counts; "within one" allows hi bigger, which the code forbids, and nothing tells the learner which half takes the extra value. "A few swaps": each add is up to three heap operations of O(log n), so O(log n) per value; the median read is O(1).
- Evidence: `inv.txt` and `chk.py` (invariant checks above); panel lines 5-9.
- Proposed fix: "Keep the lower half the same size as the upper half or one bigger, so the median is the lower root (odd count) or the average of both roots (even count). Each new value costs O(log n); reading the median is O(1)."
- Status: open

### F12 (primary C5; Minor) The Comparisons tile undercounts the sift-down comparisons it is said to count; the median tab has no array under the tree
- Where: `explain.ts` `watch.notice`; `model.ts` `Tracer.count`, `assemble.stats`; `Visual.tsx` (`showArray`).
- Lesson says: "Watch the tree and the array under it ... the Comparisons and Swaps tiles count the work."
- Problem: `count` increments COMPARISONS only for the parent-versus-chosen-child test (`cmp` events); the child-versus-child choice (`pick` events and line 8 of the panel, `h[c+1] < h[c]`) is not counted, so sift-down does two compares per level in the code and the tile shows one (Bullinaria counts 2 per level). Second, the median variant sets `showArray: false`, so the "array under the tree" does not exist on that tab.
- Evidence: model `Tracer.count` (`if (e.t === 'cmp') this.cmps++`); Bullinaria 8.6 p58: "each with 2 comparisons". `model.ts` median `showArray: false`.
- Proposed fix: count `pick` events too (or rename the tile "PARENT CHECKS"), and say "In the Top K and heapify tabs the array sits under the tree".
- Status: open

### F13 (primary C5; Minor) The tournament analogy does not map cleanly
- Where: `explain.ts` `analogy`.
- Lesson says: "Each player stands above the two players they beat, and the better player is the one with the smaller value."
- Problem: in a knockout bracket the players are the leaves and an inner node is a match winner (the same player appears on several levels, and the champion beat only the finalist); in a heap every value is a node once and an inner node is not the winner of its children. "Climbs while they beat their parent" has no tournament equivalent (a newcomer never plays a parent). Also "better = smaller" is the reverse of intuition. Mapping: tree = bracket (ok), value = player (ok), root = champion (ok), sift-up = no counterpart, sift-down = "sinks until the players below are no better" (ok), siblings unordered = ok.
- Evidence: reading of `analogy.body`; Bullinaria 8.2 p52 defines the heap by "priority of the root is higher than (or equal to) that of its children", with no match structure.
- Proposed fix: replace with a company chart (or a pecking order) where each person ranks at least as high as their direct reports, or keep the bracket but say "a pecking order" rather than "knockout".
- Status: open

### F14 (primary C1; Info) Index convention differs from the PDF, as it should
- Where: `explain.ts` how[0].
- Lesson says: "numbered from 0. Slot `i` has its children at `2i+1` and `2i+2`, and its parent at `(i-1)//2`".
- Evidence: Bullinaria 8.1 p51 uses 1-based indexing ("children ... have indices 2i and 2i + 1. The parent ... has index i/2") and a max-heap; Python docs heapq: "We use zero-based indexing" and the min-heap invariant. The lesson, the panels, the array strip (indices 0..n-1) and the messages ("slot 0") all use the 0-based form consistently. A student with the PDF could add one sentence: "Textbooks often start at 1 (children 2i and 2i+1)".
- Status: open (optional note)

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "every parent ... must be no bigger than its children ... Nothing else is promised" (min-heap order, siblings unordered) | Bullinaria 8.2 p52; python docs; `inv.txt`: `isHeap` holds at every settled step of 2000 random runs on all tabs | ok (shape omitted, F6) |
| children `2i+1`, `2i+2`, parent `(i-1)//2`, 0-based | python docs "zero-based indexing"; `cmp.py` panel code vs model on 3000 inputs | ok, consistent across text, panel, strip |
| sift-up swaps while smaller than parent; sift-down picks the smaller child, swaps if smaller than the value | `cmp.py`: final heap array and evicted list of panel equal the model's for 3000 random (stream, k) | 0 mismatches |
| "A tree of 1,000,000 values is only about 20 levels deep" | floor(log2 1e6) = 19, 20 levels | ok |
| "For the k largest values, keep a min-heap of size k ... remove the root" | `chk.py` panel `kth_largest` vs `sorted(a, reverse=True)[k-1]`, 5000 inputs; `cmp.py` heap contents equal `heapq.nlargest(k, a)` as multisets | 0 mismatches |
| Heapify panel (`range(len(h)//2 - 1, -1, -1)`, sift_down) and heap sort | `chk.py`: `heap_sort` equals `sorted` on 5000 inputs (including empty); built array equals model's `built` array on 3000 inputs | ok |
| Median panel: lo max-heap by negation, hi min-heap, median `-lo[0]` or average | `chk.py`: 3000 random streams, all running medians equal `statistics.median`; sizes differ by 0 or 1; max(lo) <= min(hi) | ok (import and `stream` missing, F10) |
| Every preset verifies (`verify.ok`) and k = 1..6 on the custom input | `dump.json`, `inv.txt` | all true |
| Pitfall 1 "top-K largest needs a min-heap" | same as above | ok |
| Pitfall 4 "push through the other heap before rebalancing" | matches panel lines 3-6 | ok |
| Explainer's by-hand table | `res.json` and C3 section below | all rows reproduce |
| "heapify O(n)" (pitfall 3) | Bullinaria 8.6 p58: "complexity class of heapify is actually O(n)"; `cost.py` swaps 99,990 at n = 100000 | ok (wording, F5) |
| "Python only min-heap ... negate" | docs | partly out of date (F4) |
| Step-to-code-line mapping | model `UP`, `DOWN`, `M+k` constants against `SIFT_CODE`, `TOPK_CODE`, `HEAPIFY_CODE`, `MEDIAN_CODE` | every step line points at the matching source line (median `next` points at `mf.add(x)`, line 12, rather than the `for`, line 11, trivial) |

## Features checked
- Variants: Top K (LC 215), Heapify and pop, Two heaps (LC 295): all exist and run. The "third tab" in extra.body is the Two-heap tab (order matches `index.ts`).
- Custom input "or type k (1 to 6)": exists on tab 1 only; works for k = 1..6 (default stream has 7 values).
- Presets: 4 per tab; "Fewer than k values" returns None as the panel does; "Single value" tabs ok.
- "Comparisons and Swaps tiles": exist (COMPARISONS, SWAPS); see F12 for what they count. "Orange node", "light blue node", "solid blue answer": match the CSS (F1 only concerns the legend).
- "the array under it": present on tabs 1 and 2, absent on tab 3 (F12).
- Label "LC 215": the tab-1 panel (`kth_largest(nums, k)`) solves LC 215 (k <= n there; returns None for n < k, an extra case). Label "LC 295": tab-3 panel is the LC 295 class (method names `add`/`median` instead of `addNum`/`findMedian`; returns a float for even counts, as LC requires). LC 703 appears only in a source comment, not in text.

## Data hygiene (fields the learner does not see)
- `when`: "scheduling by earliest or lowest cost" and "merging sorted streams" have rows (253, 23) but no lesson text beyond `when` in explain.ts; fine.
- `template`: `heappush; if len(h) > k: heappop  # h[0] is the k-th largest` is correct only when the input has at least k values; `heapq` is not imported. Minor.
- `visualization`: "heap as a tree and as an array side by side" is true on tabs 1-2 only (tab 3 shows two trees, no array). Minor.
- `core` is correct ("O(log n) push and pop", "min-heap of size K"), and says nothing about heapify or peek.

## C3 by-hand table recomputation
Command: `buildTopK([5, 2, 8, 1, 9], 3)` (real model, `res.json`) plus the Python panel code (`cmp.py` sift functions).

| Next value | Lesson heap after | Lesson evicted | Recomputed heap after | Recomputed evicted |
|---|---|---|---|---|
| 5 | [5] | nothing | [5] | nothing |
| 2 | [2, 5] | nothing | [2, 5] | nothing |
| 8 | [2, 5, 8] | nothing | [2, 5, 8] | nothing |
| 1 | [2, 5, 8] | 1 | after sift-up [1, 2, 8, 5], evict 1, last leaf 5 to root and sift down: [2, 5, 8] | 1 |
| 9 | [5, 9, 8] | 2 | [2, 5, 8, 9] then evict 2: [9, 5, 8] then sift down: [5, 9, 8] | 2 |
| end | [5, 9, 8], root 5 | | [5, 9, 8], root 5 = 3rd largest of 5, 2, 8, 1, 9 (9, 8, 5) | |
No row differs. The example input is not a preset; it is a 5-element stream and the model produces the same rows. "It climbed to the root, then left" is right (1 swaps twice, to slot 0). The table needs the heap (the root is the value to evict); sorting would also do it, but the lesson's point is the bounded size.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 703 | Kth Largest Element in a Stream (Easy) | good | Size-k min-heap, exactly tab 1; tags include BST (a rival approach, not the standard one) |
| 1046 | Last Stone Weight (Easy) | good | Max-heap; negation trick not demonstrated in the lesson (F9) |
| 215 | Kth Largest Element in an Array (Med) | good | Size-k min-heap is a standard solution; also in sorting as quickselect (tags: Heap, Quickselect, Sorting, Divide and Conquer); both listings justified; this is the tab-1 label |
| 347 | Top K Frequent Elements (Med) | good | Count then heap of size k; bucket sort is the O(n) alternative, stated |
| 973 | K Closest Points to Origin (Med) | good (mirror) | Max-heap of size k keeps the K smallest, the opposite of what the lesson teaches (F9) |
| 621 | Task Scheduler (Med) | weak | Heap plus cooldown queue works but the O(n) formula (also in greedy) is the standard answer; the note says so |
| 355 | Design Twitter (Med) | good but heavy | k-way merge of recent tweets; needs hash map and lists as well (tags Design, Hash Table, Linked List); thin note |
| 253 | Meeting Rooms II (Med, premium) | good | Min-heap of end times; premium marked (`paid: true` in snapshot); also in intervals; Unverified statement, fit rated from title and tags |
| 295 | Find Median from Data Stream (Hard) | good | Exactly tab 3 |
| 23 | Merge k Sorted Lists (Hard) | good | Heap of heads; also in linked-lists |
| 502 | IPO (Hard) | good | Sort by capital plus max-heap of profits |
Order: E, E, M, M, M, M, M, M, H, H, H: rises correctly. No duplicates in the list. No row needs "build a heap from an array" (heapify tab); no problem for an Easy first row besides 703/1046 (both Easy). Premium 253 is the only premium row.

## C5 consistency notes
| Analogy element | Concept element |
|---|---|
| knockout tournament tree | the heap tree (inexact, F13) |
| player | value |
| better player = smaller value | min-heap order |
| champion at the top | root |
| newcomer climbs while they beat their parent | sift-up (no tournament counterpart) |
| champion leaves, bottom player steps in and sinks | pop: last value to root, sift-down |
| "only one path of the tree is touched" | O(log n) |

Idea -> how -> code mapping (tab 1): how[0] (array layout) -> `(i - 1) // 2`, `2 * i + 1` in panel lines 1-2, 7, array strip with 0..n-1; how[1] -> `h.append(x)` + `sift_up` (lines 15-16); how[2] -> `h[0] = h[-1]; h.pop()` + `sift_down` (18-19, sift lines 5-11); how[3] -> no line (cost claim); how[4] -> `if len(h) > k` (line 17). Tab 2 (no how-step): heapify loop line 14 and pops 17-21 have no explainer step beyond pitfall 3; the heap sort tab is covered only by step messages. Tab 3: the explainer has only `extra` and pitfall 4 for the two-heap method (no how-steps), which is thin but taught in tab and messages.
Contradictions between displayed texts: none beyond F1, F11, F12. Idea, when, limits and pitfalls use "min-heap", "root", "evict" the same way.
A newcomer could predict rows 1 and 2 of the example from idea plus how[1] and [4]: yes ([5], then 2 climbs above 5 giving [2, 5]).

## Unverified claims
- LeetCode statements for 253 (premium) and the quality of the 621/355 notes beyond tags: not fetched; fit rated from titles, tags and the standard solutions.
- The `Heap (Priority Queue)` tag appears on every row of the list (snapshot), which agrees with the topic but says nothing about how central it is in 621 and 355.

## Resolution
- F1 fixed: legend now Value being moved (hot), Compared with / Top K kept values (soft), Settled in heapify (done), Answer (answer); watch notice matches.
- F2 fixed: intro defines a priority queue (push / peek / pop) and says a heap is the usual implementation; full ADT walkthrough is in the TODO file.
- F3 fixed: how[3] states peek O(1), push/pop O(log n), heapify O(n), heap sort O(n log n); tab label gives the cost and "copies the array"; done message notes the in-place version; complexity chip lists per-operation costs.
- F4 fixed: limits and pitfall 1 say heapq is a min-heap, 3.14 added `_max` functions, negate on older versions.
- F5 fixed: pitfall 3 says worst case and gives the fuller reason.
- F6 fixed: intro states the complete-tree shape.
- F7 fixed: ordinal helper (1st, 2nd, 3rd, 4th) in the problem line and messages.
- F8 fixed: pitfall 2 reworded; the pick message no longer says "above the other child" in a misleading way.
- F9 fixed: 1046 row already existed (Easy, verified via GraphQL); notes rewritten for 973 (mirror top-K), 1046 (negation) and others; limits mention the K-smallest flip; heapify tab row is 1046 note plus TODO for a dedicated tab.
- F10 fixed: median panel preamble has `import heapq`, `stream` for the preset, and a comment that lo holds negated values while the tree shows positives.
- F11 fixed: extra text and invariant say the lower half is the same size or one bigger; O(log n) per value, O(1) median.
- F12 fixed: tile renamed PARENT CHECKS and the notice says what it counts; notice says the median tab has no array.
- F13 fixed: analogy replaced with a company chart.
- F14 todo: optional 1-based indexing note.
