# Lesson content TODO

Material that the content review (`docs/content-review/`) found missing or removed from lesson titles, rows and text, collected per lesson. Each item says what to add (a tab, how-steps, an example, an analogy) and which LeetCode rows come back with it. Where a lesson was retitled to name only what it teaches, restoring the old title is part of the item. Item labels such as "from F3" point to the finding in that lesson's review ledger (`docs/content-review/<slug>.md`, see its Resolution section).

The lesson text, labels, legends, code panels and LeetCode rows were corrected in the same change; only new teaching material is listed here.

## Shared code

- [ ] Legend kinds: add a swatch for a thick or thin ring (game-theory tree: "on the stack" vs "answer reused from memo"), for a thick-bordered base cell (DP tables), and a dashed variant that suits rectangular nodes (`dashed-node` is round).
- [ ] Where a lesson shows a start node ringed (shortest-paths), the legend uses the nearest existing swatch.
- [ ] Run `scripts/check-leetcode.mjs` after any change to LeetCode rows and keep `docs/content-review/lc-snapshot.json` committed (a test compares the curriculum with it).

## By lesson

## Part I

### 01 Hash Maps & Sets (`arrays-hashing`)

- [ ] Array fundamentals (from F1): add a tab or card teaching index access O(1), insertion/deletion shifting O(n), contiguous memory, and why an unsorted scan is O(n) (the motivation for the map); LeetCode row 238 Product of Array Except Self (prefix/suffix passes) returns with it (removed from the table now).
- [ ] Frequency-count variant (from F6): a tab that animates `counts[x] = counts.get(x, 0) + 1` (a map of counts); LC 169 Majority Element is listed now as the counting row, add 242 Valid Anagram and 347 Top K Frequent Elements with it.
- [ ] How-steps for the Group Anagrams and Longest Consecutive tabs (from F13): numbered "How it works" lines for tabs 2 and 3 (currently only Two Sum has them).
- [ ] Load factor and resizing demo (from F2): optionally show the toy table growing past a load factor of about 0.5 and rehashing.

### 02 Prefix Sums & Difference Arrays (`prefix-sums`)

- [ ] 2D prefix sums tab (from F7): add a variant with the summed-area table (build `P[i+1][j+1]`, rectangle = P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]); LC 304 Range Sum Query 2D - Immutable goes with it (removed from the problems table for now).
- [ ] Fenwick tree for point updates (from F2): a variant or card showing O(log n) update and query when values change between queries; no LeetCode row yet (LC 307 Range Sum Query - Mutable would fit, verify before adding).
- [ ] General (non-zero start) difference array (from F6): show `diff[i] = a[i] - a[i-1]` on an array that already has values, then range-add; LC 1109 Corporate Flight Bookings fits (verify before adding).

### 03 Two Pointers (`two-pointers`)

- [ ] Same-direction pointers tab (from F2/F11): slow write pointer behind a fast read pointer, with how-steps, analogy and a by-hand example; LC 283 (Move Zeroes) returns with it, and a three-marker partition variant brings LC 75 (Sort Colors).
- [ ] How-steps, analogy and by-hand example for the 3Sum and Most Water tabs (from F8/F9): full step lists with the discard rule for each; the by-hand tables would be recomputed independently.
- [ ] Closest-to-target variant (from F2): `when` mentions it; add a 3Sum Closest tab (LC 16).

### 04 Sliding Window (`sliding-window`)

- [ ] Variable window over numbers (from F4): a tab for shortest subarray with sum at least target (LC 209) using the shrink-while-valid loop on positive numbers; LC 209 stays as a row.
- [ ] "Count" windows (from F4): a tab that counts windows meeting a rule (for example subarrays with at most k distinct or sum below a bound), with the atMost(k) - atMost(k-1) trick.
- [ ] Monotonic deque for window maximum (from F4): a tab or card teaching the deque of indices for LC 239 Sliding Window Maximum; row 239 (Hard) was removed from this table and returns with it. Also LC 862 (prefix sums plus deque) for the negative-number case in F1.
- [ ] By-hand example for a variable window (from F5): a second worked table for longest-no-repeat showing shrink steps.

### 05 Fast & Slow Pointers, Cycle Detection (`fast-slow-pointers`)

- [ ] Cyclic sort tab (from F1/F2): swap each value v into index v-1 until home, then scan for the first nums[i] != i+1; O(n) time, O(1) space; arrays like [3,4,-1,1]; LC 41 First Missing Positive (Hard) and LC 442 Find All Duplicates in an Array (Med, cyclic-sort note: after sorting, index i with nums[i] != i+1 holds a repeated value) go with it; optionally LC 448 or LC 268 as an Easy row. Then restore "Cyclic Sort" to the title.

### 06 Stack & Monotonic Stack / Deque (`stack-monotonic`)

- [ ] Per-tab how-steps, example and analogy (from F2): numbered how-steps for the Valid Parentheses tab (push opener, closer must equal top, empty stack on closer fails, leftovers fail) and the Sliding Window Max tab (pop back on `<=`, push, expire front on `dq[0] <= i - k`, emit when `i >= k - 1`), plus a by-hand example and an analogy for each; LC 20 and 239 rows go with them.
- [ ] Next-smaller and nearest-left variants (from F5): a tab (or card) that flips the comparison so the stack rises bottom to top, and shows that after popping the item left on top is the nearest earlier smaller item; LC 496 and 503 can be cross-referenced.
- [ ] Increasing stack and compute-on-pop (from F8): teach the increasing stack with a sentinel flush, bringing back LC 84 Largest Rectangle in Histogram (Hard; note: on pop the width is `i - new_top - 1`, or `i` when the stack is empty, not the plain distance between new top and current index) and LC 85 Maximal Rectangle (Hard; per row heights, then reuse 84).
- [ ] Optional bracket text input (from F3 and the Features note): the Valid Parentheses tab has an inputLabel but only presets; consider a text field and showing characters (not `#index`) in the lane.

### 07 Binary Search (including search on the answer) (`binary-search`)

- [ ] Full how-steps, by-hand example and analogy for the search-on-the-answer tab (from F3): numbered steps for the `lo < hi` / `hi = mid` loop, a worked table for Koko (LC 875), how to pick bounds and why `max(piles)` always works; rows 875, 1011, 410 go with it.
- [ ] Teach first-true / lower and upper bound on a sorted array with duplicates (from F13): a third preset or tab running the `lo < hi` loop on an array; rows 35, 34, 153 go with it.
- [ ] Teach "minimize the maximum / maximize the minimum" with a second feasibility check (from F3): bounds `max(nums)..sum(nums)` and a greedy counter; rows 1011, 410.
- [ ] Teach non-sorted discard rules: rotated array and peak finding (from F1): tab or card for "which side is safe", rows 33, 153, 162; row 4 (partition-point search) as the capstone.

### 08 Sorting, Divide & Conquer, Quickselect, Counting (`sorting`)

- [ ] Quickselect how-steps, analogy and by-hand example (from F1/F9): pick pivot, one partition sweep, swap pivot into place, recurse on the one side holding the target; show n + n/2 + ... = 2n average versus n + (n-1) + ... worst; quickselect tab; LC 215 goes with it.
- [ ] Counting sort how-steps, analogy and by-hand table (from F1/F9): count, running totals, backward fill; for example [2, 0, 2, 1] (counts 1,1,2; totals 1,2,4; fill 1 -> out[1], 2 -> out[3], 0 -> out[0], 2 -> out[2]); LC 75 goes with it.
- [ ] Bucket sort / pigeonhole tab (from F10/F11): bucket by range or by frequency; LC 164 (Maximum Gap, bucket size ceil((max-min)/(n-1))) and LC 451 (Sort Characters By Frequency) return with it.
- [ ] Boyer-Moore voting (from F10): not a sorting technique; belongs in arrays-hashing or a greedy lesson; LC 169 (Majority Element) returns there (sorting and taking index n/2 also works).
- [ ] Quicksort tab and three-way partition (from F3/F11): full quicksort, equal-heavy input, Hoare versus Lomuto; would also bring LC 75 as a one-pass Dutch flag.
- [ ] Per-element inversion count tab for LC 315 (from F2): carry original indices through the merge and add j when writing left[i].

## Part II

### 09 Linked Lists (`linked-lists`)

- [ ] Array vs linked list trade-offs and doubly linked lists (from F2, F10): add a card or tab covering O(n) access vs O(1) splice after a known node, cache locality, and a `prev` link giving O(1) unlink of a held node; LC 146 LRU Cache returns here with it (it is covered by the LRU lesson in `design` for now, removed from this table).
- [ ] How-steps, analogy mapping and by-hand example for the Merge and Remove-nth tabs (from F3): numbered steps for dummy/tail/compare/attach-remainder and for fast/slow gap/unlink, plus a by-hand table each, and analogy elements for dummy, tail and the gap.
- [ ] Copy List with Random Pointer (from F10): a variant showing the hash-map or interleave technique (extra pointer per node); LC 138 returns with it (removed from this table, it is not any taught variant).
- [ ] Recursive reverse variant (from F6): optional toggle showing the O(n) call stack.
- [ ] Reorder List interleave and fast/slow midpoint (from F10): LC 143, 234 use a midpoint from the fast/slow lesson plus an interleave; add a variant or cross-link so the row's note is fully taught.

### 10 Trees: DFS, BFS, Traversals (`trees`)

- [ ] Explicit-stack DFS tab (from F2): iterative pre/in/post-order with a visible stack of nodes; brings back LC 94 as a hands-on row.
- [ ] Diameter how-step and a height/size tab that animates the headcount analogy (from F8): a how-step for best vs returned on the Diameter tab, plus a plain height tab; LC 104, 110, 543.
- [ ] Pre-order "pass a constraint downward" demo (from F10/hygiene): carry a running sum or bound down the path; LC 437 Path Sum III returns here together with a prefix-sum section (row removed now because its technique is prefix sums, not taught here).

### 11 Binary Search Trees (`binary-search-trees`)

- [ ] Delete tab (from F2): add a delete variant with the three cases (leaf, one child, two children via inorder successor) plus how-steps; LC 450 (Delete Node in a BST, Med) goes with it and was removed from the problems list.

### 12 Heap / Priority Queue (`heap`)

- [ ] Priority queue as an abstract data type (from F2): full walkthrough of the push / peek / pop interface versus the heap implementation, tuples as `(priority, item)`, `heapq` API; LC 703 and 621 go with it.
- [ ] Heapify tab how-steps, analogy and by-hand example (from F3/F9): bottom-up heapify versus n pushes (swap-count contrast), in-place heap sort that swaps the root to the end; LC 1046 and LC 912 (Sort an Array) cross-reference.
- [ ] Mirror top-K tab (from F9): max-heap of size K keeps the K smallest; LC 973 goes with it.
- [ ] Two-heap median how-steps and by-hand example (from F11): a tab that has only `extra` text and a pitfall; LC 295.
- [ ] Optional note on 1-based textbook indexing (from F14): children 2i and 2i+1.

### 13 Trie (Prefix Tree) (`trie`)

- [ ] Delete operation (from F2): add a delete tab or step list (clear the end flag, then prune upward while a node has no children and no flag); no LeetCode row depends on it.
- [ ] Wildcard tab how-steps (from F7): add numbered how-steps for the wildcard DFS (base case i == len(word), dot tries children via any, letter follows one edge).
- [ ] Trie as a pruning oracle on a grid (from F10): teach stopping a DFS when the path is not a trie prefix; brings back LC 212 Word Search II (Hard, removed from the table until then).
- [ ] Autocomplete top-k per prefix (from F10): optional variant storing the 3 smallest words per node, for LC 1268.
- [ ] Binary trie variant (from F11): a trie over bits, for LC 421.

## Part III

### 14 Backtracking (`backtracking`)

- [ ] Permutations tab, used-array template (from F2): add a tab whose loop starts from 0 and skips items already in `path` (a `used` list), with O(n * n!) cost; bring back LC 46 Permutations and LC 47 Permutations II (sort, skip equal element when the previous equal one is unused) and restore "permutations" and O(n!) in the chip, `when` and `core`.

### 15 Graph Traversal: BFS and DFS (`graph-traversal`)

- [ ] Grid tab (from F1): add a "Grid BFS/DFS" variant with a 5x5 grid and walls, 4-direction moves (`dr, dc`, bounds check, visited matrix), cells as implicit graph nodes, cost O(rows*cols). Bring back the title "Grids" only with this.
- [ ] Connected components (from F1): launch a fresh traversal from each unvisited node and count the launches; extra card or grid-tab step. LC 200 and 695 notes can then say "count launches" without the grid-as-graph sentence.
- [ ] Multi-source BFS (from F1, F10): start with all sources in the queue at distance 0; grid tab or BFS note. Removed rows that come back with it: LC 994 Rotting Oranges (answer is the last level reached, or -1 if a fresh orange is left), LC 286 Walls and Gates (premium), LC 417 Pacific Atlantic Water Flow (multi-source from the borders, reverse thinking).
- [ ] Border flood fill (from F1): flood from border cells, then act on the rest; with the grid tab. Removed row that comes back: LC 130 Surrounded Regions.
- [ ] Optional: Easy grid row LC 733 Flood Fill once the grid tab exists (from F9).

### 16 Topological Sort (DAGs) (`topological-sort`)

- [ ] DFS how-steps (from F2): numbered how-steps for the DFS tab mapped to panel lines 4 to 12 (colour white, dive, gray check, black plus append, reverse), plus an analogy and by-hand example for the DFS tab.
- [ ] Undirected leaf peeling (from F5): a variant or card for peeling degree-1 nodes of an undirected tree. LC 310 Minimum Height Trees comes back with it (currently kept with a note that it is not a topological sort).
- [ ] Iterative DFS (from F7): an explicit-stack DFS variant so long chains avoid the recursion limit.
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

### 17 Union-Find (Disjoint Set Union) (`union-find`)

- [ ] Compression and rank on/off toggle or a larger demo (from F5): let the learner switch path compression and union by rank independently, or add a "Chain" preset with a long run of unions. Measured for n=1000, unions (i,i+1), then find every node: naive link no compression height 999 and 499,500 hops; halving only 2,452 hops; rank only height 1, 999 hops; halving + rank height 1, 999 hops; full compression only 1,997 hops (n=4000: none 7,998,000 hops vs halving 9,875). Note: with union(i+1, i) the naive link gives height 1, so the chain needs the adversarial order.
- [ ] Longest Consecutive Sequence via union-find (from F12): LC 128 removed from the union-find rows because its standard solution is a hash set (O(n) required, also listed in arrays-hashing); it would return only with a value-to-index map and component-size tracking variant.
- [ ] More DSU variants (from F13): component size or spare-edge counting (LC 1319 or 947), grouping then sorting within a group (LC 1202), weighted DSU (LC 399, currently in advanced-graphs), the directed-graph contrast (LC 685, Hard). Verify each with LeetCode GraphQL before adding.
- [ ] By-hand example with a skipped (cycle-closing) edge (from F9): add a sixth edge such as (0, 5) whose roots match, so the example shows the redundant case; needs a new row.

### 18 Shortest Paths (Dijkstra, Bellman-Ford, 0-1 BFS) (`shortest-paths`)

- [ ] Floyd–Warshall tab (from F1): all-pairs distance matrix trace, `for k in range(n): for i ...: for j ...: d[i][j] = min(d[i][j], d[i][k] + d[k][j])`, k must be the outermost loop, O(V^3) time and O(V^2) space, negative cycle shows as `d[i][i] < 0`; LC 1334 gets its Floyd note back, then the title can name it again.
- [ ] Bellman-Ford how-steps, analogy and by-hand example (from F4): numbered steps (init, V-1 rounds over every edge, early exit on a round with no change, extra pass for a negative cycle), a by-hand table with rounds; LC 787 goes with it.
- [ ] 0-1 BFS how-steps and by-hand example (from F4): front for cost 0, back for cost 1, deque holds only d and d+1; LC 1368 (grid of arrows, build adj from cells) goes with it.
- [ ] Bellman-Ford copy-based panel tab (from F3): `nd = dist[:]` per round so round k means paths of at most k edges (K-stops variant); LC 787 should use this tab.
- [ ] Negative-edge preset on the Dijkstra tab (from F2): A->B 2, A->C 3, C->B -2, showing B settled at 2 then improved to 1, plus a settle-once variant that gets 2.
- [ ] Array Dijkstra O(V^2) and decrease-key as named variants (from F5/F6): dense-graph form; no LeetCode row depends on it.
- [ ] Add an Easy row (from F9): no verified Easy shortest-path problem was found that fits the taught techniques; revisit if a fitting one is confirmed.
- [ ] LC 743 and 1368 input shape (from F8): show the conversion from `times`/grid to `adj` and the final `max(dist.values())` or grid cell read.
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

### 19 Minimum Spanning Tree (Kruskal / Prim) (`minimum-spanning-tree`)

- [ ] Hand-worked Prim example (from F5/Info): add a by-hand table for the Prim tab, and a Two-components note on the spanning forest result.
- [ ] Array Prim O(V^2) variant (from F6/F9): add a dense-graph tab with the no-heap Prim; it would bring 1584 in as a Prim-specific exercise.
- [ ] Easy or Medium MST row (from F9): none verified; revisit if a fitting problem is found (nothing in the snapshot is tagged MST and Easy).
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

### 20 Advanced Graph Algorithms (Bridges, Euler Paths) (`advanced-graphs`)

- [ ] Strongly connected components tab (from F1): add a Tarjan or Kosaraju tab (stack lane, root test low == disc, condensation DAG note) and then restore the SCC title word; LC 802 (Find Eventual Safe States) is a candidate row for it, 1192 and 332 stay with bridges and Euler.
- [ ] Euler tab teaching text (from F13): numbered how-steps, an analogy mapping and a by-hand example for the Hierholzer tab, which today only has two `extra` paragraphs.
- [ ] Euler start selection and undirected Euler (from F2/F12): a tab or variant that picks the start vertex (out - in = 1) and handles undirected degree parity, so LC 2097 fully fits (the panel always starts at A).
- [ ] Articulation points (from F6): a tab or card with the cut-vertex rule (root needs two or more DFS children).
- [ ] Removed rows 399 (Evaluate Division) and 886 (Possible Bipartition) (from F10): neither uses bridges or Euler paths; they belong with weighted union-find / bipartite colouring (graph-traversal or union-find lessons), verify they are listed there.
- [ ] Easy row (from F11): no real Easy problem exists for bridges or Euler paths; revisit if an SCC tab brings one (for example an Easy graph-reachability problem).
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

## Part IV

### 21 DP — 1D / Linear (`dp-1d`)

- [ ] Top-down memoisation tab with naive-recursion blow-up (from F2, F9): show Fibonacci or House Robber as plain recursion (call count) versus memoised versus bottom-up; LC 70, 509.
- [ ] Walk-back code for robbed houses and the LIS chain (from F8): add a reconstruction loop (`dp[i] == dp[i-1]` for robber, `parent[]` for LIS) to the code panels and a how-step; LC 198, 300.
- [ ] Counting variant tab (from F3): same table with `+` instead of `max`; LC 70, 91.
- [ ] Rolling-variable (O(1) space) tab for fixed look-back (from F3): `a, b = b, max(b, a + x)`; LC 198, 746, 213.
- [ ] LIS O(n log n) with patience tails and binary search (from F1): LC 300.

### 22 DP — 2D Grid & Two-String (`dp-2d`)

- [ ] Counting-routes variant (from F1): grid tab where the cell is dp[i-1][j] + dp[i][j-1] (sum instead of min), with an obstacle preset; LC 62 (Unique Paths) and LC 63 (Unique Paths II) come back with it.
- [ ] Wildcard / pattern matching tab (from F1): dp over prefixes of text and pattern, with the star rule (empty or extend); LC 44 (Wildcard Matching) and LC 10 (Regular Expression Matching) come back with it.
- [ ] Space-optimisation tab or card (from F1): keep two rows (O(min(m, n)) space) when only the length is needed, and say why rebuilding the answer needs the full table or Hirschberg's algorithm.
- [ ] Reverse-direction grid DP (from F8): fill from the bottom-right with dp = least health needed on entering a cell, max(1, min(down, right) - cell); LC 174 (Dungeon Game) comes back with it.
- [ ] Counting-subsequences note or tab (from F8): sum-of-ways recurrence on two prefixes, which would also make LC 115 fully taught.
- [ ] Grid by-hand mini table and a grid/edit-distance analogy (from F7/F9): the by-hand example and analogy cover only LCS.
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

### 23 DP — Subset Sum & Coin Change (Knapsack Style) (`dp-knapsack-family`)

- [ ] Weight/value 0/1 knapsack tab (from F1): add a tab with weights, values and capacity W using `dp[j] = max(dp[j], dp[j - w] + v)` swept downward; then the "knapsack" title word fits and LC 474 and 879 (max/second capacity) can be demonstrated.
- [ ] 2D table behind the 1D row (from F4): a view or card showing `f[i][j]` (first i items, total j), reading row i-1 (0/1) or row i (unbounded), and how one row with the right sweep direction stands in for it (O(nT) to O(T) space).
- [ ] Counting ordered sequences tab (from F1/F5): amount-outer loop for LC 377, side by side with items-outer (LC 518).
- [ ] Target Sum reduction (from F10): a tab or card for LC 494 (parity and |target| <= total check, then count subsets with a downward `+=` sweep).
- [ ] Wrong-direction demonstration (from F8): a toggle that runs the wrong sweep direction to show the failure ([3, 9] upward).
- [ ] Easy row (from F10): none found on LeetCode for this topic; add one if a fitting Easy knapsack-style problem is verified.
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

### 24 DP — State Machine (Stocks etc.) (`dp-state-machine`)

- [ ] Tab: single transaction (from F8): two-state/one-transaction machine (buy1, sell1 only); brings LC 121 a real tab.
- [ ] Tab: unlimited transactions (from F8): hold/free two-state base machine before adding cooldown; LC 122.
- [ ] Tab: transaction fee (from F8): two states, fee charged on sell (same answer if charged on buy); LC 714.
- [ ] Tab: at most k transactions (from F8, F5): arrays of k buy/sell states, O(nk), k >= n/2 shortcut; LC 188.
- [ ] Per-tab how-steps, analogy and by-hand example for the two-transaction tab (from F2): full steps for LC 123 (states, init, in-place order, answer sell2).
- [ ] Drawn state diagram (from F7): replace the arrow list with a drawn diagram and define "transition".

### 25 DP — Intervals, Bitmask & Tree (`dp-intervals-bitmask`)

- [ ] Digit DP tab (from F1): add a variant counting numbers <= N with a digit property (state `(pos, tight, count)`; `tight` means every digit so far equals N's prefix, so the next digit is capped at N's digit), with a brute force over 0..N, a how-step and a `when` signal; then re-add LC 233 "Number of Digit One" (Hard, slug `number-of-digit-one`) to `problems` and restore "& Digit" in the title.
- [ ] By-hand examples for the bitmask and tree tabs (from F11): the lesson has one for interval DP only.
- [ ] Full per-technique how-steps (from F11): step 4 (the choice) and step 5 (closing) differ for the three tabs; give each tab its own steps.
- [ ] Easy LeetCode row (from F10): none verified; find a real Easy that fits interval, bitmask or tree DP and verify it with LeetCode GraphQL (blocked check not attempted).
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

## Part V

### 26 Greedy (`greedy`)

- [ ] Coin change counterexample tab (from F10 note): add a tab tracing greedy vs DP on coins 1,3,4 amount 6; LeetCode 322 pairs with it.
- [ ] Greedy-choice and exchange argument for Jump Game and Gas Station (from F3): add how-steps or a card showing the argument for those tabs, not only intervals.
- [ ] Sort by ratio or deadline (from F3/data hygiene): fractional knapsack or job sequencing tab; `core` names these keys but no tab teaches them.

### 27 Intervals & Sweep Line (`intervals`)

- [ ] Insert Interval how-steps, analogy and by-hand example (from F1): a full three-phase walkthrough (before, overlap, after) with its own by-hand table; one sentence naming the phases is already in the how list; LC 57 goes with it.
- [ ] Min-heap of end times for Meeting Rooms II (from F3): sort by start and keep a min-heap of end times (pop when the earliest end <= next start); compare with the sweep tab; LC 253 alternative.
- [ ] Sort-by-end greedy tab (from F3): earliest-finish-first for maximum non-overlapping intervals; LC 435 and LC 452 live in the greedy lesson and should cross-reference it.
- [ ] Heap-based sweep (from F4/F10): events plus a max-heap of active heights (LC 218 The Skyline Problem, Hard) and offline queries sorted with a heap of intervals by size (LC 1851 Minimum Interval to Include Each Query, Hard); both removed from the rows until a heap is taught here.
- [ ] Calendar booking tab (from F4/F10): LC 729 My Calendar I uses neither sort nor sweep (pairwise s < e2 and s2 < e, or an ordered set / binary search); removed from the rows; add with a calendar-booking variant.

### 28 Bit Manipulation (`bit-manipulation`)

- [ ] How-steps for shifts and the bit-i test (from F4): in Subsets add `1 << i` (only bit i set), `1 << n` = 2^n, `mask >> i & 1` (shift bit i down and keep it) with Python precedence; LC 201 and LC 190 use shifts.
- [ ] OR, NOT and set/clear/toggle/test-bit idioms (from F4): new how-steps or a tab (set: `x | 1 << i`, clear: `x & ~(1 << i)`, toggle: `x ^ 1 << i`, test); LC 338 and LC 190 go with it.
- [ ] `n & -n` isolate-lowest-bit how-step (from F4): add a step or tab showing `x & -x` and splitting by it; LC 260 goes with it.
- [ ] Parity (`x & 1`, XOR of all bits) is named nowhere in the lesson (from F4/hygiene): add a how-step or card if "parity" should return to `when`.
- [ ] Python negatives view (from F2): a tab or card showing two's complement, `~x == -x - 1`, 32-bit masking; LC 371 and LC 190 go with it.
- [ ] Mention the `out = []` line in the Subsets tab as its own step (from F6).
- [ ] Verify LC 231 Power of Two (from F8): number 231, Easy, slug `power-of-two`, not premium. The LeetCode GraphQL call was blocked in this session, so the row was added from memory and needs a check.

### 29 Matrix Manipulation (Rotate, Spiral, Set Zeroes) (`math-matrix`)

- [ ] Math tab (from F1, F3): add fast exponentiation by squaring (trace x, n, result while n halves; negative n by inverting x; O(log n) multiplications), gcd by Euclid (O(log min(a, b)) steps), primes and the sieve, digit and carry arithmetic, Python `//` and `%` with negatives; restore the "O(log n) for powers" chip part only with it. LeetCode rows that go with it: 50 Pow(x, n), 172 Factorial Trailing Zeroes, 204 Count Primes, 43 Multiply Strings, 66 Plus One, 67 Add Binary, 202 Happy Number (optional; also in fast-slow-pointers).
- [ ] Geometry tab (from F2): collinearity by cross product `(B.x-A.x)*(C.y-A.y) == (B.y-A.y)*(C.x-A.x)`, or slope as (dy, dx) divided by gcd with a fixed sign (dx > 0, or dx == 0 and dy > 0); why a float slope is unsafe (points (0,0), (94911151, 94911150), (94911152, 94911151): float slopes compare equal, cross product says not collinear). LeetCode row that goes with it: 149 Max Points on a Line.
- [ ] Restore the title "Math, Matrix & Geometry" only after both tabs above exist (from F1, F2).
- [ ] Rotation cycles (from hygiene): `visualization` no longer promises 4-cycles; add a 4-cycle rotate variant only if wanted.
- [ ] Optional rows (from F11): 566 Reshape the Matrix (Easy, verified) would need a reshape or flatten-index how-step.

## Part VI

### 30 Segment Tree & Fenwick Tree (BIT) (`segment-fenwick`)

- [ ] Lazy propagation / range update tab (from F4): a segment tree variant that stores a pending change on a node and pushes it down only when a walk must go inside; range add or assign with range sum or max. LC 218 (The Skyline Problem, range chmax) and LC 699 (Falling Squares, range assign plus range max, with compression) go with it.
- [ ] Coordinate compression and counting by value order (from F4/F6): map values to ranks, then process elements in order and ask a Fenwick tree how many smaller values were seen. LC 315 (Count of Smaller Numbers After Self), LC 327 (Count of Range Sum, over compressed prefix sums) and LC 493 (Reverse Pairs, compressed 2*nums) go with it.
- [ ] Fenwick build phase (from F2): add a build step to the Fenwick tab (n adds, or the O(n) pass pushing each cell into i + (i & -i)) with panel lines and a build visual, so the tab starts from an empty table.
- [ ] Fenwick numbered how-steps and analogy mapping (from F9): a three-line procedure (read cell, clear lowest bit, repeat; update adds lowest bit) and a ledger mapping for "block".
- [ ] Two-Fenwick-tree range update (from F3): show range add with range sum using two BITs, as the Fenwick counterpart of lazy propagation.
- [ ] Easier row bridge (from F6): add an Easy or Medium point-update plus range query problem once one is verified against LeetCode; none was verified (GraphQL not used).
- [ ] Update-phase visit counter (from F7): the counter now counts each node once going down; if a count of pulls on the way back up is wanted, add a separate stat.
- [ ] No verified Easy LeetCode row fits this lesson yet; add one when a fitting problem is found.

### 31 Advanced Strings (KMP, Rabin-Karp) (`strings`)

- [ ] Z-function tab (from F1): z-array of "aabxaab", the [l, r) window reusing earlier matches, search via p + '#' + s; LC 28 gets a second method; then retitle back to include Z.
- [ ] Manacher tab (from F1): odd and even centres, mirror, expansion, linear time; LC 5 (Longest Palindromic Substring) returns with it.
- [ ] Expand-around-centre palindromes (from F1/F8): the 2n-1 centres technique is not KMP, Rabin-Karp, Z or Manacher; belongs in a two-pointers or palindromes lesson; LC 647 (Palindromic Substrings) returns there (and LC 5 as the O(n^2) baseline).
- [ ] Rabin-Karp how-steps and by-hand example (from F4): hash a window as a base-B number mod Q, top = B^(m-1) mod Q, slide with hs = ((hs - val(out)*top)*B + val(in)) mod Q, verify equal hashes; a worked first-window and first-slide table.
- [ ] Rabin-Karp base and modulus choice, collision probability and multi-pattern use (from F2/F4): large prime modulus, random base, double hashing; goes with LC 187 and LC 1044.
- [ ] Period how-step for the repeat tab (from F9): worked reasoning that a border of length b means shift n - b, with a table for "abcabcabc"; goes with LC 459 and LC 1392.

### 32 Design Data Structures (LRU, Min Stack, Random Set) (`design`)

- [ ] Reservoir sampling tab (from F1): new tab (stream, `n += 1; if random.randrange(n) == 0: pick = x`, message "item n replaces the pick with probability 1/n; an earlier pick survives with (n-1)/n, so after n items each has 1/n"), plus analogy and how-steps. Rows that go with it: LC 398 Random Pick Index (Med), LC 382 Linked List Random Node (Med). Restore "randomized algorithms" to the title and the O(1)-memory reservoir cost to the chip.
- [ ] Fisher-Yates shuffle tab (from F1): for i from n-1 down to 1 swap `a[i]` with `a[randint(0, i)]`, explain why every permutation is equally likely. Row: LC 384 Shuffle an Array (Med).
- [ ] Weighted random pick tab (from F1): prefix sums plus binary search over a random draw. Row: LC 528 Random Pick with Weight (Med).
- [ ] LFU cache tab (from F1/F6): key-to-frequency map plus frequency-to-ordered-list, `minFreq`. Rows already in the table (LC 460 LFU Cache, LC 432 All O`one) would then be demonstrated.
- [ ] Analogy and numbered how-steps for the min-stack and random-set tabs (from F5): the coat-check analogy covers only the LRU tab.
- [ ] Removed row LC 295 Find Median from Data Stream (from F6): two heaps, belongs to the `heap` lesson.

### 33 Game Theory, Minimax & Memoized Search (`game-theory`)

- [ ] Full minimax walkthrough with a min step (from F1): add a tab or by-hand example where one side maximises and the other minimises (not negated), with LC 375 (Guess Number Higher or Lower II) as its row.
- [ ] Nim / Sprague-Grundy tab (from F5): several piles, win iff XOR of pile sizes is non-zero, Grundy values for any impartial game; LC 292 and LC 877 connect here.
- [ ] Bottom-up vs top-down contrast (from F10): show the same game filled both ways; add how-steps (fill singles, fill by length, answer `dp[0][n-1] >= 0`), an analogy and a by-hand table for tab 2.
- [ ] Bitmask-state tab (from F3/F9): memoise on a mask of used numbers with the turn implied by the mask; LC 464 (Can I Win) and LC 1140 (Stone Game II, key (i, M)) go with it.
- [ ] Misere play and games with cycles (from F2): show how the terminal rule changes the losing set and why repeated positions break the memo.

