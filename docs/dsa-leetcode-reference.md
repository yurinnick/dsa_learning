# DSA Concepts → LeetCode Map

2026-11-20 · Nikolay

33 categories of core and advanced DSA, each with recognition signals, a template, complexity, a visualization idea and mapped LeetCode problems with notes on how the concept applies. Problem numbers and difficulties are from memory: spot-check before publishing. (P) = premium.

## Part I — Foundations

### 1. Arrays & Hashing

**When to use:** O(1) lookup, counting, grouping, de-duplication, "have I seen X before?".

**Core idea:** trade memory for time. Store seen values, counts or canonical keys in a hash map or set so repeated scans become O(1) lookups.

```python
seen = {}
for i, x in enumerate(nums):
    need = target - x
    if need in seen: return [seen[need], i]
    seen[x] = i
```

**Complexity:** O(n) time, O(n) space. **Visualization:** array on top, hash table below; animate each element hashing into a bucket, highlight collision and lookup hits.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 1 | Two Sum | Easy | Store value→index; for each x look up target−x. One pass replaces O(n²) pair search. |
| 217 | Contains Duplicate | Easy | Set membership; return on first repeat. |
| 49 | Group Anagrams | Med | Canonical key (sorted string or 26-count tuple) puts anagrams in the same bucket. |
| 128 | Longest Consecutive Sequence | Med | Put all in a set; only start counting at numbers with no x−1 in the set, so each run is walked once. |
| 238 | Product of Array Except Self | Med | Prefix-product pass then suffix-product pass; no division. |
| 36 | Valid Sudoku | Med | One set per row, column and box; key the box by (r//3, c//3). |

### 2. Prefix Sums & Difference Arrays

**When to use:** many range-sum queries, "subarray sum equals K", range updates applied offline.

**Core idea:** prefix[j] − prefix[i] is the sum of i..j−1. Pair it with a hash map of earlier prefix values to count subarrays. A difference array turns a range-add into two point updates.

```python
count, pre, freq = 0, 0, {0: 1}
for x in nums:
    pre += x
    count += freq.get(pre - k, 0)
    freq[pre] = freq.get(pre, 0) + 1
```

**Complexity:** O(n) build, O(1) query. **Visualization:** bars with a running-total line; select two indices and show the subtraction of prefix values.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 303 | Range Sum Query – Immutable | Easy | Precompute prefix; each query is one subtraction. |
| 560 | Subarray Sum Equals K | Med | Count earlier prefixes equal to pre−k with a hash map; works with negatives, unlike sliding window. |
| 525 | Contiguous Array | Med | Map 0 to −1; longest subarray between equal prefix sums (first-index map). |
| 974 | Subarray Sums Divisible by K | Med | Hash on prefix % k; equal remainders mean a divisible subarray. |
| 1094 | Car Pooling | Med | Difference array: +passengers at pickup, −at dropoff; running sum must stay ≤ capacity. |
| 304 | Range Sum Query 2D – Immutable | Med | 2D prefix with inclusion–exclusion. |

### 3. Two Pointers

**When to use:** sorted array or string, pair/triplet sums, in-place partition, palindrome checks.

**Core idea:** two indices move toward each other (or the same way) under an invariant that lets you discard candidates safely.

```python
l, r = 0, len(a) - 1
while l 
```

**Complexity:** O(n) after sorting. **Visualization:** two colored pointers walking an array, with the discarded region greyed out.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 125 | Valid Palindrome | Easy | Pointers from both ends skipping non-alphanumerics. |
| 167 | Two Sum II | Med | Sorted: sum too small moves l, too large moves r. |
| 15 | 3Sum | Med | Sort, fix i, two-pointer the rest, skip duplicates at all three positions. |
| 11 | Container With Most Water | Med | Move the shorter wall inward: the only move that can improve area. |
| 42 | Trapping Rain Water | Hard | Track leftMax and rightMax; the lower side is bounded by its own max, so process it. |
| 283 | Move Zeroes | Easy | Same-direction pointers: the write pointer collects non-zeros. |
| 75 | Sort Colors | Med | Dutch national flag: low, mid, high pointers partition into 3 regions. |

### 4. Sliding Window

**When to use:** contiguous subarray or substring with a constraint (longest, shortest, count); fixed-size window statistics.

**Core idea:** keep a window [l, r] and its state; expand r, shrink l while invalid. Each element enters and leaves once.

```python
l = 0
for r, ch in enumerate(s):
    add(ch)
    while invalid():
        remove(s[l]); l += 1
    best = max(best, r - l + 1)
```

**Complexity:** O(n) time, O(alphabet) space. **Visualization:** a highlighted bracket sliding over a string with a live counter table.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 3 | Longest Substring Without Repeating Characters | Med | Shrink from the left when a char count exceeds 1, or jump l past the last index. |
| 424 | Longest Repeating Character Replacement | Med | Window is valid if len − maxFreq ≤ k; maxFreq never needs to decrease. |
| 567 | Permutation in String | Med | Fixed-size window; compare 26-count arrays. |
| 76 | Minimum Window Substring | Hard | Expand until all required chars are covered, then shrink to minimize; track have/need. |
| 209 | Minimum Size Subarray Sum | Med | Positive numbers: shrink while sum ≥ target. |
| 239 | Sliding Window Maximum | Hard | Fixed window plus a monotonic deque of indices for O(1) max. |
| 1004 | Max Consecutive Ones III | Med | Window with at most k zeros. |

### 5. Fast & Slow Pointers, Cycle Detection, Cyclic Sort

**When to use:** cycle in a linked list or functional graph, find the middle, "duplicate in 1..n array".

**Core idea:** Floyd — tortoise moves 1, hare moves 2; they meet iff there is a cycle; resetting one pointer to the head finds the cycle start.

```python
slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next
    if slow is fast: break
```

**Complexity:** O(n) time, O(1) space. **Visualization:** race track animation; show the meeting point and the reset-to-head second phase.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 141 | Linked List Cycle | Easy | Hare catches tortoise iff a cycle exists. |
| 142 | Linked List Cycle II | Med | After meeting, start another pointer at the head; they meet at the cycle entry. |
| 876 | Middle of the Linked List | Easy | When the hare hits the end, the tortoise is at the middle. |
| 202 | Happy Number | Easy | Digit-square-sum sequence is a functional graph; detect the cycle with Floyd. |
| 287 | Find the Duplicate Number | Med | Treat i → nums[i] as a linked list; the duplicate is the cycle entry. |
| 41 | First Missing Positive | Hard | Cyclic sort: swap value v to index v−1; the first mismatch is the answer. |
| 442 | Find All Duplicates in an Array | Med | Mark visited by negating nums[abs(x)−1]. |

### 6. Stack & Monotonic Stack / Deque

**When to use:** matching and nesting, next greater or smaller element, histogram areas, expression evaluation, window max.

**Core idea:** keep a stack whose values are monotonic; popping resolves each element's "next greater" the moment a bigger element arrives.

```python
res, st = [0]*n, []          # st holds indices, decreasing values
for i, x in enumerate(a):
    while st and a[st[-1]] 
```

**Complexity:** O(n) amortized. **Visualization:** bars with a stack column at the side; popped bars flash and draw an arrow to the element that resolved them.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 20 | Valid Parentheses | Easy | Push openers; a closer must match the top. |
| 155 | Min Stack | Med | Parallel stack of running minima. |
| 150 | Evaluate Reverse Polish Notation | Med | Operands on the stack; an operator pops two. |
| 739 | Daily Temperatures | Med | Decreasing stack of indices; the pop gives the wait time. |
| 496 / 503 | Next Greater Element I / II | Easy / Med | Monotonic stack; II loops the array twice for circularity. |
| 84 | Largest Rectangle in Histogram | Hard | Increasing stack; on pop, width is the distance between the new top and the current index. |
| 85 | Maximal Rectangle | Hard | Per row build histogram heights, then reuse #84. |
| 239 | Sliding Window Maximum | Hard | Monotonic deque: front is the current max; drop out-of-window indices. |
| 227 | Basic Calculator II | Med | Stack of terms; resolve * and / immediately, sum at the end. |
| 394 | Decode String | Med | Stack of (count, partial string) at each opening bracket. |

### 7. Binary Search (including search on the answer)

**When to use:** sorted or rotated sorted data, any monotonic predicate, "minimize the maximum" or "maximize the minimum".

**Core idea:** halve the search space each step by testing a monotonic condition. For optimization problems, binary search the answer value and check feasibility with a greedy pass or simulation.

```python
lo, hi = 0, n            # answer in [lo, hi]
while lo 
```

**Complexity:** O(log N) × cost of ok. **Visualization:** lo, mid, hi markers over a number line; shade the discarded half; for answer-search show the predicate as a green/red strip.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 704 | Binary Search | Easy | Baseline implementation. |
| 74 | Search a 2D Matrix | Med | Treat the matrix as a flattened sorted array; mid → (mid//n, mid%n). |
| 33 | Search in Rotated Sorted Array | Med | One half is always sorted; decide which half holds the target. |
| 153 | Find Minimum in Rotated Sorted Array | Med | Compare mid to right to find the pivot. |
| 34 | First and Last Position of Element | Med | Two binary searches: lower bound and upper bound. |
| 875 | Koko Eating Bananas | Med | Search speed k; feasible if sum(ceil(p/k)) ≤ h. |
| 1011 | Capacity To Ship Packages Within D Days | Med | Search capacity; greedy day count check. |
| 410 | Split Array Largest Sum | Hard | Search the max sum; greedy count of subarrays ≤ m. |
| 4 | Median of Two Sorted Arrays | Hard | Binary search the partition point on the shorter array so the halves balance. |
| 162 | Find Peak Element | Med | Move toward the larger neighbor; a peak must exist on that side. |

### 8. Sorting, Divide & Conquer, Quickselect, Counting

**When to use:** ordering needed, k-th element, counting inversions, merging sorted structures.

**Core idea:** divide, solve, combine. Quickselect partitions around a pivot and recurses on one side only (average O(n)). Bucket and counting sort exploit bounded ranges.

```python
def select(a, k):             # k-th smallest, 0-indexed
    pivot = random.choice(a)
    lo = [x for x in a if x 
```

**Complexity:** merge sort O(n log n); quickselect O(n) average; counting O(n+k). **Visualization:** recursion tree for merge sort; partition animation for quicksort.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 912 | Sort an Array | Med | Implement merge sort, heap sort or quicksort. |
| 215 | Kth Largest Element in an Array | Med | Quickselect, average O(n) (or a heap). |
| 148 | Sort List | Med | Merge sort on a linked list: split with slow/fast, merge. |
| 169 | Majority Element | Easy | Boyer–Moore voting: pairs of different elements cancel. |
| 164 | Maximum Gap | Med | Bucket sort (pigeonhole): the max gap lies between buckets, not within. |
| 451 | Sort Characters By Frequency | Med | Bucket by frequency. |
| 315 | Count of Smaller Numbers After Self | Hard | Merge sort counting right-side elements jumped during merge (or a BIT, §30). |
| 493 | Reverse Pairs | Hard | Merge sort with a two-pointer count before merging. |

## Part II — Linked Lists, Trees & Heaps

### 9. Linked Lists

**When to use:** pointer rewiring, in-place reorder, merging, designs needing O(1) removal.

**Core idea:** use a dummy head to unify edge cases; keep prev/cur/next while rewiring; combine with fast/slow for the midpoint.

```python
prev, cur = None, head
while cur:
    cur.next, prev, cur = prev, cur, cur.next
return prev
```

**Complexity:** O(n) time, O(1) space. **Visualization:** nodes as boxes with arrows; animate pointer reassignment step by step with named pointers.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 206 | Reverse Linked List | Easy | Three-pointer rewiring. |
| 21 | Merge Two Sorted Lists | Easy | Dummy head; attach the smaller node each step. |
| 19 | Remove Nth Node From End | Med | Two pointers n apart; the dummy handles removing the head. |
| 143 | Reorder List | Med | Find the middle, reverse the second half, interleave. |
| 234 | Palindrome Linked List | Easy | Middle, reverse half, compare. |
| 138 | Copy List with Random Pointer | Med | Hash map old→new, or interleave copies for O(1) space. |
| 2 | Add Two Numbers | Med | Digit by digit with carry. |
| 25 | Reverse Nodes in k-Group | Hard | Reverse segments of k, reconnect borders. |
| 23 | Merge k Sorted Lists | Hard | Min-heap of heads, or divide-and-conquer pairwise merge. |
| 146 | LRU Cache | Med | Hash map plus doubly linked list: O(1) lookup and O(1) move-to-front or evict. |

### 10. Trees: DFS, BFS, Traversals

**When to use:** hierarchical data, path, depth and diameter questions, level-based questions.

**Core idea:** recursion returns information upward (post-order) or passes constraints downward (pre-order). BFS with a queue gives level order.

```python
def dfs(node):
    if not node: return base
    l, r = dfs(node.left), dfs(node.right)
    best[0] = max(best[0], combine_through_node(l, r, node))  # global answer
    return extend_path(l, r, node)                           # what the parent needs
```

**Complexity:** O(n) time, O(h) space. **Visualization:** tree with a call-stack panel; highlight pre/in/post-order visit order and show returned values bubbling up.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 104 | Maximum Depth of Binary Tree | Easy | 1 + max(left, right). |
| 226 | Invert Binary Tree | Easy | Swap children recursively. |
| 100 / 572 | Same Tree / Subtree of Another Tree | Easy | Simultaneous recursion; #572 calls #100 at every node. |
| 102 | Binary Tree Level Order Traversal | Med | BFS; snapshot len(queue) per level. |
| 199 | Binary Tree Right Side View | Med | BFS last node per level, or DFS right-first with depth. |
| 543 | Diameter of Binary Tree | Easy | Post-order: update the global with l + r, return 1 + max(l, r). |
| 110 | Balanced Binary Tree | Easy | Return height, or sentinel −1 when unbalanced. |
| 236 | Lowest Common Ancestor | Med | If p and q are found in different subtrees, the current node is the LCA. |
| 124 | Binary Tree Maximum Path Sum | Hard | Same global-vs-returned split; clamp negative child gains to 0. |
| 297 | Serialize and Deserialize Binary Tree | Hard | Pre-order with null markers; rebuild with an iterator. |
| 105 | Construct Tree from Preorder & Inorder | Med | Preorder gives the root; the inorder index splits subtree sizes. |
| 437 | Path Sum III | Med | Prefix sum plus hash map along the root-to-node path (backtrack the map). |

### 11. Binary Search Trees

**When to use:** ordered data with insert, delete and lookup; inorder traversal is sorted.

**Core idea:** left < node < right gives O(h) search. Validity is about ranges, not just the parent comparison.

```python
def valid(n, lo=-inf, hi=inf):
    return not n or (lo 
```

**Complexity:** O(h) per op; O(n) traversal. **Visualization:** BST insert path highlighting; show inorder as a sorted ribbon.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 98 | Validate Binary Search Tree | Med | Pass (lo, hi) bounds down, or check inorder is strictly increasing. |
| 230 | Kth Smallest Element in a BST | Med | Iterative inorder, stop at k. |
| 235 | LCA of a BST | Med | Both < node go left, both > go right, else the split point is the LCA. |
| 450 | Delete Node in a BST | Med | Leaf, one child, or two children (replace with the inorder successor). |
| 108 | Convert Sorted Array to BST | Easy | Middle element as root, recursively. |
| 701 | Insert into a BST | Med | Follow comparisons to a null spot. |

### 12. Heap / Priority Queue

**When to use:** top-K, k-th element, streaming median, merging sorted streams, scheduling by earliest or lowest cost.

**Core idea:** a heap gives O(log n) push and pop of the min (or max). For top-K largest, keep a min-heap of size K.

```python
h = []
for x in nums:
    heapq.heappush(h, x)
    if len(h) > k: heapq.heappop(h)   # h[0] is the k-th largest
```

**Complexity:** O(n log k). **Visualization:** heap as a tree and as an array side by side; sift-up and sift-down animation.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 703 | Kth Largest Element in a Stream | Easy | Fixed-size min-heap. |
| 1046 | Last Stone Weight | Easy | Max-heap (negated values). |
| 215 | Kth Largest Element in an Array | Med | Size-k min-heap. |
| 347 | Top K Frequent Elements | Med | Count, then a heap of size k (or bucket sort). |
| 973 | K Closest Points to Origin | Med | Max-heap of size k by distance. |
| 621 | Task Scheduler | Med | Max-heap of counts plus a cooldown queue (or a formula). |
| 355 | Design Twitter | Med | Merge the k most recent tweets with a heap. |
| 253 | Meeting Rooms II (P) | Med | Min-heap of end times; reuse a room if the earliest end ≤ the new start. |
| 295 | Find Median from Data Stream | Hard | Two heaps (max-heap lower half, min-heap upper half), balanced by size. |
| 23 | Merge k Sorted Lists | Hard | Heap of current heads. |
| 502 | IPO | Hard | Sort by capital; max-heap of profits among affordable projects. |

### 13. Trie (Prefix Tree)

**When to use:** prefix search, dictionary of words, autocomplete, word search over many words.

**Core idea:** each node is a character; paths are prefixes; flag nodes that end words. Shared prefixes share nodes.

```python
class Trie:
    def __init__(s): s.ch, s.end = {}, False
    def insert(s, w):
        n = s
        for c in w: n = n.ch.setdefault(c, Trie())
        n.end = True
```

**Complexity:** O(L) per op; O(total chars) space. **Visualization:** growing tree as words are typed; highlight the path for a prefix query.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 208 | Implement Trie | Med | Direct implementation of insert, search and startsWith. |
| 211 | Design Add and Search Words | Med | DFS through the trie, branching on the wildcard. |
| 212 | Word Search II | Hard | Trie of words; one DFS over the grid prunes by trie prefix; delete found leaves. |
| 1268 | Search Suggestions System | Med | Trie (or sorted list plus binary search) returning the top 3 per prefix. |
| 14 | Longest Common Prefix | Easy | Walk the trie while there is a single child and no word end. |
| 421 | Maximum XOR of Two Numbers | Med | Binary trie: greedily choose the opposite bit at each level. |

## Part III — Search & Graphs

### 14. Backtracking

**When to use:** enumerate all subsets, permutations, combinations or placements; constraint satisfaction.

**Core idea:** build a candidate incrementally, recurse, then undo the choice. Prune as soon as constraints fail.

```python
def bt(path, start):
    if done(path): res.append(path[:]); return
    for i in range(start, n):
        if skip(i): continue          # dedupe / prune
        path.append(a[i]); bt(path, i + 1); path.pop()
```

**Complexity:** exponential (O(2ⁿ), O(n!)); pruning matters. **Visualization:** decision tree growing and collapsing; show chosen and unchosen state, pruned branches in grey.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 78 | Subsets | Med | Include or exclude each element, or iterate start..n. |
| 90 | Subsets II | Med | Sort; skip a[i] == a[i−1] at the same depth to avoid duplicates. |
| 46 | Permutations | Med | Track a used set, or swap in place. |
| 47 | Permutations II | Med | Sort and skip duplicates unless the previous equal element was used. |
| 39 | Combination Sum | Med | Reuse allowed: recurse with the same index; prune when the remainder < 0. |
| 40 | Combination Sum II | Med | Single use plus skipping equal siblings. |
| 17 | Letter Combinations of a Phone Number | Med | One level per digit. |
| 22 | Generate Parentheses | Med | Track open and close counts; add a closer only if close < open. |
| 79 | Word Search | Med | DFS on the grid with in-place visited marking, restored on return. |
| 131 | Palindrome Partitioning | Med | Choose a palindromic prefix, recurse on the rest. |
| 51 | N-Queens | Hard | Row-by-row placement with column and diagonal sets for O(1) conflict checks. |
| 37 | Sudoku Solver | Hard | Try digits in an empty cell with row, column and box sets; backtrack on a dead end. |

### 15. Graph Traversal: BFS, DFS, Grids

**When to use:** connected components, flood fill, reachability, shortest path in an unweighted graph, grid problems.

**Core idea:** DFS goes deep (stack or recursion); BFS goes by layers (queue), so first arrival is the shortest unweighted distance. Mark visited on push. Multi-source BFS starts from all sources at once.

```python
q = deque([start]); dist = {start: 0}
while q:
    u = q.popleft()
    for v in adj[u]:
        if v not in dist:
            dist[v] = dist[u] + 1; q.append(v)
```

**Complexity:** O(V+E). **Visualization:** grid or graph with frontier coloring; BFS rings expanding versus DFS snaking.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 200 | Number of Islands | Med | DFS or BFS flood fill; count the launches. |
| 695 | Max Area of Island | Med | Flood fill returning component size. |
| 133 | Clone Graph | Med | DFS or BFS plus a map old→new to handle cycles. |
| 417 | Pacific Atlantic Water Flow | Med | Reverse thinking: BFS from each ocean inward to higher cells; intersect. |
| 994 | Rotting Oranges | Med | Multi-source BFS; levels are minutes. |
| 286 | Walls and Gates (P) | Med | Multi-source BFS from all gates. |
| 130 | Surrounded Regions | Med | Flood from border O cells; everything else flips. |
| 785 | Is Graph Bipartite? | Med | BFS or DFS 2-coloring; a conflict means an odd cycle. |
| 127 | Word Ladder | Hard | BFS over words, neighbors via wildcard buckets (h*t). |
| 1091 | Shortest Path in Binary Matrix | Med | 8-direction BFS. |
| 261 | Graph Valid Tree (P) | Med | Connected with exactly n−1 edges (or no cycle via DFS or DSU). |

### 16. Topological Sort (DAGs)

**When to use:** dependency ordering, prerequisites, build order, cycle detection in directed graphs.

**Core idea:** Kahn's algorithm — repeatedly remove nodes with indegree 0; if you can't remove all, there is a cycle. Or DFS with 3-color states.

```python
q = deque(i for i in range(n) if indeg[i] == 0); order = []
while q:
    u = q.popleft(); order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0: q.append(v)
return order if len(order) == n else []
```

**Complexity:** O(V+E). **Visualization:** DAG with indegree badges counting down; nodes peel off layer by layer.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 207 | Course Schedule | Med | Cycle detection: can all nodes be popped? |
| 210 | Course Schedule II | Med | Output the Kahn order. |
| 269 | Alien Dictionary (P) | Hard | Edges from the first differing char of adjacent words, then topo-sort letters; handle the invalid-prefix case. |
| 310 | Minimum Height Trees | Med | Peel leaves layer by layer until 1 or 2 nodes remain. |
| 1136 | Parallel Courses (P) | Med | Longest path layers equal the number of Kahn rounds. |
| 802 | Find Eventual Safe States | Med | Reverse graph plus Kahn, or DFS coloring. |

### 17. Union-Find (Disjoint Set Union)

**When to use:** dynamic connectivity, grouping, cycle detection in undirected graphs, Kruskal's MST.

**Core idea:** a forest of parent pointers; find with path compression and union by rank or size give near-O(1) amortized operations.

```python
def find(x):
    while p[x] != x:
        p[x] = p[p[x]]; x = p[x]
    return x
def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb: return False
    p[ra] = rb; return True
```

**Complexity:** about O(α(n)) per op. **Visualization:** sets as trees; animate union merging and path compression flattening.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 547 | Number of Provinces | Med | Union friends; count roots. |
| 684 | Redundant Connection | Med | The first edge whose endpoints already share a root closes the cycle. |
| 323 | Number of Connected Components (P) | Med | Components = n − successful unions. |
| 721 | Accounts Merge | Med | Union accounts sharing an email; group emails by root. |
| 990 | Satisfiability of Equality Equations | Med | Union all ==, then verify each != has different roots. |
| 128 | Longest Consecutive Sequence | Med | Alternative: union x with x+1 and track component size. |
| 305 | Number of Islands II (P) | Hard | Online union as land cells are added. |
| 1584 | Min Cost to Connect All Points | Med | Kruskal using DSU (see §19). |

### 18. Shortest Paths (Dijkstra, Bellman-Ford, Floyd–Warshall, 0-1 BFS)

**When to use:** weighted graphs; minimum cost, time or effort; at most K edges; all-pairs on small graphs.

**Core idea:** Dijkstra greedily finalizes the closest unvisited node with a min-heap (non-negative weights). Bellman-Ford relaxes all edges V−1 times (handles negatives and "at most K stops" by limiting rounds). Floyd–Warshall is DP over intermediate nodes, O(V³). 0-1 BFS uses a deque for weights 0 and 1.

```python
dist = [inf]*n; dist[s] = 0; h = [(0, s)]
while h:
    d, u = heappop(h)
    if d > dist[u]: continue
    for v, w in adj[u]:
        if d + w 
```

**Complexity:** Dijkstra O((V+E) log V); Bellman-Ford O(VE); Floyd O(V³). **Visualization:** weighted graph with a priority-queue panel and distance labels updating on relaxation.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 743 | Network Delay Time | Med | Dijkstra from the source; answer is the max distance. |
| 787 | Cheapest Flights Within K Stops | Med | Bellman-Ford limited to K+1 rounds (copy dist each round), or BFS with (node, stops) state. |
| 1631 | Path With Minimum Effort | Med | Dijkstra where cost is the max edge difference on the path (minimax). |
| 778 | Swim in Rising Water | Hard | Dijkstra minimizing max cell elevation (or binary search plus BFS or DSU). |
| 1334 | Find the City With Smallest Number of Neighbors | Med | Floyd–Warshall all-pairs, count within the threshold. |
| 1514 | Path with Maximum Probability | Med | Dijkstra on max-product (negative log, or max-heap). |
| 505 | The Maze II (P) | Med | Dijkstra where each edge is a roll until a wall. |
| 1368 | Min Cost to Make at Least One Valid Path in Grid | Hard | 0-1 BFS: following an arrow costs 0, changing one costs 1. |

### 19. Minimum Spanning Tree (Kruskal / Prim)

**When to use:** connect all nodes at minimum total edge cost.

**Core idea:** Kruskal sorts edges and adds an edge if it joins different components (DSU). Prim grows the tree from a node using a min-heap of crossing edges.

```python
edges.sort()
for w, a, b in edges:
    if union(a, b): total += w; used += 1
```

**Complexity:** O(E log E). **Visualization:** edges sorted at the side; accepted edges turn green, rejected (cycle) edges turn red.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 1584 | Min Cost to Connect All Points | Med | Complete graph with Manhattan weights; Prim O(n²) or Kruskal. |
| 1135 | Connecting Cities With Minimum Cost (P) | Med | Direct Kruskal; fail if components > 1. |
| 1489 | Find Critical and Pseudo-Critical Edges in MST | Hard | Re-run Kruskal excluding or forcing each edge. |
| 1168 | Optimize Water Distribution in a Village (P) | Hard | Virtual node 0 with well costs as edges; MST. |

### 20. Advanced Graph Algorithms (SCC, Bridges, Euler Paths)

**When to use:** critical links and articulation points, strongly connected components, using every edge exactly once.

**Core idea:** Tarjan low-link — low[u] is the earliest discovery time reachable; edge (u, v) is a bridge if low[v] > disc[u]. Hierholzer — DFS, append nodes post-order, reverse to get the Euler path.

```python
def dfs(u, parent):
    disc[u] = low[u] = next(timer)
    for v in adj[u]:
        if v == parent: continue
        if v in disc: low[u] = min(low[u], disc[v])
        else:
            dfs(v, u); low[u] = min(low[u], low[v])
            if low[v] > disc[u]: bridges.append((u, v))
```

**Complexity:** O(V+E). **Visualization:** DFS tree with back-edges drawn; show disc and low numbers and highlight bridges in red.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 1192 | Critical Connections in a Network | Hard | Tarjan bridge-finding. |
| 332 | Reconstruct Itinerary | Hard | Hierholzer on lexicographically sorted adjacency. |
| 2097 | Valid Arrangement of Pairs | Hard | Euler path in a directed graph; start where out − in = 1. |
| 802 | Find Eventual Safe States | Med | Directed cycle detection with 3-color DFS (basis for SCC thinking). |
| 399 | Evaluate Division | Med | Weighted graph or weighted union-find; path product is the answer. |
| 886 | Possible Bipartition | Med | Bipartite check (2-coloring). |

## Part IV — Dynamic Programming

General recipe for the site: (1) define the state, (2) write the recurrence, (3) set base cases, (4) fix the evaluation order, (5) optimize space. Show memoized recursion, bottom-up table and space-optimized version side by side.

### 21. DP — 1D / Linear

**When to use:** decisions along a sequence where the answer at i depends on a few earlier answers.

**Core idea:** dp[i] is the best or count for prefix i. Often the recurrence needs only the last 1–2 values, so space drops to O(1).

```python
a, b = 0, 0                    # House Robber
for x in nums:
    a, b = b, max(b, a + x)
return b
```

**Complexity:** typically O(n). **Visualization:** a dp array filling left to right with arrows to dependencies.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 70 | Climbing Stairs | Easy | dp[i] = dp[i−1] + dp[i−2]. |
| 746 | Min Cost Climbing Stairs | Easy | dp[i] = cost[i] + min(dp[i−1], dp[i−2]). |
| 198 | House Robber | Med | Take or skip: max(dp[i−1], dp[i−2] + x). |
| 213 | House Robber II | Med | Circular: run twice, excluding the first, then the last. |
| 91 | Decode Ways | Med | Add dp[i−1] for a valid single digit, dp[i−2] for a valid two-digit number. |
| 139 | Word Break | Med | dp[i] is true if some j < i has dp[j] and s[j:i] in the dictionary. |
| 152 | Maximum Product Subarray | Med | Track both max and min ending here (negatives flip). |
| 53 | Maximum Subarray | Med | Kadane: cur = max(x, cur + x). |
| 300 | Longest Increasing Subsequence | Med | O(n²) dp, or O(n log n) with patience-sorting tails plus binary search. |
| 322 | Coin Change | Med | dp[a] = min(dp[a−c] + 1), unbounded-knapsack style. |
| 279 | Perfect Squares | Med | Same as coin change with squares as coins. |

### 22. DP — 2D Grid & Two-String

**When to use:** two sequences (edit distance, LCS), grid paths, matching with wildcards.

**Core idea:** dp[i][j] over prefixes of both inputs (or cell coordinates). The transition looks at match or mismatch and the neighbors (i−1, j), (i, j−1), (i−1, j−1).

```python
for i in range(1, m+1):
    for j in range(1, n+1):
        dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
```

**Complexity:** O(mn); space reducible to O(min(m, n)). **Visualization:** 2D table with highlighted dependency cells; backtrack the path to reconstruct the answer.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 62 | Unique Paths | Med | dp[i][j] = dp[i−1][j] + dp[i][j−1]. |
| 63 | Unique Paths II | Med | Obstacles zero out cells. |
| 64 | Minimum Path Sum | Med | grid value plus min(up, left). |
| 221 | Maximal Square | Med | 1 + min(up, left, diagonal) for 1-cells. |
| 1143 | Longest Common Subsequence | Med | Match: diagonal + 1; else max(up, left). |
| 72 | Edit Distance | Med | Insert, delete, replace map to left, up, diagonal + 1. |
| 97 | Interleaving String | Med | dp[i][j]: can the first i of s1 and j of s2 form s3[:i+j]. |
| 115 | Distinct Subsequences | Hard | Count ways: use or skip the matching char. |
| 10 | Regular Expression Matching | Hard | Star means zero occurrences (skip 2 in the pattern) or consume one char if it matches. |
| 44 | Wildcard Matching | Hard | Star matches empty or extends over one char. |
| 174 | Dungeon Game | Hard | Reverse DP from the bottom-right (minimum HP needed). |

### 23. DP — Knapsack Family

**When to use:** choose items under a capacity or target; subset sum; counting combinations versus permutations.

**Core idea:** 0/1 knapsack iterates capacity backwards (each item once); unbounded iterates forwards (reuse allowed). Loop order decides combinations (items outer) versus permutations (target outer).

```python
dp = [False]*(T+1); dp[0] = True          # subset sum (0/1)
for x in nums:
    for t in range(T, x-1, -1):
        dp[t] = dp[t] or dp[t-x]
```

**Complexity:** O(n·T). **Visualization:** a capacity row with items processed one at a time and bits flipping on.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 416 | Partition Equal Subset Sum | Med | 0/1 subset sum to total/2. |
| 494 | Target Sum | Med | Transform to subset sum (total + target)/2 and count ways. |
| 474 | Ones and Zeroes | Med | 2D-capacity 0/1 knapsack (zeros and ones budgets). |
| 518 | Coin Change II | Med | Unbounded, count combinations (coins outer loop). |
| 377 | Combination Sum IV | Med | Count permutations (target outer loop). |
| 322 | Coin Change | Med | Unbounded minimum count. |
| 1049 | Last Stone Weight II | Med | Minimize the difference: subset sum closest to half. |
| 879 | Profitable Schemes | Hard | Two-constraint knapsack (people, profit with a cap). |

### 24. DP — State Machine (Stocks etc.)

**When to use:** a sequence where you're in one of a few modes (holding, not holding, cooldown) and transitions have costs.

**Core idea:** one variable per state, all updated simultaneously each step.

```python
hold, sold, rest = -inf, 0, 0           # cooldown variant
for p in prices:
    hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
return max(sold, rest)
```

**Complexity:** O(n) time, O(1) space (O(k) for k transactions). **Visualization:** a finite state diagram with the active value in each state per day.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 121 | Best Time to Buy and Sell Stock | Easy | One transaction: track the min price so far. |
| 122 | Best Time to Buy and Sell Stock II | Med | Unlimited: sum positive deltas, or hold/free states. |
| 309 | … with Cooldown | Med | Three states: hold, sold, rest. |
| 714 | … with Transaction Fee | Med | Deduct the fee on sell. |
| 123 | … III (at most 2 transactions) | Hard | Four states: buy1, sell1, buy2, sell2. |
| 188 | … IV (at most k transactions) | Hard | Arrays of size k for buy and sell. |
| 801 | Minimum Swaps To Make Sequences Increasing | Hard | Two states per index: swapped or not. |

### 25. DP — Intervals, Bitmask, Tree & Digit

**When to use:** interval DP for the best way to split or merge a segment; bitmask when n ≤ ~20 with subset state; tree DP when answers depend on child subtrees; digit DP to count numbers ≤ N with a property.

**Core idea:** interval — dp[l][r] is the best over a split point k. Bitmask — the state is a set of used items as an integer. Tree — return a tuple of states per node. Digit — state (pos, tight, extra).

```python
for length in range(2, n+1):
    for l in range(0, n-length+1):
        r = l + length - 1
        for k in range(l, r):
            dp[l][r] = best(dp[l][r], dp[l][k] + dp[k+1][r] + cost(l, k, r))
```

**Complexity:** interval O(n³); bitmask O(2ⁿ·n); tree O(n). **Visualization:** triangular table for interval DP; bit-grid for subsets; tree with (take, skip) pairs at nodes.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 5 | Longest Palindromic Substring | Med | dp[l][r] = s[l] == s[r] and dp[l+1][r−1], or expand around the center. |
| 516 | Longest Palindromic Subsequence | Med | Interval DP, or LCS(s, reverse(s)). |
| 312 | Burst Balloons | Hard | Pick the last balloon k to burst in (l, r); subproblems become independent. |
| 1039 | Min Score Triangulation of Polygon | Med | Pick the apex k for edge (l, r). |
| 664 | Strange Printer | Hard | Interval DP merging equal endpoints. |
| 337 | House Robber III | Med | Tree DP: return (rob, skip) per node. |
| 968 | Binary Tree Cameras | Hard | Tree DP with 3 states (covered, has camera, needs cover), or greedy post-order. |
| 847 | Shortest Path Visiting All Nodes | Hard | BFS over (mask, node) states. |
| 464 | Can I Win | Med | Bitmask of used numbers plus memo for the game result. |
| 698 | Partition to K Equal Sum Subsets | Med | Bitmask DP, or backtracking with pruning. |
| 1125 | Smallest Sufficient Team | Hard | Bitmask over required skills. |
| 943 | Find the Shortest Superstring | Hard | TSP-style bitmask DP over words. |
| 233 | Number of Digit One | Hard | Digit DP, or per-position counting. |

## Part V — Greedy, Intervals, Bits, Math

### 26. Greedy

**When to use:** a local optimal choice provably extends to a global optimum (exchange argument); scheduling, covering, jump reach.

**Core idea:** sort by the right key (end time, ratio, deadline) and take the best feasible choice; or maintain a running furthest reach.

```python
intervals.sort(key=lambda x: x[1])      # earliest end first
end, keep = -inf, 0
for s, e in intervals:
    if s >= end: keep += 1; end = e
```

**Complexity:** usually O(n log n) for the sort. **Visualization:** intervals on a timeline; chosen ones highlighted, conflicting ones struck through.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 55 | Jump Game | Med | Track the furthest reachable index. |
| 45 | Jump Game II | Med | BFS-by-levels greedy: extend the window when the current range ends. |
| 134 | Gas Station | Med | If total gas ≥ total cost, restart after any index where the running tank goes negative. |
| 435 | Non-overlapping Intervals | Med | Sort by end; remove those overlapping the kept one. |
| 452 | Minimum Number of Arrows to Burst Balloons | Med | Sort by end; one arrow at the earliest end covers all overlapping. |
| 763 | Partition Labels | Med | Last-occurrence map; cut when the index reaches the running max last index. |
| 621 | Task Scheduler | Med | The most frequent task dictates idle slots (formula). |
| 846 | Hand of Straights | Med | Always start from the smallest remaining card. |
| 678 | Valid Parenthesis String | Med | Track the range [lo, hi] of possible open counts. |
| 1029 | Two City Scheduling | Med | Sort by costA − costB; send the first half to A. |

### 27. Intervals & Sweep Line

**When to use:** overlapping ranges, merging, calendar booking, counting concurrent events, skyline.

**Core idea:** sort by start; merge when next.start ≤ cur.end. A sweep line turns intervals into +1/−1 events processed in time order.

```python
intervals.sort()
out = [intervals[0]]
for s, e in intervals[1:]:
    if s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)
    else: out.append([s, e])
```

**Complexity:** O(n log n). **Visualization:** horizontal bars on a timeline; a sweep line moving across with a live counter.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 56 | Merge Intervals | Med | Sort and merge. |
| 57 | Insert Interval | Med | Add before-overlap, merge the overlap, add after. |
| 252 | Meeting Rooms (P) | Easy | Sorted; any overlap means false. |
| 253 | Meeting Rooms II (P) | Med | Sweep events, or a min-heap of end times. |
| 986 | Interval List Intersections | Med | Two pointers on two sorted lists. |
| 729 / 731 | My Calendar I / II | Med | Overlap checks, or maintain double-booked intervals. |
| 218 | The Skyline Problem | Hard | Sweep events plus a max-heap of active heights. |
| 1851 | Min Interval to Include Each Query | Hard | Offline: sort queries, heap of intervals by size. |

### 28. Bit Manipulation

**When to use:** parity and uniqueness tricks, subsets via masks, power-of-two checks, XOR properties.

**Core idea:** x ^ x = 0; x & (x−1) clears the lowest set bit; x & −x isolates it; shifts multiply or divide by 2.

```python
res = 0
for x in nums: res ^= x            # Single Number
def popcount(x):
    c = 0
    while x: x &= x - 1; c += 1
    return c
```

**Complexity:** O(n) or O(bits). **Visualization:** binary cells flipping with operator animations (AND, OR, XOR, shift).

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 136 | Single Number | Easy | XOR cancels pairs. |
| 137 | Single Number II | Med | Count bits mod 3 per position. |
| 260 | Single Number III | Med | XOR all, then split by the lowest set bit of the result. |
| 191 | Number of 1 Bits | Easy | Kernighan's x &= x−1. |
| 338 | Counting Bits | Easy | dp[i] = dp[i>>1] + (i&1). |
| 268 | Missing Number | Easy | XOR indices with values. |
| 190 | Reverse Bits | Easy | Shift out and in 32 times. |
| 371 | Sum of Two Integers | Med | XOR is the sum without carry; AND<<1 is the carry; loop. |
| 201 | Bitwise AND of Numbers Range | Med | The result is the common binary prefix of left and right. |
| 78 | Subsets (bitmask) | Med | Iterate 0..2ⁿ−1; bit i means include a[i]. |
| 421 | Maximum XOR of Two Numbers | Med | Binary trie (see §13). |

### 29. Math, Matrix & Geometry

**When to use:** simulating rotations or spirals, number theory, fast power, counting formulas.

**Core idea:** in-place matrix tricks (transpose then reverse), layer-by-layer boundaries for spirals, exponentiation by squaring, gcd, modular arithmetic.

```python
def pw(x, n):
    if n 
```

**Complexity:** O(log n) for powers; O(mn) matrix passes. **Visualization:** matrix with highlighted rotation cycles; spiral path animating with shrinking bounds.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 48 | Rotate Image | Med | Transpose then reverse each row. |
| 54 | Spiral Matrix | Med | Shrinking top, bottom, left and right bounds. |
| 73 | Set Matrix Zeroes | Med | Use the first row and column as markers for O(1) space. |
| 202 | Happy Number | Easy | Cycle detection on the digit-square map. |
| 50 | Pow(x, n) | Med | Exponentiation by squaring. |
| 43 | Multiply Strings | Med | Grade-school multiplication into result indices i+j and i+j+1. |
| 66 / 67 | Plus One / Add Binary | Easy | Carry propagation. |
| 149 | Max Points on a Line | Hard | For each point, hash slopes as reduced fractions (gcd). |
| 204 | Count Primes | Med | Sieve of Eratosthenes. |
| 172 | Factorial Trailing Zeroes | Med | Count factors of 5. |

## Part VI — Advanced Data Structures & Strings

### 30. Segment Tree & Fenwick Tree (BIT)

**When to use:** range sum, min or max queries with point or range updates; counting by value order (inversions).

**Core idea:** a segment tree stores an aggregate per segment (O(log n) query and update; lazy propagation for range updates). A Fenwick tree stores partial sums by lowest set bit: a compact prefix sum with updates.

```python
def update(i, d):
    while i 
```

**Complexity:** O(log n) per op; O(n) space. **Visualization:** a tree of segments with the O(log n) nodes touched by a query highlighted; Fenwick index responsibility ranges as stacked bars.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 307 | Range Sum Query – Mutable | Med | Fenwick or segment tree for point update plus range sum. |
| 315 | Count of Smaller Numbers After Self | Hard | Process right to left, BIT over compressed values to count smaller. |
| 327 | Count of Range Sum | Hard | Prefix sums plus BIT or merge-sort counting in [lo, hi]. |
| 493 | Reverse Pairs | Hard | BIT over compressed 2*nums[i], or merge sort. |
| 218 | The Skyline Problem | Hard | Segment tree with range-chmax (alternative to the heap sweep). |
| 699 | Falling Squares | Hard | Range assign and range max on a coordinate-compressed segment tree. |
| 2407 | Longest Increasing Subsequence II | Hard | Segment tree for max over the value range [x−k, x−1]. |

### 31. Advanced Strings (KMP, Rabin-Karp, Z, Manacher)

**When to use:** substring search, repeated patterns, linear-time palindromes, hashing substrings.

**Core idea:** KMP — the LPS (failure) array lets the matcher never move backward. Rabin–Karp — a rolling hash updates a window in O(1). Z-function — match length with the whole string at each index. Manacher — palindromic radii reusing mirror information.

```python
lps = [0]*len(p); k = 0
for i in range(1, len(p)):
    while k and p[i] != p[k]: k = lps[k-1]
    if p[i] == p[k]: k += 1
    lps[i] = k
```

**Complexity:** KMP, Z and Manacher O(n+m); Rabin-Karp O(n) expected. **Visualization:** the pattern sliding along the text, showing which prefix is retained via failure links.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 28 | Find the Index of the First Occurrence | Easy | KMP, or Z on p + '#' + s. |
| 459 | Repeated Substring Pattern | Easy | n % (n − lps[-1]) == 0 and lps[-1] > 0. |
| 214 | Shortest Palindrome | Hard | LPS of s + '#' + reverse(s) gives the longest palindromic prefix. |
| 187 | Repeated DNA Sequences | Med | Rolling hash or 2-bit encoding of 10-mers. |
| 1044 | Longest Duplicate Substring | Hard | Binary search on length plus rolling hash. |
| 686 | Repeated String Match | Med | Rabin–Karp or KMP on the repeated string. |
| 5 / 647 | Longest Palindromic Substring / Palindromic Substrings | Med | Expand around the center O(n²), or Manacher O(n). |
| 1392 | Longest Happy Prefix | Hard | The last value of the LPS array. |

### 32. Design Data Structures & Randomized Algorithms

**When to use:** "design X with O(1) get/put/random", sampling from streams, caches.

**Core idea:** combine primitives: hash map plus doubly linked list (LRU), hash map plus frequency lists (LFU), hash map plus array with swap-remove (random O(1)). Reservoir sampling keeps each of the n items seen with probability k/n.

```python
pick, n = None, 0
for x in stream:
    n += 1
    if random.randrange(n) == 0: pick = x
```

**Complexity:** O(1) per operation for the designs; O(1) memory for reservoir. **Visualization:** map and list connected with pointers; animate moving a node to the head on access.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 146 | LRU Cache | Med | Hash map to a doubly linked list node; move to head on use, evict the tail. |
| 460 | LFU Cache | Hard | Key→freq map plus freq→ordered-dict; track minFreq. |
| 380 | Insert Delete GetRandom O(1) | Med | Array plus index map; remove by swapping with the last. |
| 381 | … Duplicates allowed | Hard | Map value to a set of indices. |
| 432 | All O`one Data Structure | Hard | Doubly linked list of count buckets plus a map. |
| 398 | Random Pick Index | Med | Reservoir sampling. |
| 382 | Linked List Random Node | Med | Reservoir sampling with k = 1. |
| 384 | Shuffle an Array | Med | Fisher–Yates. |
| 528 | Random Pick with Weight | Med | Prefix sums plus binary search. |
| 295 | Find Median from Data Stream | Hard | Two heaps (see §12). |

### 33. Game Theory, Minimax & Memoized Search

**When to use:** two-player optimal play, "can the first player win", states reachable via moves.

**Core idea:** a state is winning if some move leads to a losing state for the opponent. Memoize on the state (bitmask, index pair), or find a math invariant (Nim).

```python
@cache
def win(state):
    return any(not win(nxt) for nxt in moves(state))
```

**Complexity:** O(states × moves). **Visualization:** a game tree with W/L labels propagating bottom-up.

| LC | Problem | Diff | How the concept applies |
|---|---|---|---|
| 292 | Nim Game | Easy | Losing iff n % 4 == 0 (invariant). |
| 877 | Stone Game | Med | Interval DP of score difference: dp[l][r] = max(a[l] − dp[l+1][r], a[r] − dp[l][r−1]). |
| 486 | Predict the Winner | Med | Same score-difference DP. |
| 464 | Can I Win | Med | Bitmask memo. |
| 375 | Guess Number Higher or Lower II | Med | Minimax interval DP: min over guesses of (guess + max(left, right)). |
| 1140 | Stone Game II | Med | Memo on (i, M) with suffix sums. |

## Appendices

### A. Recommended learning order (for site navigation)

- Arrays & Hashing, Two Pointers, Sliding Window, Prefix Sums
- Stack and Monotonic Stack, Binary Search, Linked List with Fast/Slow
- Trees, BST, Heap, Trie
- Backtracking, Graph BFS/DFS, Topological Sort, Union-Find
- 1D DP, 2D DP, Knapsack, State-machine DP
- Greedy, Intervals, Bit Manipulation, Math and Matrix
- Advanced: Shortest Paths, MST, Segment Tree/Fenwick, Interval/Bitmask/Tree DP, Advanced Graph, String Algorithms, Design, Game Theory

### B. Pattern-recognition cheatsheet

| Signal in the problem statement | Likely technique |
|---|---|
| Sorted array, find a pair | Two pointers or binary search |
| Longest or shortest substring/subarray with a property | Sliding window (positives) or prefix sum plus hash (negatives) |
| Next greater or smaller, histogram, span | Monotonic stack |
| Minimize the maximum, or maximize the minimum | Binary search on the answer |
| Top K, k-th, median of a stream | Heap or quickselect |
| All combinations, permutations or subsets | Backtracking |
| Shortest path, unweighted or grid | BFS (multi-source if many starts) |
| Shortest path, weighted | Dijkstra (Bellman-Ford if negatives or at most K edges) |
| Dependencies, ordering, prerequisites | Topological sort |
| Connected, merge groups, redundant edge | Union-Find |
| Count ways or min cost with overlapping subproblems | DP |
| Choose items under a capacity | Knapsack DP |
| Intervals overlap, rooms, schedule | Sort plus greedy, sweep line or heap |
| Prefix search, dictionary of words | Trie |
| Range query with updates | Segment tree or Fenwick |
| n ≤ 20 and subsets | Bitmask DP |
| Cycle in a list, duplicate in 1..n | Fast and slow pointers or cyclic sort |
| O(1) get, put or random | Hash map plus linked list or array |

### C. Suggested data model for the web app

```python
{
  "category": "Sliding Window",
  "slug": "sliding-window",
  "whenToUse": ["contiguous subarray/substring", "longest/shortest with constraint"],
  "coreIdea": "...",
  "template": {"language": "python", "code": "..."},
  "complexity": {"time": "O(n)", "space": "O(k)"},
  "visualization": "window bracket over string with counter table",
  "problems": [
    {"lc": 3, "title": "Longest Substring Without Repeating Characters", "difficulty": "Medium",
     "howConceptApplies": "...", "steps": ["..."], "complexity": {"time": "O(n)", "space": "O(k)"}}
  ]
}
```

Notes: problem numbers and difficulties come from memory of LeetCode's catalog and should be spot-checked before publishing; (P) marks premium problems. Code templates are Python-style skeletons, not drop-in submissions.
