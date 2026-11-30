# trees: Trees: DFS, BFS, Traversals

Reviewed: 2026-11-29 · Commit: d760258 · Sources used (cited): Bullinaria DSA notes Ch 6.3 (printed p.32, height/depth definitions), Ch 11.5 (p.104, BFS with a queue, DFS with a stack); Wikipedia Tree traversal https://en.wikipedia.org/wiki/Tree_traversal ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/trees/chk.py`, run with `python3 -I`, and a throwaway vitest dump, now deleted); `docs/content-review/lc-snapshot.json` tags. · Fetched, not cited: https://en.wikipedia.org/wiki/Binary_tree (only used to see that it also defines a one-node tree as height 0), https://en.wikipedia.org/wiki/Breadth-first_search (no usable claim about tree-queue space). Not read: Princeton algs4 pages (none in the verified list covers trees), LeetCode statements.

## Scope contract
Concepts the title and subtitle name: trees, DFS, BFS, traversals. `when`/`core`: hierarchical data, path, depth and diameter, level questions; pre-order passes constraints down, post-order returns information up; BFS with a queue gives level order; chip "O(n) time, O(h) space".
Taught: DFS as recursion with call-stack animation in pre/in/post-order (8-node BST and a chain), call-stack depth and the O(h) bound, post-order "returned vs global" on diameter (4 presets), BFS level order with `len(q)` snapshot (4 presets), height as a return value (inside diameter).
Missing or only touched: DFS with an explicit stack (only mentioned in a verification note, never shown), what each order is for (in-order gives sorted output on a BST; pre-order for copying or serialising; post-order for deleting), pre-order "pass a constraint downward" (named in `core`, no demo), standalone depth or height (only inside diameter), BFS queue cost O(width) (never stated), root-to-leaf path problems (rows only).

### Per-technique coverage table
| Technique | Definition | Visit order on example | Code | Cost | Use / when | Verdict |
|---|---|---|---|---|---|---|
| Pre-order | how step 3 | exact (recomputed) | yes | O(n), O(h) | not said | taught |
| In-order | how step 3 | exact | yes | same | sorted-on-BST not said | thin |
| Post-order | how step 3 + "uses what children report" | exact | yes (also diameter) | same | yes | taught |
| Level order / BFS | how step 4 | exact | yes | O(n) time; space wrong (F1) | queue signals in `when` | taught, cost wrong |
| DFS recursion | idea, analogy, limits | n/a | yes | O(h) stack, chain O(n) | yes | taught |
| DFS explicit stack | no | no | no | no | no | missing (F2) |
| Height / depth | only as `h=` labels | n/a | `height()` in diameter | n/a | convention never defined (F3) | thin |
| Path problems | diameter (edges) | n/a | yes | n/a | yes | taught (one problem) |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 5 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 1 |

## Findings

### F1 (primary C1, also C5; Major) BFS space is stated as "at most one level" and the chip says O(h) for every tab; BFS queue cost is O(width)
- Where: `explain.ts` `extra.body` last sentence; `curriculum.ts` `complexity` ("O(n) time, O(h) space.", displayed as a chip on all three tabs).
- Lesson says: "The level-by-level version holds at most one level in its queue instead."
- Problem: (a) the queue can hold parts of two adjacent levels, so "at most one level" is false; (b) the BFS tab never gets a cost: its space is O(w) (w = widest level), up to about n/2 on a balanced tree where h is only log n, so the chip "O(h) space" shown next to the BFS tab is the wrong bound for it. A learner concludes BFS is no costlier than DFS on a balanced tree, the opposite of the truth.
- Evidence: ran a queue-size probe over 5000 random trees: `queue>width example ([1, 1, None, 1, 1, 1, None, 1, 1, 1, 1, 1, 1], 5, 4)`, i.e. peak queue 5 while the widest level has 4 nodes. Wikipedia Tree traversal on DFS: "the above implementations require stack space proportional to the height of the tree", and says nothing like that for the level-order queue.
- Proposed fix: replace the sentence with "The level-by-level version keeps a queue instead: it holds about one level of nodes (O(w), w = the widest level), which for a balanced tree is about n/2, far more than the O(h) of DFS." Change `complexity` to "O(n) time. Space O(h) for DFS, O(w) for BFS."
- Status: open

### F2 (primary C2, Minor) Explicit-stack DFS and what each order is for are not taught, although the title says DFS, BFS and Traversals
- Where: `explain.ts` `how.steps[2]`, `when`; `model.ts` `dfsModel.verify.note`.
- Lesson says: "Choose where to do the node's own work. Before both calls is pre-order, between them is in-order, after both is post-order." and (verify note) "Checked against an iterative version with an explicit stack and no recursion."
- Problem: the iterative version is the first thing an interview asks for (in-order needs the push-left loop, post-order needs reverse of root-right-left or a last-visited pointer) and the lesson uses it only as a hidden checker. The In-order tab shows `1, 2, 3, 4, 5, 7, 8, 9` on a BST but never says that in-order of a BST is sorted, and no order is given a use. Bullinaria's DFS (Ch 11.5) is defined with an explicit stack.
- Evidence: Bullinaria p.104: "we now put it on a stack rather than a queue". Wikipedia Tree traversal: "In a binary search tree ordered such that in each node the key is greater than all keys in its left subtree and less than all keys in its right subtree, in-order traversal retrieves the keys in ascending sorted order." Model dump: in-order preset output `1, 2, 3, 4, 5, 7, 8, 9`.
- Proposed fix: one sentence in `how` or `extra`: "Recursion uses the call stack; you can also keep your own stack (push left spine, pop, go right for in-order). In-order of a binary search tree comes out sorted (the In-order tab); pre-order lists parents before children (copying, serialising); post-order lists children first (deleting, heights)." An iterative panel variant is optional.
- Status: open

### F3 (primary C1, also C5; Minor) Height convention is never defined and differs from the cited source
- Where: `explain.ts` `extra` ("O(h), where h is the height"), `copy.tsx` pitfalls; `model.ts` diameter (`h=` labels, `height(None)=0`).
- Lesson says: "Count edges, not nodes: a single node has diameter 0." while the visual shows `h=1` on a leaf and the code returns 0 for an empty spot.
- Problem: heights are node counts (leaf 1, empty 0), the diameter is in edges, and Bullinaria defines leaf height 0 and empty tree height -1. All consistent mathematically (diameter = l + r in edges), but no sentence says which convention `h` is; a learner reading "h" on a leaf as 1 and "height 0" in a textbook gets confused.
- Evidence: Bullinaria Ch 6.3 p.32: "A tree consisting of just of one node has height 0 and size 1. The empty tree ... is defined ... to have height -1." Code run: `diameter(None)` returns 0, leaf `height` returns 1.
- Proposed fix: add to the diameter legend or `limits`: "Here `h` counts nodes on the way down (a leaf has h = 1, an empty spot 0), so l + r counts edges. Some books count a leaf as height 0."
- Status: open

### F4 (primary C1, Minor) Level-order code panel uses `deque` without importing it
- Where: `model.ts` `LEVEL_CODE` line 2.
- Lesson says: `res, q = [], deque([root])`.
- Problem: run exactly as shown it fails. (tier0 lint hit confirmed.)
- Evidence: `python3 -I`, `exec(panel, {})` then `level_order(parse([3,9,20,None,None,15,7]))` -> `NameError("name 'deque' is not defined")`. With `deque` supplied it matches an independent recursive depth-grouping on 2000 random trees.
- Proposed fix: first panel line `from collections import deque` (shift the hard-coded `step.line` numbers by one).
- Status: open

### F5 (primary C1, Minor) "minimum depth" is said to point to the queue version
- Where: `explain.ts` `when.body`.
- Lesson says: "Questions that say "level by level", "right side view" or "minimum depth" point to the queue version."
- Problem: only BFS's early exit makes it attractive for minimum depth; a recursive post-order `1 + min(l, r)` (with the one-child case handled) is just as standard, and the curriculum's own right-side-view row lists "or DFS right-first with depth". The claim is overstated.
- Evidence: curriculum row 199 note; standard DFS solutions for minimum depth. No row in the lesson covers minimum depth, so it is unverifiable here (Unverified, no source fetched).
- Proposed fix: "...point to the queue version (BFS can stop at the first leaf); depth-first with a depth parameter also works."
- Status: open

### F6 (primary C1, Minor) Recursion depth: "n frames deep" ignores Python's limit and the base-case call
- Where: `copy.tsx` pitfalls[0], `explain.ts` `limits`.
- Lesson says: "A chain-shaped tree makes the recursion n frames deep".
- Problem: true as big-O, but the code panel (Python) hits the default limit near 1000 frames; the visual shows depth n while the real call depth is n + 1 (the `None` call). A learner who tries 10^5 nodes gets RecursionError and does not know why.
- Evidence: ran the pre-order panel on a right chain of 1500 nodes: `chain 1500 RecursionError`.
- Proposed fix: add "Python stops at about 1000 frames by default, so a very deep tree needs an explicit stack or a raised limit."
- Status: open

### F7 (primary C3, Minor) By-hand tree differs from every preset and the lesson does not say so
- Where: `explain.ts` `example.intro`.
- Lesson says: "The tree is `[5, 3, 8, 2, 4]`".
- Problem: the DFS presets use `[5,3,8,2,4,7,9,1]`. The by-hand tree is correct but unrelated to a preset, so the learner cannot compare row by row on screen.
- Evidence: recomputed (see below): all five rows and stacks match. Preset pre-order is `5, 3, 2, 1, 4, 8, 7, 9`.
- Proposed fix: add "(a smaller tree than the presets, so the table fits)" or use the preset tree (8 rows).
- Status: open

### F8 (primary C5, Minor) The Diameter tab has no how-step, and the analogy counts people while no tab counts
- Where: `explain.ts` `how.steps` (4 steps: DFS template and BFS only), `analogy`.
- Lesson says: analogy "how many people work at the company ... Those people answer "1" (just me)".
- Problem: the diameter variant (best vs returned) is explained only in `limits` and pitfalls, so a newcomer cannot predict the first rows of that tab from idea, analogy and how. The org-chart "count the staff" mapping fits a size or height return, which no tab animates (the leaf answer 1 matches `height(leaf)=1`).
- Evidence: `explain.ts` text; DIAMETER_CODE lines 5-8 have no matching how-step.
- Proposed fix: add a how-step "To combine two child answers, keep a separate `best` (l + r) and return 1 + max(l, r)", and say in the analogy that the number each manager reports up is their team's depth.
- Status: open

### F9 (primary C1, Minor) Step/panel details of the DFS tab
- Where: `model.ts` `dfsModel` pop step (`emit(code.length - 1, ... 'return: None')`).
- Problem: the panel has no `return` line; the pop step highlights the last body line and its hint says `return: None`. Also "Calls so far" counts the None calls (2n + 1 in total), so it exceeds the "each node is entered once" count in `extra`.
- Evidence: model dump: last step of pre-order preset has line 4 (a call line) and msg "has run all its lines, so its frame is popped".
- Proposed fix: label the stat "Calls (including empty spots)" or add a note; fine to leave the highlight.
- Status: open

### F10 (primary C4, Minor) Row order, one weaker fit, no traversal or minimum-depth row
- Where: `curriculum.ts` trees `problems`.
- Problem: order is E E E E M M **E E** M H H **M M**: 543 and 110 (Easy) come after the Medium 102 and 199, and 105 and 437 (Medium) come after the two Hards. 437 Path Sum III's standard solution is prefix sums plus a hash map (the lesson that teaches it is `prefix-sums`; here it only needs a DFS carrying a map); fit is acceptable but the note leans on prefix sums, which this lesson never mentions. No plain traversal row (inorder/preorder, iterative) and no minimum-depth row, although both are named or implied by the lesson.
- Evidence: tags from `lc-snapshot.json`: 104/226/100: Tree, DFS, BFS; 572: Tree, DFS, String Matching, Hash Function; 102: Tree, BFS; 199: DFS, BFS; 543 and 124: DP on Trees; 110: DFS; 236: DFS, Lowest Common Ancestor; 297: DFS, BFS, Design; 105: Divide and Conquer, Hash Table; 437: Tree, DFS. No premium rows. Every LC in this list appears once in the curriculum (no duplicates).
- Proposed fix: reorder 104, 226, 100, 572, 543, 110, 102, 199, 236, 105, 437, 124, 297; optionally add 94 Binary Tree Inorder Traversal (Easy, not currently in the curriculum) and 111. Row 437 note: "DFS from the root carrying a running sum; a hash map of prefix sums seen on the current root-to-node path (undo it on return)".
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| By-hand table: visits 5, 3, 2, 4, 8; stacks `5 / 5,3 / 5,3,2 / 5,3,4 / 5,8`; out `[5,3,2,4,8]` | independent Python recursion with path list | all five rows match |
| "The stack never held more than three nodes" | same | max path length 3 |
| Pre-order preset output `5,3,2,1,4,8,7,9`; in-order `1,2,3,4,5,7,8,9` (sorted, tree is a valid BST); post-order `1,2,4,3,7,9,8,5`; chain post-order `4,3,2,1` | independent recursive implementations, plus the lesson's panels run in a fresh `exec` namespace on 2000 random trees per order | exact |
| Level presets `[[3],[9,20],[15,7]]` and `[[1],[2,3],[4,5,6],[7]]` | independent depth grouping | exact |
| Diameter presets 3, 4, 3, 0 edges | BFS from every node (independent) | exact; also 2000 random trees for the shown `diameter` panel, `diameter(None)` = 0 |
| Model self-checks (`verify.ok`) on all 12 presets and 3000 random shapes x all orders | vitest dump | 0 mismatches (these use the model's own checker; my Python run above is the independent comparison) |
| "a chain-shaped tree is as deep as it has nodes", "about 10 frames for a balanced tree of 1,000 nodes" | log2(1001) = 9.97 | OK |
| "Returning l + r would let a parent build a path that forks twice"; diameter counted in edges, may skip the root | LC 543 definition; "Bends below root" preset 4 edges via 5-3-2-4-6 | OK |
| Post-order "lets a node use what its children report"; in level order `len(q)` must be read before the inner loop | code panels | OK |
| Colour wording in `watch.notice`: blue = on stack or in queue, orange = running, dark = returned, blue line = best path | `Tree.css`: `.tree-node--path` blue-soft/blue, `--current` orange, `--done` ink, `.tree-edge--path` blue | OK |
| Variant labels and presets refer to this topic; "Chain, post-order" preset exists, as pitfalls[0] says ("Try the chain preset") | `index.ts` | OK |
| LC comment markers: `LC 543` (diameter), `LC 102` (level order) in `model.ts` | snapshot | correct numbers (code comments, not displayed) |

## Features checked
Pre/in/post variants (exist), Diameter tab with `h=` labels and best-path line (exist), BFS lane and level strips (exist), "Try the chain preset and watch the stack" (exists, stack lane and "Max stack depth" stat), "Empty tree" preset (exists, shows "Empty tree: root is None"), decision prompts in DFS ("What does this call do first?" exists). No toggle for iterative DFS, no height/depth tab, no queue "max size" stat (F1/F2).

## Data hygiene (fields the learner does not see)
- `core` says pre-order "passes constraints downward"; no variant demonstrates it (Minor, hygiene).
- `template` shows the post-order global-vs-returned pattern only; `visualization` mentions "show returned values bubbling up", which only the Diameter tab does.
- `model.ts` comments `// Diameter (LC 543)`, `// Level order (LC 102)` are right.

## C3 by-hand table recomputation
Ran `parse([5,3,8,2,4])` with a recursive pre-order that records the path: `[(5,[5]),(3,[5,3]),(2,[5,3,2]),(4,[5,3,4]),(8,[5,8])]`. Lesson rows: identical in visit, stack and out. Last row `[5, 3, 2, 4, 8]` is the answer. The table needs a traversal and an explicit stack of ancestors, so it belongs to this lesson. Not a preset (F7).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 104 | Maximum Depth of Binary Tree | good | post-order height; first row, correct |
| 226 | Invert Binary Tree | good | pre or post-order swap |
| 100 | Same Tree | good | paired recursion |
| 572 | Subtree of Another Tree | good | reuses 100 at every node (O(mn) standard; the serialise or hash approaches are extras) |
| 102 | Binary Tree Level Order Traversal | good | exactly the BFS tab |
| 199 | Binary Tree Right Side View | good | BFS last per level or DFS right-first |
| 543 | Diameter of Binary Tree | good | exactly the Diameter tab; Easy listed after two Mediums |
| 110 | Balanced Binary Tree | good | return height, sentinel -1; same Easy-after-Medium order issue |
| 236 | Lowest Common Ancestor of a Binary Tree | good | belongs here: post-order information returned upward; not duplicated elsewhere (BST has its own LCA, 235, if listed) |
| 124 | Binary Tree Maximum Path Sum | good | belongs: same global vs returned split as the Diameter tab, Hard; tags DP on Trees |
| 297 | Serialize and Deserialize Binary Tree | good | pre-order with null markers; Hard |
| 105 | Construct Binary Tree from Preorder and Inorder Traversal | good | needs traversal order knowledge; Medium after Hards |
| 437 | Path Sum III | weak | DFS with prefix-sum map; technique is prefix sums on a path, Medium after Hards |

## C5 consistency notes
Analogy mapping: CEO = root; employee = node; no reports = leaf; asking a report = recursive call; people waiting = call stack; depth-first = finish a branch; breadth-first = level by level with a queue. Not mapped: pre/in/post-order (no analogy element), and the headcount question is never animated (F8).
How steps to code: step 1 = line 1 `if not node: return`; step 2 = the two recursive lines; step 3 = the `out.append` position per tab (checked per variant: pre line 2, in line 3, post line 4); step 4 = LEVEL_CODE lines 5 to 9 (`for _ in range(len(q))`, popleft, append value, push children). The step 4 summary "add their values to `level`" is line 7. Diameter code lines 4 to 8 have no how-step (F8).
Contradictions: chip "O(h) space" vs BFS tab (F1); "at most one level" vs queue probe (F1). `limits` (chain depth), `extra` (O(h)), `why` (O(n) time, O(h) space) and pitfalls[0] agree for DFS.

## Unverified claims
- "minimum depth point to the queue version" (F5): no source fetched; judged by standard solutions only.
- Princeton algs4 has no verified tree-traversal page on the allowed list, so no second source for the "queue space O(width)" claim beyond my probe; CLRS/Wikipedia BFS gave no tree-specific statement in the text I fetched.

## Resolution
- F1: fixed. `extra` now says the queue is about one level wide, O(w), about n/2 on a balanced tree; chip is "O(n) time. Space: O(h) for DFS, O(w) for BFS ...".
- F2: fixed in text (one sentence in how step 3: own stack, in-order sorted on a BST); explicit-stack tab is todo.
- F3: fixed. `extra` states h counts nodes (leaf 1, empty 0) and that some books use 0; diameter legend now "Returned (h = nodes down)".
- F4: fixed. `preamble` of the level-order panel holds `from collections import deque` (step.line unchanged).
- F5: fixed. `when` softened (BFS can stop at the first leaf; DFS with depth also works).
- F6: fixed. Pitfall adds the Python ~1000-frame default limit.
- F7: fixed. By-hand intro says it is a smaller tree than the presets.
- F8: fixed (analogy clause: managers report their team's depth); Diameter how-step is todo.
- F9: fixed. Stat relabelled "Calls (with empty spots)"; the pop highlight is left as is.
- F10: fixed. Rows reordered Easy, Medium, Hard; added 94 and 111 (verified via LeetCode GraphQL, Easy, not premium); 437 removed to TODO.
