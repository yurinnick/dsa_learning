# binary-search-trees: Binary Search Trees

Reviewed: 2026-11-29 · Commit: d760258 · Sources used (cited): Bullinaria PDF Ch 7 (7.3 p42, 7.6 p43-44, 7.7 p44-45, 7.8 p46, 7.9 p47; printed page numbers); Wikipedia Binary search tree https://en.wikipedia.org/wiki/Binary_search_tree ; Princeton algs4 https://algs4.cs.princeton.edu/32bst/ ; `docs/content-review/lc-snapshot.json` (tags); code I ran: `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/bst/chk.py` (Python) and a throwaway vitest file (deleted) whose output is `.../scratchpad/bst/dump.txt` · Fetched, not cited: none. Not read: LeetCode statements (relied on snapshot tags and the well-known statements).

## Scope contract
Concepts the title, `when` and `core` name: BST ordering rule, O(h) search/insert/lookup, delete (curriculum `when`: "insert, delete and lookup"), inorder is sorted, validity is about ranges.
Taught: ordering invariant (subtree, not child, in `idea` and `limits`), insert path and its O(h) cost with the chain example, validate with (lo, hi) windows, kth smallest by iterative inorder (sorted ribbon), duplicates (insert returns unchanged, validate rejects), strict bounds, inf vs INT_MIN.
Missing or only touched: delete (no variant, no text; only LC 450 row, `when` and the "per op" chip), a stand-alone search (insert path doubles as search), predecessor/successor, balancing/AVL/B-trees (not mentioned at all, so the lesson does not claim self-balancing, but also never says the chain can be fixed), average O(log n) for random insertion order, recursive vs iterative insert.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 1 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | pass | 0 | 0 | 0 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

## Findings

### F1 (primary C1; Major, borderline Blocker as it is a plainly false sentence) Pitfall claims `lo <= n.val` alone would accept `[2, 2, 2]`
- Where: `copy.tsx` `pitfalls[1]`.
- Lesson says: "Use strict bounds. With duplicates, `lo <= n.val` would accept `[2, 2, 2]`, which the usual LeetCode definition rejects."
- Problem: with the lesson's own code and only the low bound relaxed (`lo <= n.val < hi`), the left child `2` gets window (-inf, 2) and fails `2 < 2`, so `[2,2,2]` is still rejected. It is accepted only if both bounds are non-strict. A learner who tests the claim will find it false.
- Evidence: ran `v2` (`lo<=val<hi`) and `v3` (`lo<=val<=hi`) on `Node(2,Node(2),Node(2))`: output `[2,2,2] strict False lo<=,hi< False both<= True`.
- Proposed fix: "Use strict bounds on both sides. With `lo <= n.val <= hi` the tree `[2, 2, 2]` would pass, but the usual LeetCode definition (LC 98) rejects equal values. (Relaxing only one side still rejects it here, but then `[2, 2]` with the duplicate on the other side would pass: use `<` on both.)" Verify the last clause before using it; simplest is to drop the parenthesis.
- Status: open

### F2 (primary C2; Minor) Delete is never taught although `when`, the "per op" chip and LC 450 rely on it
- Where: `curriculum.ts` `when` ("insert, delete and lookup"), `complexity` ("O(h) per op"), problem row 450; no variant, how-step or pitfall about deletion.
- Lesson says: row 450 "Leaf, one child, or two children (replace with the inorder successor)." That sentence is the only teaching of delete on the page.
- Problem: the three delete cases are standard (Bullinaria 7.7 p44: "If the node in question is a leaf, just remove it ... If the node has two non-empty sub-trees, find the 'left-most' node occurring in the right sub-tree"; Wikipedia lists the same cases and says "Alternatively, the in-order predecessor can also be used"). The row note is correct but the learner meets a Medium with no worked case. Title does not name delete, so Minor.
- Evidence: Bullinaria p44-45; Wikipedia BST "If Z has both left and right children, the in-order successor of Z, say Y, displaces Z"; grep of `explain.ts`/`copy.tsx` for "delete" returns nothing.
- Proposed fix: one sentence in `explainer.extra` or `limits`: "Deleting a leaf just removes it; a node with one child is replaced by that child; a node with two children takes the value of its inorder successor (the smallest node in its right subtree, or the predecessor on the left), which is then removed. LC 450 practises this." Or scope it out explicitly.
- Status: open

### F3 (primary C2; Minor) Balancing is never mentioned, so the chain example has no remedy and the lesson does not say it only covers plain BSTs
- Where: `explain.ts` `extra.body`; `copy.tsx` `pitfalls[3]`; LC 108 row.
- Lesson says: "the tree becomes a straight chain: 1,000 nodes then means up to 1,000 steps, no better than scanning a list."
- Problem: true, but Bullinaria 7.10-7.11 (p48-49) and algs4 cover balancing (AVL, red-black) as the standard answer; the lesson neither claims self-balancing (good) nor says that balanced variants exist. Also unstated: average height is O(log n) for random insertion order (Bullinaria 7.6 p44: "the average height of a binary search tree turns out to be O(log2 n)"; algs4: "~ 2 ln N (about 1.39 lg N) compares"). My simulation: 50 random orders of 1000 keys gave average height 22.0 (about 2.2 log2 n), against 10 for a perfectly balanced tree and 1000 for sorted order.
- Evidence: `chk.py`: `sorted 1000 height 1000`, `insert 1001 comparisons into chain 1000`, `balanced 1000 height 10 max cmps 10`, `random 1000 avg height 22.02`. The lesson's "about 10 steps" and "up to 1,000 steps" both reproduce.
- Proposed fix: add to `extra`: "Random insertion order usually keeps the tree fairly short (about 1.4 log2 n comparisons on average); self-balancing trees such as AVL or red-black guarantee O(log n), but this lesson uses the plain BST."
- Status: open

### F4 (primary C4; Minor) Row order: the only Easy row (108) is fifth, after four Mediums
- Where: `curriculum.ts` problems of `binary-search-trees`: 98, 230, 235, 450, 108, 701.
- Problem: README row-order rule. 701 (insert, the lesson's first tab) is last; 108 Easy is fifth. Snapshot difficulty: 108 Easy, all others Medium.
- Evidence: `lc-snapshot.json` entries for 98/230/235/450/108/701.
- Proposed fix: order 108, 701, 98, 230, 235, 450 (or 701, 108, ...). 108 is also the row that touches balance (middle element as root gives a height-balanced tree, see F3).
- Status: open

### F5 (primary C5; Minor) Insert code panel uses `Node`, which is never defined or described
- Where: `model.ts` `INSERT_CODE` line 1 (`return Node(val)`) and lines 7-8; `tier0-code-panels.md` flags `Node`.
- Triage: a fragment, not a bug. The panel as shown raises `NameError: name 'Node' is not defined` on the first call (ran `exec` of the panel then `insert(None, 3)`). With `class Node: def __init__(s,v,l=None,r=None): s.val=v; s.left=l; s.right=r` supplied, it is correct: 3000 random insert sequences (0 to 15 values in 0..30) matched `sorted(set)` inorder, a literal all-pairs ordering check, `valid()` and `kth_smallest` for every k including k > n. The how-steps do not rely on any behaviour of `Node` beyond `.val/.left/.right` and a constructor taking a value. No how-step is unreproducible, so not a Major.
- Proposed fix: add a comment line `# Node(val) has .val, .left, .right` or a two-line `class Node` header. The validate and kth panels need nothing (`from math import inf` is present in validate).
- Status: open

### F6 (primary C5; Minor) The equality check (code line 4) is highlighted only for the duplicate case; how step 2 says to compare every time
- Where: `explain.ts` `how.steps[1]` ("Compare the new value `val` with `cur.val`. If they are equal ... stop"); `model.ts` `insertTrace`.
- Problem: on every non-duplicate step the trace jumps from `cur: 8` (line 2) straight to line 5 (`nxt = ...`), so line 4 never lights up for ordinary insertions; the Comparisons tile counts only the less/greater decisions (3 for insert 5, matching the by-hand "3 comparisons"). A learner cannot see the equality test happen. Dump: step 1 "5 is less than 8 ..." is `L5`.
- Proposed fix: set `line: 4` on the decision step's message, or mention in the step text "not equal, and 5 is less than 8".
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "every value in a node's left subtree is smaller than the node, and every value in its right subtree is larger" (`idea.intro`) | Bullinaria 7.3 p42 "All values occurring in the left subtree are smaller than that of the root"; algs4 "larger than the keys in all nodes in that node's left subtree" | OK, stated at subtree level, strict |
| "A node can beat its parent and still sit on the wrong side of a grandparent" (`limits`) | `bad deep node` preset: 6 is the right child of 3 (6 > 3) but not < 5; `valid()` False, brute False | OK |
| "Checking only left.val < node.val < right.val misses a node that beats its parent but not a grandparent" (`pitfalls[0]`) | same preset | OK |
| Duplicates: insert "keeps values unique"; validate rejects `[2,2,2]` | Bullinaria 7.3 p42 "we shall assume that all the items ... are distinct"; LC 98 strict; ran `valid` on `[2,2,2]` -> False | OK (policy is stated in step message only; Wikipedia notes other conventions put equal keys left, see F3 note) |
| "Each step goes down one level, so insert costs as many steps as the tree is tall" | Bullinaria 7.6 p43 "at most as many comparisons as the height of the tree plus one"; algs4 "proportional to the height of the tree, in the worst case" | OK |
| "balanced tree of 1,000 nodes ... about 10 steps"; "1, 2, 3, ... in order ... straight chain ... up to 1,000 steps" | `chk.py`: balanced height 10, max 10 comparisons; sorted insert height 1000, 1000 comparisons for the next insert | OK |
| "Cost is O(h), not O(log n) ... sorted values builds a chain" (`pitfalls[3]`) | same run; Bullinaria p43 figure (3,2,1 gives a chain) | OK |
| "Inorder order comes for free ... nodes come out sorted and the kth pop is the kth smallest" (`why`) | Bullinaria 7.9 p47 printInOrder; Wikipedia "non-decreasing key sequence"; kth panel vs `sorted(S)[k-1]` for 3000 random trees and all k | OK |
| "Use -inf and inf, not INT_MIN and INT_MAX" | strict window with a node holding INT_MIN would fail `lo < val`; LC 98 allows -2^31 | OK |
| Validate panel (`lo < n.val < hi`, passes `n.val` as new bound) | 20000 random trees (values 0..8, depth 4, duplicates, arbitrary shapes) vs all-pairs brute force | 0 mismatches |
| Kth panel, iterative inorder with `k -= 1` | same random runs; presets k=3 -> 4, k=7 -> 9, k=9 -> None, left-heavy k=4 -> 4 | OK |
| TS models: `verify.ok` on all 12 presets, plus 3000 random trees for insert, validate (random level arrays), kth; every `step.line` inside the code array | vitest dump: `random bad=0`, all preset verify true | OK |
| Step messages: "Window here", "unchecked nodes" arithmetic | bad deep node: 7 nodes, 4 checked, message says 3 unchecked | OK |
| No colour claims in `watch.notice`; legend words "Current", "Compared on the way down", "New node", "WINDOW", "Stack", sorted ribbon exist in `model.ts`/`Visual.tsx` | read `model.ts`, `Visual.tsx` | OK |
| Insert tab "Insert, LC 701", validate "LC 98", kth "LC 230" | snapshot: 701 Insert into a Binary Search Tree, 98 Validate Binary Search Tree, 230 Kth Smallest Element in a BST | OK |

## Features checked
Variants insert / validate / kth exist, each with presets and (insert, kth) a custom input. "Stack" lane, WINDOW strip and sorted ribbon exist (`Visual.tsx`). Presets labelled LC 701 and LC 230 include inputs outside the LeetCode constraints (insert 6 is a duplicate; LC 701 guarantees the value is not in the tree; k = 9 on 7 nodes; LC 230 guarantees 1 <= k <= n): Info, they are labelled as edge cases. No toggles or counters are promised that do not exist.

## Data hygiene (fields the learner does not see)
- `curriculum.ts` `template` is truncated: `"def valid(n, lo=-inf, hi=inf):\n    return not n or (lo "` (ends mid-expression). Minor. Fix: `return not n or (lo < n.val < hi and valid(n.left, lo, n.val) and valid(n.right, n.val, hi))`.
- `when` promises delete (see F2).
- `core` "left < node < right gives O(h) search. Validity is about ranges" is correct but "left < node < right" is the child-level shorthand the lesson warns against; consider "every node in the left subtree < node < every node in the right subtree".

## C3 by-hand table recomputation
Ran in `chk.py` with the lesson's tree `fromlvl([8,3,10,1,6,None,14])` and the insert panel: search path for 5 is `[8, 3, 6]`, 5 is attached as the left child of 6, inorder after insert `[1, 3, 5, 6, 8, 10, 14]`. Lesson table: 8 (smaller, go left to 3, rules out 10 and 14), 3 (larger, go right to 6, rules out 1), 6 (smaller, left slot empty), attach: all four rows match; "3 comparisons", "3 of the 6 existing nodes" and the final sorted list match. The by-hand example shares the `insert 5` preset (same tree, same value); the model dump for that preset gives the same path and ends with "Attach 5 as the left child of 6", 3 comparisons, 7 nodes. The example needs a BST (the "rules out" column is the subtree being skipped). Last row is the answer for the input. No differing row.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 98 | Validate Binary Search Tree (Med) | good | Tags Tree, DFS, Binary Search Tree. Row "Pass (lo, hi) bounds down, or check inorder is strictly increasing" is true and is the validate tab. |
| 230 | Kth Smallest Element in a BST (Med) | good | Iterative inorder, stop at k: matches the kth tab. |
| 235 | Lowest Common Ancestor of a BST (Med) | good (not animated) | Standard solution walks down using the BST ordering; note is correct (assumes p and q exist, distinct). Easier than 98 conceptually, but Med. Tags add Lowest Common Ancestor. |
| 450 | Delete Node in a BST (Med) | good (not taught, F2) | Note correct; predecessor is an equal alternative. |
| 108 | Convert Sorted Array to BST (Easy) | good as a bridge to balance | Middle element as root, recursively: standard; yields a height-balanced BST. First/easiest row but listed fifth (F4). |
| 701 | Insert into a BST (Med) | good | The insert tab; note "Follow comparisons to a null spot" is true. Listed last (F4). |
No duplicates within the topic; none of the six numbers appears in another topic's rows (`grep` of `curriculum.ts`). No premium rows. Missing but plausible: LC 700 Search in a BST (Easy), LC 653 Two Sum IV BST, LC 173 BST Iterator (Unverified, not checked against the snapshot).

## C5 consistency notes
Analogy mapping: crossroads = node; sign number = node value; left/right path = children; dead end = empty slot where a new number belongs; "trail from far left to far right lists numbers smallest to largest" = inorder. One to one, no leftovers.
Step to code (insert): 1 start/empty -> lines 1-2; 2 compare/equal -> line 4 (only lit on duplicates, F6); 3 choose child -> line 5; 4 empty slot -> lines 6-8; 5 move down -> line 10. In order, all present. The how section is "How insert works" only; validate and kth have no how-steps (their cost and logic live in step messages and `why`), acceptable for a three-tab lesson but the how title makes the other tabs look uncovered.
Consistency of idea, limits, why, pitfalls: all use "subtree" and strict `<`; `limits` says "all nodes below it" and pitfalls agree. Only F1 contradicts the code.
First two rows predictable from idea, analogy, how: yes.

## Unverified claims
LC 235/450/108 statements were not re-fetched (judged from snapshot tags and known standard solutions). Premium: none. Average-case 1.39 lg N from algs4 is cited, the lesson does not state it.

## Resolution
- F1: fixed. Pitfall now says both bounds must be strict; `lo <= n.val <= hi` is what would accept `[2, 2, 2]`.
- F2: todo (delete tab in `fixes/binary-search-trees.todo.md`). LC 450 removed from rows; `when` and the chip no longer promise delete.
- F3: fixed. Extra card has a second paragraph on random insertion order and self-balancing trees (AVL, not covered); chain pitfall mentions AVL.
- F4: fixed. Rows reordered 108, 701, 98, 230, 235 (701 is Medium on LeetCode, verified by GraphQL, so only 108 is Easy); no row added.
- F5: fixed. Insert panel now has a `Node` class preamble; checked against the presets (inorder 1,3,5,6,8,10,14 for insert 5, duplicate unchanged, empty tree).
- F6: fixed by text. The equality test is shown as `equal: False` beside its line on every non-duplicate step; how-step 2 and the decision-step message now say so.
- Hygiene: `template` completed, `core` reworded to subtree level, `complexity` says per insert.
