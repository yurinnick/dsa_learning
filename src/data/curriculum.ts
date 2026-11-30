// Generated from docs/dsa-leetcode-reference.md. Problem numbers, difficulties and LeetCode slugs are
// from the reference doc / derived from titles and are unverified: spot-check before publishing.

export interface CurriculumProblem { no: string; name: string; diff: string; how: string; premium: boolean; slug: string }
export interface Category {
  n: number; slug: string; title: string; part: string
  when: string; core: string; template: string; complexity: string; visualization: string
  problems: CurriculumProblem[]
}
export interface Part { id: string; title: string }

export const parts: Part[] = [
  {
    "id": "Part I",
    "title": "Foundations"
  },
  {
    "id": "Part II",
    "title": "Linked Lists, Trees & Heaps"
  },
  {
    "id": "Part III",
    "title": "Search & Graphs"
  },
  {
    "id": "Part IV",
    "title": "Dynamic Programming"
  },
  {
    "id": "Part V",
    "title": "Greedy, Intervals, Bits, Math"
  },
  {
    "id": "Part VI",
    "title": "Advanced Data Structures & Strings"
  }
]

export const curriculum: Category[] = [
  {
    "n": 1,
    "slug": "arrays-hashing",
    "title": "Arrays & Hashing",
    "part": "Part I",
    "when": "O(1) lookup, counting, grouping, de-duplication, \"have I seen X before?\".",
    "core": "trade memory for time. Store seen values, counts or canonical keys in a hash map or set so repeated scans become O(1) lookups.",
    "template": "seen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen: return [seen[need], i]\n    seen[x] = i",
    "complexity": "O(n) time, O(n) space.",
    "visualization": "array on top, hash table below; animate each element hashing into a bucket, highlight collision and lookup hits.",
    "problems": [
      {
        "no": "1",
        "name": "Two Sum",
        "diff": "Easy",
        "how": "Store value→index; for each x look up target−x. One pass replaces O(n²) pair search.",
        "premium": false,
        "slug": "two-sum"
      },
      {
        "no": "217",
        "name": "Contains Duplicate",
        "diff": "Easy",
        "how": "Set membership; return on first repeat.",
        "premium": false,
        "slug": "contains-duplicate"
      },
      {
        "no": "49",
        "name": "Group Anagrams",
        "diff": "Med",
        "how": "Canonical key (sorted string or 26-count tuple) puts anagrams in the same bucket.",
        "premium": false,
        "slug": "group-anagrams"
      },
      {
        "no": "128",
        "name": "Longest Consecutive Sequence",
        "diff": "Med",
        "how": "Put all in a set; only start counting at numbers with no x−1 in the set, so each run is walked once.",
        "premium": false,
        "slug": "longest-consecutive-sequence"
      },
      {
        "no": "238",
        "name": "Product of Array Except Self",
        "diff": "Med",
        "how": "Prefix-product pass then suffix-product pass; no division.",
        "premium": false,
        "slug": "product-of-array-except-self"
      },
      {
        "no": "36",
        "name": "Valid Sudoku",
        "diff": "Med",
        "how": "One set per row, column and box; key the box by (r//3, c//3).",
        "premium": false,
        "slug": "valid-sudoku"
      }
    ]
  },
  {
    "n": 2,
    "slug": "prefix-sums",
    "title": "Prefix Sums & Difference Arrays",
    "part": "Part I",
    "when": "many range-sum queries, \"subarray sum equals K\", range updates applied offline.",
    "core": "prefix[j] − prefix[i] is the sum of i..j−1. Pair it with a hash map of earlier prefix values to count subarrays. A difference array turns a range-add into two point updates.",
    "template": "count, pre, freq = 0, 0, {0: 1}\nfor x in nums:\n    pre += x\n    count += freq.get(pre - k, 0)\n    freq[pre] = freq.get(pre, 0) + 1",
    "complexity": "O(n) build, O(1) query.",
    "visualization": "bars with a running-total line; select two indices and show the subtraction of prefix values.",
    "problems": [
      {
        "no": "303",
        "name": "Range Sum Query – Immutable",
        "diff": "Easy",
        "how": "Precompute prefix; each query is one subtraction.",
        "premium": false,
        "slug": "range-sum-query-immutable"
      },
      {
        "no": "560",
        "name": "Subarray Sum Equals K",
        "diff": "Med",
        "how": "Count earlier prefixes equal to pre−k with a hash map; works with negatives, unlike sliding window.",
        "premium": false,
        "slug": "subarray-sum-equals-k"
      },
      {
        "no": "525",
        "name": "Contiguous Array",
        "diff": "Med",
        "how": "Map 0 to −1; longest subarray between equal prefix sums (first-index map).",
        "premium": false,
        "slug": "contiguous-array"
      },
      {
        "no": "974",
        "name": "Subarray Sums Divisible by K",
        "diff": "Med",
        "how": "Hash on prefix % k; equal remainders mean a divisible subarray.",
        "premium": false,
        "slug": "subarray-sums-divisible-by-k"
      },
      {
        "no": "1094",
        "name": "Car Pooling",
        "diff": "Med",
        "how": "Difference array: +passengers at pickup, −at dropoff; running sum must stay ≤ capacity.",
        "premium": false,
        "slug": "car-pooling"
      },
      {
        "no": "304",
        "name": "Range Sum Query 2D – Immutable",
        "diff": "Med",
        "how": "2D prefix with inclusion–exclusion.",
        "premium": false,
        "slug": "range-sum-query-2d-immutable"
      }
    ]
  },
  {
    "n": 3,
    "slug": "two-pointers",
    "title": "Two Pointers",
    "part": "Part I",
    "when": "sorted array or string, pair/triplet sums, in-place partition, palindrome checks.",
    "core": "two indices move toward each other (or the same way) under an invariant that lets you discard candidates safely.",
    "template": "l, r = 0, len(a) - 1\nwhile l ",
    "complexity": "O(n) after sorting.",
    "visualization": "two colored pointers walking an array, with the discarded region greyed out.",
    "problems": [
      {
        "no": "125",
        "name": "Valid Palindrome",
        "diff": "Easy",
        "how": "Pointers from both ends skipping non-alphanumerics.",
        "premium": false,
        "slug": "valid-palindrome"
      },
      {
        "no": "167",
        "name": "Two Sum II - Input Array Is Sorted",
        "diff": "Med",
        "how": "Sorted: sum too small moves l, too large moves r.",
        "premium": false,
        "slug": "two-sum-ii-input-array-is-sorted"
      },
      {
        "no": "15",
        "name": "3Sum",
        "diff": "Med",
        "how": "Sort, fix i, two-pointer the rest, skip duplicates at all three positions.",
        "premium": false,
        "slug": "3sum"
      },
      {
        "no": "11",
        "name": "Container With Most Water",
        "diff": "Med",
        "how": "Move the shorter wall inward: the only move that can improve area.",
        "premium": false,
        "slug": "container-with-most-water"
      },
      {
        "no": "42",
        "name": "Trapping Rain Water",
        "diff": "Hard",
        "how": "Track leftMax and rightMax; the lower side is bounded by its own max, so process it.",
        "premium": false,
        "slug": "trapping-rain-water"
      },
      {
        "no": "283",
        "name": "Move Zeroes",
        "diff": "Easy",
        "how": "Same-direction pointers: the write pointer collects non-zeros.",
        "premium": false,
        "slug": "move-zeroes"
      },
      {
        "no": "75",
        "name": "Sort Colors",
        "diff": "Med",
        "how": "Dutch national flag: low, mid, high pointers partition into 3 regions.",
        "premium": false,
        "slug": "sort-colors"
      }
    ]
  },
  {
    "n": 4,
    "slug": "sliding-window",
    "title": "Sliding Window",
    "part": "Part I",
    "when": "contiguous subarray or substring with a constraint (longest, shortest, count); fixed-size window statistics.",
    "core": "keep a window [l, r] and its state; expand r, shrink l while invalid. Each element enters and leaves once.",
    "template": "l = 0\nfor r, ch in enumerate(s):\n    add(ch)\n    while invalid():\n        remove(s[l]); l += 1\n    best = max(best, r - l + 1)",
    "complexity": "O(n) time, O(alphabet) space.",
    "visualization": "a highlighted bracket sliding over a string with a live counter table.",
    "problems": [
      {
        "no": "3",
        "name": "Longest Substring Without Repeating Characters",
        "diff": "Med",
        "how": "Shrink from the left when a char count exceeds 1, or jump l past the last index.",
        "premium": false,
        "slug": "longest-substring-without-repeating-characters"
      },
      {
        "no": "424",
        "name": "Longest Repeating Character Replacement",
        "diff": "Med",
        "how": "Window is valid if len − maxFreq ≤ k; maxFreq never needs to decrease.",
        "premium": false,
        "slug": "longest-repeating-character-replacement"
      },
      {
        "no": "567",
        "name": "Permutation in String",
        "diff": "Med",
        "how": "Fixed-size window; compare 26-count arrays.",
        "premium": false,
        "slug": "permutation-in-string"
      },
      {
        "no": "76",
        "name": "Minimum Window Substring",
        "diff": "Hard",
        "how": "Expand until all required chars are covered, then shrink to minimize; track have/need.",
        "premium": false,
        "slug": "minimum-window-substring"
      },
      {
        "no": "209",
        "name": "Minimum Size Subarray Sum",
        "diff": "Med",
        "how": "Positive numbers: shrink while sum ≥ target.",
        "premium": false,
        "slug": "minimum-size-subarray-sum"
      },
      {
        "no": "239",
        "name": "Sliding Window Maximum",
        "diff": "Hard",
        "how": "Fixed window plus a monotonic deque of indices for O(1) max.",
        "premium": false,
        "slug": "sliding-window-maximum"
      },
      {
        "no": "1004",
        "name": "Max Consecutive Ones III",
        "diff": "Med",
        "how": "Window with at most k zeros.",
        "premium": false,
        "slug": "max-consecutive-ones-iii"
      }
    ]
  },
  {
    "n": 5,
    "slug": "fast-slow-pointers",
    "title": "Fast & Slow Pointers, Cycle Detection, Cyclic Sort",
    "part": "Part I",
    "when": "cycle in a linked list or functional graph, find the middle, \"duplicate in 1..n array\".",
    "core": "Floyd — tortoise moves 1, hare moves 2; they meet iff there is a cycle; resetting one pointer to the head finds the cycle start.",
    "template": "slow = fast = head\nwhile fast and fast.next:\n    slow, fast = slow.next, fast.next.next\n    if slow is fast: break",
    "complexity": "O(n) time, O(1) space.",
    "visualization": "race track animation; show the meeting point and the reset-to-head second phase.",
    "problems": [
      {
        "no": "141",
        "name": "Linked List Cycle",
        "diff": "Easy",
        "how": "Hare catches tortoise iff a cycle exists.",
        "premium": false,
        "slug": "linked-list-cycle"
      },
      {
        "no": "142",
        "name": "Linked List Cycle II",
        "diff": "Med",
        "how": "After meeting, start another pointer at the head; they meet at the cycle entry.",
        "premium": false,
        "slug": "linked-list-cycle-ii"
      },
      {
        "no": "876",
        "name": "Middle of the Linked List",
        "diff": "Easy",
        "how": "When the hare hits the end, the tortoise is at the middle.",
        "premium": false,
        "slug": "middle-of-the-linked-list"
      },
      {
        "no": "202",
        "name": "Happy Number",
        "diff": "Easy",
        "how": "Digit-square-sum sequence is a functional graph; detect the cycle with Floyd.",
        "premium": false,
        "slug": "happy-number"
      },
      {
        "no": "287",
        "name": "Find the Duplicate Number",
        "diff": "Med",
        "how": "Treat i → nums[i] as a linked list; the duplicate is the cycle entry.",
        "premium": false,
        "slug": "find-the-duplicate-number"
      },
      {
        "no": "41",
        "name": "First Missing Positive",
        "diff": "Hard",
        "how": "Cyclic sort: swap value v to index v−1; the first mismatch is the answer.",
        "premium": false,
        "slug": "first-missing-positive"
      },
      {
        "no": "442",
        "name": "Find All Duplicates in an Array",
        "diff": "Med",
        "how": "Mark visited by negating nums[abs(x)−1].",
        "premium": false,
        "slug": "find-all-duplicates-in-an-array"
      }
    ]
  },
  {
    "n": 6,
    "slug": "stack-monotonic",
    "title": "Stack & Monotonic Stack / Deque",
    "part": "Part I",
    "when": "matching and nesting, next greater or smaller element, histogram areas, expression evaluation, window max.",
    "core": "keep a stack whose values are monotonic; popping resolves each element's \"next greater\" the moment a bigger element arrives.",
    "template": "res, st = [0]*n, []          # st holds indices, decreasing values\nfor i, x in enumerate(a):\n    while st and a[st[-1]] ",
    "complexity": "O(n) amortized.",
    "visualization": "bars with a stack column at the side; popped bars flash and draw an arrow to the element that resolved them.",
    "problems": [
      {
        "no": "20",
        "name": "Valid Parentheses",
        "diff": "Easy",
        "how": "Push openers; a closer must match the top.",
        "premium": false,
        "slug": "valid-parentheses"
      },
      {
        "no": "155",
        "name": "Min Stack",
        "diff": "Med",
        "how": "Parallel stack of running minima.",
        "premium": false,
        "slug": "min-stack"
      },
      {
        "no": "150",
        "name": "Evaluate Reverse Polish Notation",
        "diff": "Med",
        "how": "Operands on the stack; an operator pops two.",
        "premium": false,
        "slug": "evaluate-reverse-polish-notation"
      },
      {
        "no": "739",
        "name": "Daily Temperatures",
        "diff": "Med",
        "how": "Decreasing stack of indices; the pop gives the wait time.",
        "premium": false,
        "slug": "daily-temperatures"
      },
      {
        "no": "496",
        "name": "Next Greater Element I",
        "diff": "Easy",
        "how": "Monotonic stack over nums2 into a value-to-next-greater map; look up each nums1 element.",
        "premium": false,
        "slug": "next-greater-element-i"
      },
      {
        "no": "503",
        "name": "Next Greater Element II",
        "diff": "Med",
        "how": "Monotonic stack; loop the array twice (index mod n) for circularity.",
        "premium": false,
        "slug": "next-greater-element-ii"
      },
      {
        "no": "84",
        "name": "Largest Rectangle in Histogram",
        "diff": "Hard",
        "how": "Increasing stack; on pop, width is the distance between the new top and the current index.",
        "premium": false,
        "slug": "largest-rectangle-in-histogram"
      },
      {
        "no": "85",
        "name": "Maximal Rectangle",
        "diff": "Hard",
        "how": "Per row build histogram heights, then reuse #84.",
        "premium": false,
        "slug": "maximal-rectangle"
      },
      {
        "no": "239",
        "name": "Sliding Window Maximum",
        "diff": "Hard",
        "how": "Monotonic deque: front is the current max; drop out-of-window indices.",
        "premium": false,
        "slug": "sliding-window-maximum"
      },
      {
        "no": "227",
        "name": "Basic Calculator II",
        "diff": "Med",
        "how": "Stack of terms; resolve * and / immediately, sum at the end.",
        "premium": false,
        "slug": "basic-calculator-ii"
      },
      {
        "no": "394",
        "name": "Decode String",
        "diff": "Med",
        "how": "Stack of (count, partial string) at each opening bracket.",
        "premium": false,
        "slug": "decode-string"
      }
    ]
  },
  {
    "n": 7,
    "slug": "binary-search",
    "title": "Binary Search (including search on the answer)",
    "part": "Part I",
    "when": "sorted or rotated sorted data, any monotonic predicate, \"minimize the maximum\" or \"maximize the minimum\".",
    "core": "halve the search space each step by testing a monotonic condition. For optimization problems, binary search the answer value and check feasibility with a greedy pass or simulation.",
    "template": "lo, hi = 0, n            # answer in [lo, hi]\nwhile lo ",
    "complexity": "O(log N) × cost of ok.",
    "visualization": "lo, mid, hi markers over a number line; shade the discarded half; for answer-search show the predicate as a green/red strip.",
    "problems": [
      {
        "no": "704",
        "name": "Binary Search",
        "diff": "Easy",
        "how": "Baseline implementation.",
        "premium": false,
        "slug": "binary-search"
      },
      {
        "no": "74",
        "name": "Search a 2D Matrix",
        "diff": "Med",
        "how": "Treat the matrix as a flattened sorted array; mid → (mid//n, mid%n).",
        "premium": false,
        "slug": "search-a-2d-matrix"
      },
      {
        "no": "33",
        "name": "Search in Rotated Sorted Array",
        "diff": "Med",
        "how": "One half is always sorted; decide which half holds the target.",
        "premium": false,
        "slug": "search-in-rotated-sorted-array"
      },
      {
        "no": "153",
        "name": "Find Minimum in Rotated Sorted Array",
        "diff": "Med",
        "how": "Compare mid to right to find the pivot.",
        "premium": false,
        "slug": "find-minimum-in-rotated-sorted-array"
      },
      {
        "no": "34",
        "name": "Find First and Last Position of Element in Sorted Array",
        "diff": "Med",
        "how": "Two binary searches: lower bound and upper bound.",
        "premium": false,
        "slug": "find-first-and-last-position-of-element-in-sorted-array"
      },
      {
        "no": "875",
        "name": "Koko Eating Bananas",
        "diff": "Med",
        "how": "Search speed k; feasible if sum(ceil(p/k)) ≤ h.",
        "premium": false,
        "slug": "koko-eating-bananas"
      },
      {
        "no": "1011",
        "name": "Capacity To Ship Packages Within D Days",
        "diff": "Med",
        "how": "Search capacity; greedy day count check.",
        "premium": false,
        "slug": "capacity-to-ship-packages-within-d-days"
      },
      {
        "no": "410",
        "name": "Split Array Largest Sum",
        "diff": "Hard",
        "how": "Search the max sum; greedy count of subarrays ≤ m.",
        "premium": false,
        "slug": "split-array-largest-sum"
      },
      {
        "no": "4",
        "name": "Median of Two Sorted Arrays",
        "diff": "Hard",
        "how": "Binary search the partition point on the shorter array so the halves balance.",
        "premium": false,
        "slug": "median-of-two-sorted-arrays"
      },
      {
        "no": "162",
        "name": "Find Peak Element",
        "diff": "Med",
        "how": "Move toward the larger neighbor; a peak must exist on that side.",
        "premium": false,
        "slug": "find-peak-element"
      }
    ]
  },
  {
    "n": 8,
    "slug": "sorting",
    "title": "Sorting, Divide & Conquer, Quickselect, Counting",
    "part": "Part I",
    "when": "ordering needed, k-th element, counting inversions, merging sorted structures.",
    "core": "divide, solve, combine. Quickselect partitions around a pivot and recurses on one side only (average O(n)). Bucket and counting sort exploit bounded ranges.",
    "template": "def select(a, k):             # k-th smallest, 0-indexed\n    pivot = random.choice(a)\n    lo = [x for x in a if x ",
    "complexity": "merge sort O(n log n); quickselect O(n) average; counting O(n+k).",
    "visualization": "recursion tree for merge sort; partition animation for quicksort.",
    "problems": [
      {
        "no": "912",
        "name": "Sort an Array",
        "diff": "Med",
        "how": "Implement merge sort, heap sort or quicksort.",
        "premium": false,
        "slug": "sort-an-array"
      },
      {
        "no": "215",
        "name": "Kth Largest Element in an Array",
        "diff": "Med",
        "how": "Quickselect, average O(n) (or a heap).",
        "premium": false,
        "slug": "kth-largest-element-in-an-array"
      },
      {
        "no": "148",
        "name": "Sort List",
        "diff": "Med",
        "how": "Merge sort on a linked list: split with slow/fast, merge.",
        "premium": false,
        "slug": "sort-list"
      },
      {
        "no": "169",
        "name": "Majority Element",
        "diff": "Easy",
        "how": "Boyer–Moore voting: pairs of different elements cancel.",
        "premium": false,
        "slug": "majority-element"
      },
      {
        "no": "164",
        "name": "Maximum Gap",
        "diff": "Med",
        "how": "Bucket sort (pigeonhole): the max gap lies between buckets, not within.",
        "premium": false,
        "slug": "maximum-gap"
      },
      {
        "no": "451",
        "name": "Sort Characters By Frequency",
        "diff": "Med",
        "how": "Bucket by frequency.",
        "premium": false,
        "slug": "sort-characters-by-frequency"
      },
      {
        "no": "315",
        "name": "Count of Smaller Numbers After Self",
        "diff": "Hard",
        "how": "Merge sort counting right-side elements jumped during merge (or a BIT, §30).",
        "premium": false,
        "slug": "count-of-smaller-numbers-after-self"
      },
      {
        "no": "493",
        "name": "Reverse Pairs",
        "diff": "Hard",
        "how": "Merge sort with a two-pointer count before merging.",
        "premium": false,
        "slug": "reverse-pairs"
      }
    ]
  },
  {
    "n": 9,
    "slug": "linked-lists",
    "title": "Linked Lists",
    "part": "Part II",
    "when": "pointer rewiring, in-place reorder, merging, designs needing O(1) removal.",
    "core": "use a dummy head to unify edge cases; keep prev/cur/next while rewiring; combine with fast/slow for the midpoint.",
    "template": "prev, cur = None, head\nwhile cur:\n    cur.next, prev, cur = prev, cur, cur.next\nreturn prev",
    "complexity": "O(n) time, O(1) space.",
    "visualization": "nodes as boxes with arrows; animate pointer reassignment step by step with named pointers.",
    "problems": [
      {
        "no": "206",
        "name": "Reverse Linked List",
        "diff": "Easy",
        "how": "Three-pointer rewiring.",
        "premium": false,
        "slug": "reverse-linked-list"
      },
      {
        "no": "21",
        "name": "Merge Two Sorted Lists",
        "diff": "Easy",
        "how": "Dummy head; attach the smaller node each step.",
        "premium": false,
        "slug": "merge-two-sorted-lists"
      },
      {
        "no": "19",
        "name": "Remove Nth Node From End of List",
        "diff": "Med",
        "how": "Two pointers n apart; the dummy handles removing the head.",
        "premium": false,
        "slug": "remove-nth-node-from-end-of-list"
      },
      {
        "no": "143",
        "name": "Reorder List",
        "diff": "Med",
        "how": "Find the middle, reverse the second half, interleave.",
        "premium": false,
        "slug": "reorder-list"
      },
      {
        "no": "234",
        "name": "Palindrome Linked List",
        "diff": "Easy",
        "how": "Middle, reverse half, compare.",
        "premium": false,
        "slug": "palindrome-linked-list"
      },
      {
        "no": "138",
        "name": "Copy List with Random Pointer",
        "diff": "Med",
        "how": "Hash map old→new, or interleave copies for O(1) space.",
        "premium": false,
        "slug": "copy-list-with-random-pointer"
      },
      {
        "no": "2",
        "name": "Add Two Numbers",
        "diff": "Med",
        "how": "Digit by digit with carry.",
        "premium": false,
        "slug": "add-two-numbers"
      },
      {
        "no": "25",
        "name": "Reverse Nodes in k-Group",
        "diff": "Hard",
        "how": "Reverse segments of k, reconnect borders.",
        "premium": false,
        "slug": "reverse-nodes-in-k-group"
      },
      {
        "no": "23",
        "name": "Merge k Sorted Lists",
        "diff": "Hard",
        "how": "Min-heap of heads, or divide-and-conquer pairwise merge.",
        "premium": false,
        "slug": "merge-k-sorted-lists"
      },
      {
        "no": "146",
        "name": "LRU Cache",
        "diff": "Med",
        "how": "Hash map plus doubly linked list: O(1) lookup and O(1) move-to-front or evict.",
        "premium": false,
        "slug": "lru-cache"
      }
    ]
  },
  {
    "n": 10,
    "slug": "trees",
    "title": "Trees: DFS, BFS, Traversals",
    "part": "Part II",
    "when": "hierarchical data, path, depth and diameter questions, level-based questions.",
    "core": "recursion returns information upward (post-order) or passes constraints downward (pre-order). BFS with a queue gives level order.",
    "template": "def dfs(node):\n    if not node: return base\n    l, r = dfs(node.left), dfs(node.right)\n    best[0] = max(best[0], combine_through_node(l, r, node))  # global answer\n    return extend_path(l, r, node)                           # what the parent needs",
    "complexity": "O(n) time, O(h) space.",
    "visualization": "tree with a call-stack panel; highlight pre/in/post-order visit order and show returned values bubbling up.",
    "problems": [
      {
        "no": "104",
        "name": "Maximum Depth of Binary Tree",
        "diff": "Easy",
        "how": "1 + max(left, right).",
        "premium": false,
        "slug": "maximum-depth-of-binary-tree"
      },
      {
        "no": "226",
        "name": "Invert Binary Tree",
        "diff": "Easy",
        "how": "Swap children recursively.",
        "premium": false,
        "slug": "invert-binary-tree"
      },
      {
        "no": "100",
        "name": "Same Tree",
        "diff": "Easy",
        "how": "Simultaneous recursion on both trees; compare values then subtrees.",
        "premium": false,
        "slug": "same-tree"
      },
      {
        "no": "572",
        "name": "Subtree of Another Tree",
        "diff": "Easy",
        "how": "Call the same-tree check at every node of the main tree.",
        "premium": false,
        "slug": "subtree-of-another-tree"
      },
      {
        "no": "102",
        "name": "Binary Tree Level Order Traversal",
        "diff": "Med",
        "how": "BFS; snapshot len(queue) per level.",
        "premium": false,
        "slug": "binary-tree-level-order-traversal"
      },
      {
        "no": "199",
        "name": "Binary Tree Right Side View",
        "diff": "Med",
        "how": "BFS last node per level, or DFS right-first with depth.",
        "premium": false,
        "slug": "binary-tree-right-side-view"
      },
      {
        "no": "543",
        "name": "Diameter of Binary Tree",
        "diff": "Easy",
        "how": "Post-order: update the global with l + r, return 1 + max(l, r).",
        "premium": false,
        "slug": "diameter-of-binary-tree"
      },
      {
        "no": "110",
        "name": "Balanced Binary Tree",
        "diff": "Easy",
        "how": "Return height, or sentinel −1 when unbalanced.",
        "premium": false,
        "slug": "balanced-binary-tree"
      },
      {
        "no": "236",
        "name": "Lowest Common Ancestor of a Binary Tree",
        "diff": "Med",
        "how": "If p and q are found in different subtrees, the current node is the LCA.",
        "premium": false,
        "slug": "lowest-common-ancestor-of-a-binary-tree"
      },
      {
        "no": "124",
        "name": "Binary Tree Maximum Path Sum",
        "diff": "Hard",
        "how": "Same global-vs-returned split; clamp negative child gains to 0.",
        "premium": false,
        "slug": "binary-tree-maximum-path-sum"
      },
      {
        "no": "297",
        "name": "Serialize and Deserialize Binary Tree",
        "diff": "Hard",
        "how": "Pre-order with null markers; rebuild with an iterator.",
        "premium": false,
        "slug": "serialize-and-deserialize-binary-tree"
      },
      {
        "no": "105",
        "name": "Construct Binary Tree from Preorder and Inorder Traversal",
        "diff": "Med",
        "how": "Preorder gives the root; the inorder index splits subtree sizes.",
        "premium": false,
        "slug": "construct-binary-tree-from-preorder-and-inorder-traversal"
      },
      {
        "no": "437",
        "name": "Path Sum III",
        "diff": "Med",
        "how": "Prefix sum plus hash map along the root-to-node path (backtrack the map).",
        "premium": false,
        "slug": "path-sum-iii"
      }
    ]
  },
  {
    "n": 11,
    "slug": "binary-search-trees",
    "title": "Binary Search Trees",
    "part": "Part II",
    "when": "ordered data with insert, delete and lookup; inorder traversal is sorted.",
    "core": "left < node < right gives O(h) search. Validity is about ranges, not just the parent comparison.",
    "template": "def valid(n, lo=-inf, hi=inf):\n    return not n or (lo ",
    "complexity": "O(h) per op; O(n) traversal.",
    "visualization": "BST insert path highlighting; show inorder as a sorted ribbon.",
    "problems": [
      {
        "no": "98",
        "name": "Validate Binary Search Tree",
        "diff": "Med",
        "how": "Pass (lo, hi) bounds down, or check inorder is strictly increasing.",
        "premium": false,
        "slug": "validate-binary-search-tree"
      },
      {
        "no": "230",
        "name": "Kth Smallest Element in a BST",
        "diff": "Med",
        "how": "Iterative inorder, stop at k.",
        "premium": false,
        "slug": "kth-smallest-element-in-a-bst"
      },
      {
        "no": "235",
        "name": "Lowest Common Ancestor of a Binary Search Tree",
        "diff": "Med",
        "how": "Both < node go left, both > go right, else the split point is the LCA.",
        "premium": false,
        "slug": "lowest-common-ancestor-of-a-binary-search-tree"
      },
      {
        "no": "450",
        "name": "Delete Node in a BST",
        "diff": "Med",
        "how": "Leaf, one child, or two children (replace with the inorder successor).",
        "premium": false,
        "slug": "delete-node-in-a-bst"
      },
      {
        "no": "108",
        "name": "Convert Sorted Array to Binary Search Tree",
        "diff": "Easy",
        "how": "Middle element as root, recursively.",
        "premium": false,
        "slug": "convert-sorted-array-to-binary-search-tree"
      },
      {
        "no": "701",
        "name": "Insert into a Binary Search Tree",
        "diff": "Med",
        "how": "Follow comparisons to a null spot.",
        "premium": false,
        "slug": "insert-into-a-binary-search-tree"
      }
    ]
  },
  {
    "n": 12,
    "slug": "heap",
    "title": "Heap / Priority Queue",
    "part": "Part II",
    "when": "top-K, k-th element, streaming median, merging sorted streams, scheduling by earliest or lowest cost.",
    "core": "a heap gives O(log n) push and pop of the min (or max). For top-K largest, keep a min-heap of size K.",
    "template": "h = []\nfor x in nums:\n    heapq.heappush(h, x)\n    if len(h) > k: heapq.heappop(h)   # h[0] is the k-th largest",
    "complexity": "O(n log k).",
    "visualization": "heap as a tree and as an array side by side; sift-up and sift-down animation.",
    "problems": [
      {
        "no": "703",
        "name": "Kth Largest Element in a Stream",
        "diff": "Easy",
        "how": "Fixed-size min-heap.",
        "premium": false,
        "slug": "kth-largest-element-in-a-stream"
      },
      {
        "no": "1046",
        "name": "Last Stone Weight",
        "diff": "Easy",
        "how": "Max-heap (negated values).",
        "premium": false,
        "slug": "last-stone-weight"
      },
      {
        "no": "215",
        "name": "Kth Largest Element in an Array",
        "diff": "Med",
        "how": "Size-k min-heap.",
        "premium": false,
        "slug": "kth-largest-element-in-an-array"
      },
      {
        "no": "347",
        "name": "Top K Frequent Elements",
        "diff": "Med",
        "how": "Count, then a heap of size k (or bucket sort).",
        "premium": false,
        "slug": "top-k-frequent-elements"
      },
      {
        "no": "973",
        "name": "K Closest Points to Origin",
        "diff": "Med",
        "how": "Max-heap of size k by distance.",
        "premium": false,
        "slug": "k-closest-points-to-origin"
      },
      {
        "no": "621",
        "name": "Task Scheduler",
        "diff": "Med",
        "how": "Max-heap of counts plus a cooldown queue (or a formula).",
        "premium": false,
        "slug": "task-scheduler"
      },
      {
        "no": "355",
        "name": "Design Twitter",
        "diff": "Med",
        "how": "Merge the k most recent tweets with a heap.",
        "premium": false,
        "slug": "design-twitter"
      },
      {
        "no": "253",
        "name": "Meeting Rooms II",
        "diff": "Med",
        "how": "Min-heap of end times; reuse a room if the earliest end ≤ the new start.",
        "premium": true,
        "slug": "meeting-rooms-ii"
      },
      {
        "no": "295",
        "name": "Find Median from Data Stream",
        "diff": "Hard",
        "how": "Two heaps (max-heap lower half, min-heap upper half), balanced by size.",
        "premium": false,
        "slug": "find-median-from-data-stream"
      },
      {
        "no": "23",
        "name": "Merge k Sorted Lists",
        "diff": "Hard",
        "how": "Heap of current heads.",
        "premium": false,
        "slug": "merge-k-sorted-lists"
      },
      {
        "no": "502",
        "name": "IPO",
        "diff": "Hard",
        "how": "Sort by capital; max-heap of profits among affordable projects.",
        "premium": false,
        "slug": "ipo"
      }
    ]
  },
  {
    "n": 13,
    "slug": "trie",
    "title": "Trie (Prefix Tree)",
    "part": "Part II",
    "when": "prefix search, dictionary of words, autocomplete, word search over many words.",
    "core": "each node is a character; paths are prefixes; flag nodes that end words. Shared prefixes share nodes.",
    "template": "class Trie:\n    def __init__(s): s.ch, s.end = {}, False\n    def insert(s, w):\n        n = s\n        for c in w: n = n.ch.setdefault(c, Trie())\n        n.end = True",
    "complexity": "O(L) per op; O(total chars) space.",
    "visualization": "growing tree as words are typed; highlight the path for a prefix query.",
    "problems": [
      {
        "no": "208",
        "name": "Implement Trie (Prefix Tree)",
        "diff": "Med",
        "how": "Direct implementation of insert, search and startsWith.",
        "premium": false,
        "slug": "implement-trie-prefix-tree"
      },
      {
        "no": "211",
        "name": "Design Add and Search Words Data Structure",
        "diff": "Med",
        "how": "DFS through the trie, branching on the wildcard.",
        "premium": false,
        "slug": "design-add-and-search-words-data-structure"
      },
      {
        "no": "212",
        "name": "Word Search II",
        "diff": "Hard",
        "how": "Trie of words; one DFS over the grid prunes by trie prefix; delete found leaves.",
        "premium": false,
        "slug": "word-search-ii"
      },
      {
        "no": "1268",
        "name": "Search Suggestions System",
        "diff": "Med",
        "how": "Trie (or sorted list plus binary search) returning the top 3 per prefix.",
        "premium": false,
        "slug": "search-suggestions-system"
      },
      {
        "no": "14",
        "name": "Longest Common Prefix",
        "diff": "Easy",
        "how": "Walk the trie while there is a single child and no word end.",
        "premium": false,
        "slug": "longest-common-prefix"
      },
      {
        "no": "421",
        "name": "Maximum XOR of Two Numbers in an Array",
        "diff": "Med",
        "how": "Binary trie: greedily choose the opposite bit at each level.",
        "premium": false,
        "slug": "maximum-xor-of-two-numbers-in-an-array"
      }
    ]
  },
  {
    "n": 14,
    "slug": "backtracking",
    "title": "Backtracking",
    "part": "Part III",
    "when": "enumerate all subsets, permutations, combinations or placements; constraint satisfaction.",
    "core": "build a candidate incrementally, recurse, then undo the choice. Prune as soon as constraints fail.",
    "template": "def bt(path, start):\n    if done(path): res.append(path[:]); return\n    for i in range(start, n):\n        if skip(i): continue          # dedupe / prune\n        path.append(a[i]); bt(path, i + 1); path.pop()",
    "complexity": "exponential (O(2ⁿ), O(n!)); pruning matters.",
    "visualization": "decision tree growing and collapsing; show chosen and unchosen state, pruned branches in grey.",
    "problems": [
      {
        "no": "78",
        "name": "Subsets",
        "diff": "Med",
        "how": "Include or exclude each element, or iterate start..n.",
        "premium": false,
        "slug": "subsets"
      },
      {
        "no": "90",
        "name": "Subsets II",
        "diff": "Med",
        "how": "Sort; skip a[i] == a[i−1] at the same depth to avoid duplicates.",
        "premium": false,
        "slug": "subsets-ii"
      },
      {
        "no": "46",
        "name": "Permutations",
        "diff": "Med",
        "how": "Track a used set, or swap in place.",
        "premium": false,
        "slug": "permutations"
      },
      {
        "no": "47",
        "name": "Permutations II",
        "diff": "Med",
        "how": "Sort and skip duplicates unless the previous equal element was used.",
        "premium": false,
        "slug": "permutations-ii"
      },
      {
        "no": "39",
        "name": "Combination Sum",
        "diff": "Med",
        "how": "Reuse allowed: recurse with the same index; prune when the remainder < 0.",
        "premium": false,
        "slug": "combination-sum"
      },
      {
        "no": "40",
        "name": "Combination Sum II",
        "diff": "Med",
        "how": "Single use plus skipping equal siblings.",
        "premium": false,
        "slug": "combination-sum-ii"
      },
      {
        "no": "17",
        "name": "Letter Combinations of a Phone Number",
        "diff": "Med",
        "how": "One level per digit.",
        "premium": false,
        "slug": "letter-combinations-of-a-phone-number"
      },
      {
        "no": "22",
        "name": "Generate Parentheses",
        "diff": "Med",
        "how": "Track open and close counts; add a closer only if close < open.",
        "premium": false,
        "slug": "generate-parentheses"
      },
      {
        "no": "79",
        "name": "Word Search",
        "diff": "Med",
        "how": "DFS on the grid with in-place visited marking, restored on return.",
        "premium": false,
        "slug": "word-search"
      },
      {
        "no": "131",
        "name": "Palindrome Partitioning",
        "diff": "Med",
        "how": "Choose a palindromic prefix, recurse on the rest.",
        "premium": false,
        "slug": "palindrome-partitioning"
      },
      {
        "no": "51",
        "name": "N-Queens",
        "diff": "Hard",
        "how": "Row-by-row placement with column and diagonal sets for O(1) conflict checks.",
        "premium": false,
        "slug": "n-queens"
      },
      {
        "no": "37",
        "name": "Sudoku Solver",
        "diff": "Hard",
        "how": "Try digits in an empty cell with row, column and box sets; backtrack on a dead end.",
        "premium": false,
        "slug": "sudoku-solver"
      }
    ]
  },
  {
    "n": 15,
    "slug": "graph-traversal",
    "title": "Graph Traversal: BFS, DFS, Grids",
    "part": "Part III",
    "when": "connected components, flood fill, reachability, shortest path in an unweighted graph, grid problems.",
    "core": "DFS goes deep (stack or recursion); BFS goes by layers (queue), so first arrival is the shortest unweighted distance. Mark visited on push. Multi-source BFS starts from all sources at once.",
    "template": "q = deque([start]); dist = {start: 0}\nwhile q:\n    u = q.popleft()\n    for v in adj[u]:\n        if v not in dist:\n            dist[v] = dist[u] + 1; q.append(v)",
    "complexity": "O(V+E).",
    "visualization": "grid or graph with frontier coloring; BFS rings expanding versus DFS snaking.",
    "problems": [
      {
        "no": "200",
        "name": "Number of Islands",
        "diff": "Med",
        "how": "DFS or BFS flood fill; count the launches.",
        "premium": false,
        "slug": "number-of-islands"
      },
      {
        "no": "695",
        "name": "Max Area of Island",
        "diff": "Med",
        "how": "Flood fill returning component size.",
        "premium": false,
        "slug": "max-area-of-island"
      },
      {
        "no": "133",
        "name": "Clone Graph",
        "diff": "Med",
        "how": "DFS or BFS plus a map old→new to handle cycles.",
        "premium": false,
        "slug": "clone-graph"
      },
      {
        "no": "417",
        "name": "Pacific Atlantic Water Flow",
        "diff": "Med",
        "how": "Reverse thinking: BFS from each ocean inward to higher cells; intersect.",
        "premium": false,
        "slug": "pacific-atlantic-water-flow"
      },
      {
        "no": "994",
        "name": "Rotting Oranges",
        "diff": "Med",
        "how": "Multi-source BFS; levels are minutes.",
        "premium": false,
        "slug": "rotting-oranges"
      },
      {
        "no": "286",
        "name": "Walls and Gates",
        "diff": "Med",
        "how": "Multi-source BFS from all gates.",
        "premium": true,
        "slug": "walls-and-gates"
      },
      {
        "no": "130",
        "name": "Surrounded Regions",
        "diff": "Med",
        "how": "Flood from border O cells; everything else flips.",
        "premium": false,
        "slug": "surrounded-regions"
      },
      {
        "no": "785",
        "name": "Is Graph Bipartite?",
        "diff": "Med",
        "how": "BFS or DFS 2-coloring; a conflict means an odd cycle.",
        "premium": false,
        "slug": "is-graph-bipartite"
      },
      {
        "no": "127",
        "name": "Word Ladder",
        "diff": "Hard",
        "how": "BFS over words, neighbors via wildcard buckets (h*t).",
        "premium": false,
        "slug": "word-ladder"
      },
      {
        "no": "1091",
        "name": "Shortest Path in Binary Matrix",
        "diff": "Med",
        "how": "8-direction BFS.",
        "premium": false,
        "slug": "shortest-path-in-binary-matrix"
      },
      {
        "no": "261",
        "name": "Graph Valid Tree",
        "diff": "Med",
        "how": "Connected with exactly n−1 edges (or no cycle via DFS or DSU).",
        "premium": true,
        "slug": "graph-valid-tree"
      }
    ]
  },
  {
    "n": 16,
    "slug": "topological-sort",
    "title": "Topological Sort (DAGs)",
    "part": "Part III",
    "when": "dependency ordering, prerequisites, build order, cycle detection in directed graphs.",
    "core": "Kahn's algorithm — repeatedly remove nodes with indegree 0; if you can't remove all, there is a cycle. Or DFS with 3-color states.",
    "template": "q = deque(i for i in range(n) if indeg[i] == 0); order = []\nwhile q:\n    u = q.popleft(); order.append(u)\n    for v in adj[u]:\n        indeg[v] -= 1\n        if indeg[v] == 0: q.append(v)\nreturn order if len(order) == n else []",
    "complexity": "O(V+E).",
    "visualization": "DAG with indegree badges counting down; nodes peel off layer by layer.",
    "problems": [
      {
        "no": "207",
        "name": "Course Schedule",
        "diff": "Med",
        "how": "Cycle detection: can all nodes be popped?",
        "premium": false,
        "slug": "course-schedule"
      },
      {
        "no": "210",
        "name": "Course Schedule II",
        "diff": "Med",
        "how": "Output the Kahn order.",
        "premium": false,
        "slug": "course-schedule-ii"
      },
      {
        "no": "269",
        "name": "Alien Dictionary",
        "diff": "Hard",
        "how": "Edges from the first differing char of adjacent words, then topo-sort letters; handle the invalid-prefix case.",
        "premium": true,
        "slug": "alien-dictionary"
      },
      {
        "no": "310",
        "name": "Minimum Height Trees",
        "diff": "Med",
        "how": "Peel leaves layer by layer until 1 or 2 nodes remain.",
        "premium": false,
        "slug": "minimum-height-trees"
      },
      {
        "no": "1136",
        "name": "Parallel Courses",
        "diff": "Med",
        "how": "Longest path layers equal the number of Kahn rounds.",
        "premium": true,
        "slug": "parallel-courses"
      },
      {
        "no": "802",
        "name": "Find Eventual Safe States",
        "diff": "Med",
        "how": "Reverse graph plus Kahn, or DFS coloring.",
        "premium": false,
        "slug": "find-eventual-safe-states"
      }
    ]
  },
  {
    "n": 17,
    "slug": "union-find",
    "title": "Union-Find (Disjoint Set Union)",
    "part": "Part III",
    "when": "dynamic connectivity, grouping, cycle detection in undirected graphs, Kruskal's MST.",
    "core": "a forest of parent pointers; find with path compression and union by rank or size give near-O(1) amortized operations.",
    "template": "def find(x):\n    while p[x] != x:\n        p[x] = p[p[x]]; x = p[x]\n    return x\ndef union(a, b):\n    ra, rb = find(a), find(b)\n    if ra == rb: return False\n    p[ra] = rb; return True",
    "complexity": "about O(α(n)) per op.",
    "visualization": "sets as trees; animate union merging and path compression flattening.",
    "problems": [
      {
        "no": "547",
        "name": "Number of Provinces",
        "diff": "Med",
        "how": "Union friends; count roots.",
        "premium": false,
        "slug": "number-of-provinces"
      },
      {
        "no": "684",
        "name": "Redundant Connection",
        "diff": "Med",
        "how": "The first edge whose endpoints already share a root closes the cycle.",
        "premium": false,
        "slug": "redundant-connection"
      },
      {
        "no": "323",
        "name": "Number of Connected Components in an Undirected Graph",
        "diff": "Med",
        "how": "Components = n − successful unions.",
        "premium": true,
        "slug": "number-of-connected-components-in-an-undirected-graph"
      },
      {
        "no": "721",
        "name": "Accounts Merge",
        "diff": "Med",
        "how": "Union accounts sharing an email; group emails by root.",
        "premium": false,
        "slug": "accounts-merge"
      },
      {
        "no": "990",
        "name": "Satisfiability of Equality Equations",
        "diff": "Med",
        "how": "Union all ==, then verify each != has different roots.",
        "premium": false,
        "slug": "satisfiability-of-equality-equations"
      },
      {
        "no": "128",
        "name": "Longest Consecutive Sequence",
        "diff": "Med",
        "how": "Alternative: union x with x+1 and track component size.",
        "premium": false,
        "slug": "longest-consecutive-sequence"
      },
      {
        "no": "305",
        "name": "Number of Islands II",
        "diff": "Hard",
        "how": "Online union as land cells are added.",
        "premium": true,
        "slug": "number-of-islands-ii"
      },
      {
        "no": "1584",
        "name": "Min Cost to Connect All Points",
        "diff": "Med",
        "how": "Kruskal using DSU (see §19).",
        "premium": false,
        "slug": "min-cost-to-connect-all-points"
      }
    ]
  },
  {
    "n": 18,
    "slug": "shortest-paths",
    "title": "Shortest Paths (Dijkstra, Bellman-Ford, Floyd–Warshall, 0-1 BFS)",
    "part": "Part III",
    "when": "weighted graphs; minimum cost, time or effort; at most K edges; all-pairs on small graphs.",
    "core": "Dijkstra greedily finalizes the closest unvisited node with a min-heap (non-negative weights). Bellman-Ford relaxes all edges V−1 times (handles negatives and \"at most K stops\" by limiting rounds). Floyd–Warshall is DP over intermediate nodes, O(V³). 0-1 BFS uses a deque for weights 0 and 1.",
    "template": "dist = [inf]*n; dist[s] = 0; h = [(0, s)]\nwhile h:\n    d, u = heappop(h)\n    if d > dist[u]: continue\n    for v, w in adj[u]:\n        if d + w ",
    "complexity": "Dijkstra O((V+E) log V); Bellman-Ford O(VE); Floyd O(V³).",
    "visualization": "weighted graph with a priority-queue panel and distance labels updating on relaxation.",
    "problems": [
      {
        "no": "743",
        "name": "Network Delay Time",
        "diff": "Med",
        "how": "Dijkstra from the source; answer is the max distance.",
        "premium": false,
        "slug": "network-delay-time"
      },
      {
        "no": "787",
        "name": "Cheapest Flights Within K Stops",
        "diff": "Med",
        "how": "Bellman-Ford limited to K+1 rounds (copy dist each round), or BFS with (node, stops) state.",
        "premium": false,
        "slug": "cheapest-flights-within-k-stops"
      },
      {
        "no": "1631",
        "name": "Path With Minimum Effort",
        "diff": "Med",
        "how": "Dijkstra where cost is the max edge difference on the path (minimax).",
        "premium": false,
        "slug": "path-with-minimum-effort"
      },
      {
        "no": "778",
        "name": "Swim in Rising Water",
        "diff": "Hard",
        "how": "Dijkstra minimizing max cell elevation (or binary search plus BFS or DSU).",
        "premium": false,
        "slug": "swim-in-rising-water"
      },
      {
        "no": "1334",
        "name": "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
        "diff": "Med",
        "how": "Floyd–Warshall all-pairs, count within the threshold.",
        "premium": false,
        "slug": "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance"
      },
      {
        "no": "1514",
        "name": "Path with Maximum Probability",
        "diff": "Med",
        "how": "Dijkstra on max-product (negative log, or max-heap).",
        "premium": false,
        "slug": "path-with-maximum-probability"
      },
      {
        "no": "505",
        "name": "The Maze II",
        "diff": "Med",
        "how": "Dijkstra where each edge is a roll until a wall.",
        "premium": true,
        "slug": "the-maze-ii"
      },
      {
        "no": "1368",
        "name": "Minimum Cost to Make at Least One Valid Path in a Grid",
        "diff": "Hard",
        "how": "0-1 BFS: following an arrow costs 0, changing one costs 1.",
        "premium": false,
        "slug": "minimum-cost-to-make-at-least-one-valid-path-in-a-grid"
      }
    ]
  },
  {
    "n": 19,
    "slug": "minimum-spanning-tree",
    "title": "Minimum Spanning Tree (Kruskal / Prim)",
    "part": "Part III",
    "when": "connect all nodes at minimum total edge cost.",
    "core": "Kruskal sorts edges and adds an edge if it joins different components (DSU). Prim grows the tree from a node using a min-heap of crossing edges.",
    "template": "edges.sort()\nfor w, a, b in edges:\n    if union(a, b): total += w; used += 1",
    "complexity": "O(E log E).",
    "visualization": "edges sorted at the side; accepted edges turn green, rejected (cycle) edges turn red.",
    "problems": [
      {
        "no": "1584",
        "name": "Min Cost to Connect All Points",
        "diff": "Med",
        "how": "Complete graph with Manhattan weights; Prim O(n²) or Kruskal.",
        "premium": false,
        "slug": "min-cost-to-connect-all-points"
      },
      {
        "no": "1135",
        "name": "Connecting Cities With Minimum Cost",
        "diff": "Med",
        "how": "Direct Kruskal; fail if components > 1.",
        "premium": true,
        "slug": "connecting-cities-with-minimum-cost"
      },
      {
        "no": "1489",
        "name": "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
        "diff": "Hard",
        "how": "Re-run Kruskal excluding or forcing each edge.",
        "premium": false,
        "slug": "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree"
      },
      {
        "no": "1168",
        "name": "Optimize Water Distribution in a Village",
        "diff": "Hard",
        "how": "Virtual node 0 with well costs as edges; MST.",
        "premium": true,
        "slug": "optimize-water-distribution-in-a-village"
      }
    ]
  },
  {
    "n": 20,
    "slug": "advanced-graphs",
    "title": "Advanced Graph Algorithms (SCC, Bridges, Euler Paths)",
    "part": "Part III",
    "when": "critical links and articulation points, strongly connected components, using every edge exactly once.",
    "core": "Tarjan low-link — low[u] is the earliest discovery time reachable; edge (u, v) is a bridge if low[v] > disc[u]. Hierholzer — DFS, append nodes post-order, reverse to get the Euler path.",
    "template": "def dfs(u, parent):\n    disc[u] = low[u] = next(timer)\n    for v in adj[u]:\n        if v == parent: continue\n        if v in disc: low[u] = min(low[u], disc[v])\n        else:\n            dfs(v, u); low[u] = min(low[u], low[v])\n            if low[v] > disc[u]: bridges.append((u, v))",
    "complexity": "O(V+E).",
    "visualization": "DFS tree with back-edges drawn; show disc and low numbers and highlight bridges in red.",
    "problems": [
      {
        "no": "1192",
        "name": "Critical Connections in a Network",
        "diff": "Hard",
        "how": "Tarjan bridge-finding.",
        "premium": false,
        "slug": "critical-connections-in-a-network"
      },
      {
        "no": "332",
        "name": "Reconstruct Itinerary",
        "diff": "Hard",
        "how": "Hierholzer on lexicographically sorted adjacency.",
        "premium": false,
        "slug": "reconstruct-itinerary"
      },
      {
        "no": "2097",
        "name": "Valid Arrangement of Pairs",
        "diff": "Hard",
        "how": "Euler path in a directed graph; start where out − in = 1.",
        "premium": false,
        "slug": "valid-arrangement-of-pairs"
      },
      {
        "no": "802",
        "name": "Find Eventual Safe States",
        "diff": "Med",
        "how": "Directed cycle detection with 3-color DFS (basis for SCC thinking).",
        "premium": false,
        "slug": "find-eventual-safe-states"
      },
      {
        "no": "399",
        "name": "Evaluate Division",
        "diff": "Med",
        "how": "Weighted graph or weighted union-find; path product is the answer.",
        "premium": false,
        "slug": "evaluate-division"
      },
      {
        "no": "886",
        "name": "Possible Bipartition",
        "diff": "Med",
        "how": "Bipartite check (2-coloring).",
        "premium": false,
        "slug": "possible-bipartition"
      }
    ]
  },
  {
    "n": 21,
    "slug": "dp-1d",
    "title": "DP — 1D / Linear",
    "part": "Part IV",
    "when": "decisions along a sequence where the answer at i depends on a few earlier answers.",
    "core": "dp[i] is the best or count for prefix i. Often the recurrence needs only the last 1–2 values, so space drops to O(1).",
    "template": "a, b = 0, 0                    # House Robber\nfor x in nums:\n    a, b = b, max(b, a + x)\nreturn b",
    "complexity": "typically O(n).",
    "visualization": "a dp array filling left to right with arrows to dependencies.",
    "problems": [
      {
        "no": "70",
        "name": "Climbing Stairs",
        "diff": "Easy",
        "how": "dp[i] = dp[i−1] + dp[i−2].",
        "premium": false,
        "slug": "climbing-stairs"
      },
      {
        "no": "746",
        "name": "Min Cost Climbing Stairs",
        "diff": "Easy",
        "how": "dp[i] = cost[i] + min(dp[i−1], dp[i−2]).",
        "premium": false,
        "slug": "min-cost-climbing-stairs"
      },
      {
        "no": "198",
        "name": "House Robber",
        "diff": "Med",
        "how": "Take or skip: max(dp[i−1], dp[i−2] + x).",
        "premium": false,
        "slug": "house-robber"
      },
      {
        "no": "213",
        "name": "House Robber II",
        "diff": "Med",
        "how": "Circular: run twice, excluding the first, then the last.",
        "premium": false,
        "slug": "house-robber-ii"
      },
      {
        "no": "91",
        "name": "Decode Ways",
        "diff": "Med",
        "how": "Add dp[i−1] for a valid single digit, dp[i−2] for a valid two-digit number.",
        "premium": false,
        "slug": "decode-ways"
      },
      {
        "no": "139",
        "name": "Word Break",
        "diff": "Med",
        "how": "dp[i] is true if some j < i has dp[j] and s[j:i] in the dictionary.",
        "premium": false,
        "slug": "word-break"
      },
      {
        "no": "152",
        "name": "Maximum Product Subarray",
        "diff": "Med",
        "how": "Track both max and min ending here (negatives flip).",
        "premium": false,
        "slug": "maximum-product-subarray"
      },
      {
        "no": "53",
        "name": "Maximum Subarray",
        "diff": "Med",
        "how": "Kadane: cur = max(x, cur + x).",
        "premium": false,
        "slug": "maximum-subarray"
      },
      {
        "no": "300",
        "name": "Longest Increasing Subsequence",
        "diff": "Med",
        "how": "O(n²) dp, or O(n log n) with patience-sorting tails plus binary search.",
        "premium": false,
        "slug": "longest-increasing-subsequence"
      },
      {
        "no": "322",
        "name": "Coin Change",
        "diff": "Med",
        "how": "dp[a] = min(dp[a−c] + 1), unbounded-knapsack style.",
        "premium": false,
        "slug": "coin-change"
      },
      {
        "no": "279",
        "name": "Perfect Squares",
        "diff": "Med",
        "how": "Same as coin change with squares as coins.",
        "premium": false,
        "slug": "perfect-squares"
      }
    ]
  },
  {
    "n": 22,
    "slug": "dp-2d",
    "title": "DP — 2D Grid & Two-String",
    "part": "Part IV",
    "when": "two sequences (edit distance, LCS), grid paths, matching with wildcards.",
    "core": "dp[i][j] over prefixes of both inputs (or cell coordinates). The transition looks at match or mismatch and the neighbors (i−1, j), (i, j−1), (i−1, j−1).",
    "template": "for i in range(1, m+1):\n    for j in range(1, n+1):\n        dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])",
    "complexity": "O(mn); space reducible to O(min(m, n)).",
    "visualization": "2D table with highlighted dependency cells; backtrack the path to reconstruct the answer.",
    "problems": [
      {
        "no": "62",
        "name": "Unique Paths",
        "diff": "Med",
        "how": "dp[i][j] = dp[i−1][j] + dp[i][j−1].",
        "premium": false,
        "slug": "unique-paths"
      },
      {
        "no": "63",
        "name": "Unique Paths II",
        "diff": "Med",
        "how": "Obstacles zero out cells.",
        "premium": false,
        "slug": "unique-paths-ii"
      },
      {
        "no": "64",
        "name": "Minimum Path Sum",
        "diff": "Med",
        "how": "grid value plus min(up, left).",
        "premium": false,
        "slug": "minimum-path-sum"
      },
      {
        "no": "221",
        "name": "Maximal Square",
        "diff": "Med",
        "how": "1 + min(up, left, diagonal) for 1-cells.",
        "premium": false,
        "slug": "maximal-square"
      },
      {
        "no": "1143",
        "name": "Longest Common Subsequence",
        "diff": "Med",
        "how": "Match: diagonal + 1; else max(up, left).",
        "premium": false,
        "slug": "longest-common-subsequence"
      },
      {
        "no": "72",
        "name": "Edit Distance",
        "diff": "Med",
        "how": "Insert, delete, replace map to left, up, diagonal + 1.",
        "premium": false,
        "slug": "edit-distance"
      },
      {
        "no": "97",
        "name": "Interleaving String",
        "diff": "Med",
        "how": "dp[i][j]: can the first i of s1 and j of s2 form s3[:i+j].",
        "premium": false,
        "slug": "interleaving-string"
      },
      {
        "no": "115",
        "name": "Distinct Subsequences",
        "diff": "Hard",
        "how": "Count ways: use or skip the matching char.",
        "premium": false,
        "slug": "distinct-subsequences"
      },
      {
        "no": "10",
        "name": "Regular Expression Matching",
        "diff": "Hard",
        "how": "Star means zero occurrences (skip 2 in the pattern) or consume one char if it matches.",
        "premium": false,
        "slug": "regular-expression-matching"
      },
      {
        "no": "44",
        "name": "Wildcard Matching",
        "diff": "Hard",
        "how": "Star matches empty or extends over one char.",
        "premium": false,
        "slug": "wildcard-matching"
      },
      {
        "no": "174",
        "name": "Dungeon Game",
        "diff": "Hard",
        "how": "Reverse DP from the bottom-right (minimum HP needed).",
        "premium": false,
        "slug": "dungeon-game"
      }
    ]
  },
  {
    "n": 23,
    "slug": "dp-knapsack-family",
    "title": "DP — Knapsack Family",
    "part": "Part IV",
    "when": "choose items under a capacity or target; subset sum; counting combinations versus permutations.",
    "core": "0/1 knapsack iterates capacity backwards (each item once); unbounded iterates forwards (reuse allowed). Loop order decides combinations (items outer) versus permutations (target outer).",
    "template": "dp = [False]*(T+1); dp[0] = True          # subset sum (0/1)\nfor x in nums:\n    for t in range(T, x-1, -1):\n        dp[t] = dp[t] or dp[t-x]",
    "complexity": "O(n·T).",
    "visualization": "a capacity row with items processed one at a time and bits flipping on.",
    "problems": [
      {
        "no": "416",
        "name": "Partition Equal Subset Sum",
        "diff": "Med",
        "how": "0/1 subset sum to total/2.",
        "premium": false,
        "slug": "partition-equal-subset-sum"
      },
      {
        "no": "494",
        "name": "Target Sum",
        "diff": "Med",
        "how": "Transform to subset sum (total + target)/2 and count ways.",
        "premium": false,
        "slug": "target-sum"
      },
      {
        "no": "474",
        "name": "Ones and Zeroes",
        "diff": "Med",
        "how": "2D-capacity 0/1 knapsack (zeros and ones budgets).",
        "premium": false,
        "slug": "ones-and-zeroes"
      },
      {
        "no": "518",
        "name": "Coin Change II",
        "diff": "Med",
        "how": "Unbounded, count combinations (coins outer loop).",
        "premium": false,
        "slug": "coin-change-ii"
      },
      {
        "no": "377",
        "name": "Combination Sum IV",
        "diff": "Med",
        "how": "Count permutations (target outer loop).",
        "premium": false,
        "slug": "combination-sum-iv"
      },
      {
        "no": "322",
        "name": "Coin Change",
        "diff": "Med",
        "how": "Unbounded minimum count.",
        "premium": false,
        "slug": "coin-change"
      },
      {
        "no": "1049",
        "name": "Last Stone Weight II",
        "diff": "Med",
        "how": "Minimize the difference: subset sum closest to half.",
        "premium": false,
        "slug": "last-stone-weight-ii"
      },
      {
        "no": "879",
        "name": "Profitable Schemes",
        "diff": "Hard",
        "how": "Two-constraint knapsack (people, profit with a cap).",
        "premium": false,
        "slug": "profitable-schemes"
      }
    ]
  },
  {
    "n": 24,
    "slug": "dp-state-machine",
    "title": "DP — State Machine (Stocks etc.)",
    "part": "Part IV",
    "when": "a sequence where you're in one of a few modes (holding, not holding, cooldown) and transitions have costs.",
    "core": "one variable per state, all updated simultaneously each step.",
    "template": "hold, sold, rest = -inf, 0, 0           # cooldown variant\nfor p in prices:\n    hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)\nreturn max(sold, rest)",
    "complexity": "O(n) time, O(1) space (O(k) for k transactions).",
    "visualization": "a finite state diagram with the active value in each state per day.",
    "problems": [
      {
        "no": "121",
        "name": "Best Time to Buy and Sell Stock",
        "diff": "Easy",
        "how": "One transaction: track the min price so far.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock"
      },
      {
        "no": "122",
        "name": "Best Time to Buy and Sell Stock II",
        "diff": "Med",
        "how": "Unlimited: sum positive deltas, or hold/free states.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-ii"
      },
      {
        "no": "309",
        "name": "Best Time to Buy and Sell Stock with Cooldown",
        "diff": "Med",
        "how": "Three states: hold, sold, rest.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-with-cooldown"
      },
      {
        "no": "714",
        "name": "Best Time to Buy and Sell Stock with Transaction Fee",
        "diff": "Med",
        "how": "Deduct the fee on sell.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-with-transaction-fee"
      },
      {
        "no": "123",
        "name": "Best Time to Buy and Sell Stock III",
        "diff": "Hard",
        "how": "Four states: buy1, sell1, buy2, sell2.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-iii"
      },
      {
        "no": "188",
        "name": "Best Time to Buy and Sell Stock IV",
        "diff": "Hard",
        "how": "Arrays of size k for buy and sell.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-iv"
      },
      {
        "no": "801",
        "name": "Minimum Swaps To Make Sequences Increasing",
        "diff": "Hard",
        "how": "Two states per index: swapped or not.",
        "premium": false,
        "slug": "minimum-swaps-to-make-sequences-increasing"
      }
    ]
  },
  {
    "n": 25,
    "slug": "dp-intervals-bitmask",
    "title": "DP — Intervals, Bitmask, Tree & Digit",
    "part": "Part IV",
    "when": "interval DP for the best way to split or merge a segment; bitmask when n ≤ ~20 with subset state; tree DP when answers depend on child subtrees; digit DP to count numbers ≤ N with a property.",
    "core": "interval — dp[l][r] is the best over a split point k. Bitmask — the state is a set of used items as an integer. Tree — return a tuple of states per node. Digit — state (pos, tight, extra).",
    "template": "for length in range(2, n+1):\n    for l in range(0, n-length+1):\n        r = l + length - 1\n        for k in range(l, r):\n            dp[l][r] = best(dp[l][r], dp[l][k] + dp[k+1][r] + cost(l, k, r))",
    "complexity": "interval O(n³); bitmask O(2ⁿ·n); tree O(n).",
    "visualization": "triangular table for interval DP; bit-grid for subsets; tree with (take, skip) pairs at nodes.",
    "problems": [
      {
        "no": "5",
        "name": "Longest Palindromic Substring",
        "diff": "Med",
        "how": "dp[l][r] = s[l] == s[r] and dp[l+1][r−1], or expand around the center.",
        "premium": false,
        "slug": "longest-palindromic-substring"
      },
      {
        "no": "516",
        "name": "Longest Palindromic Subsequence",
        "diff": "Med",
        "how": "Interval DP, or LCS(s, reverse(s)).",
        "premium": false,
        "slug": "longest-palindromic-subsequence"
      },
      {
        "no": "312",
        "name": "Burst Balloons",
        "diff": "Hard",
        "how": "Pick the last balloon k to burst in (l, r); subproblems become independent.",
        "premium": false,
        "slug": "burst-balloons"
      },
      {
        "no": "1039",
        "name": "Minimum Score Triangulation of Polygon",
        "diff": "Med",
        "how": "Pick the apex k for edge (l, r).",
        "premium": false,
        "slug": "minimum-score-triangulation-of-polygon"
      },
      {
        "no": "664",
        "name": "Strange Printer",
        "diff": "Hard",
        "how": "Interval DP merging equal endpoints.",
        "premium": false,
        "slug": "strange-printer"
      },
      {
        "no": "337",
        "name": "House Robber III",
        "diff": "Med",
        "how": "Tree DP: return (rob, skip) per node.",
        "premium": false,
        "slug": "house-robber-iii"
      },
      {
        "no": "968",
        "name": "Binary Tree Cameras",
        "diff": "Hard",
        "how": "Tree DP with 3 states (covered, has camera, needs cover), or greedy post-order.",
        "premium": false,
        "slug": "binary-tree-cameras"
      },
      {
        "no": "847",
        "name": "Shortest Path Visiting All Nodes",
        "diff": "Hard",
        "how": "BFS over (mask, node) states.",
        "premium": false,
        "slug": "shortest-path-visiting-all-nodes"
      },
      {
        "no": "464",
        "name": "Can I Win",
        "diff": "Med",
        "how": "Bitmask of used numbers plus memo for the game result.",
        "premium": false,
        "slug": "can-i-win"
      },
      {
        "no": "698",
        "name": "Partition to K Equal Sum Subsets",
        "diff": "Med",
        "how": "Bitmask DP, or backtracking with pruning.",
        "premium": false,
        "slug": "partition-to-k-equal-sum-subsets"
      },
      {
        "no": "1125",
        "name": "Smallest Sufficient Team",
        "diff": "Hard",
        "how": "Bitmask over required skills.",
        "premium": false,
        "slug": "smallest-sufficient-team"
      },
      {
        "no": "943",
        "name": "Find the Shortest Superstring",
        "diff": "Hard",
        "how": "TSP-style bitmask DP over words.",
        "premium": false,
        "slug": "find-the-shortest-superstring"
      },
      {
        "no": "233",
        "name": "Number of Digit One",
        "diff": "Hard",
        "how": "Digit DP, or per-position counting.",
        "premium": false,
        "slug": "number-of-digit-one"
      }
    ]
  },
  {
    "n": 26,
    "slug": "greedy",
    "title": "Greedy",
    "part": "Part V",
    "when": "a local optimal choice provably extends to a global optimum (exchange argument); scheduling, covering, jump reach.",
    "core": "sort by the right key (end time, ratio, deadline) and take the best feasible choice; or maintain a running furthest reach.",
    "template": "intervals.sort(key=lambda x: x[1])      # earliest end first\nend, keep = -inf, 0\nfor s, e in intervals:\n    if s >= end: keep += 1; end = e",
    "complexity": "usually O(n log n) for the sort.",
    "visualization": "intervals on a timeline; chosen ones highlighted, conflicting ones struck through.",
    "problems": [
      {
        "no": "55",
        "name": "Jump Game",
        "diff": "Med",
        "how": "Track the furthest reachable index.",
        "premium": false,
        "slug": "jump-game"
      },
      {
        "no": "45",
        "name": "Jump Game II",
        "diff": "Med",
        "how": "BFS-by-levels greedy: extend the window when the current range ends.",
        "premium": false,
        "slug": "jump-game-ii"
      },
      {
        "no": "134",
        "name": "Gas Station",
        "diff": "Med",
        "how": "If total gas ≥ total cost, restart after any index where the running tank goes negative.",
        "premium": false,
        "slug": "gas-station"
      },
      {
        "no": "435",
        "name": "Non-overlapping Intervals",
        "diff": "Med",
        "how": "Sort by end; remove those overlapping the kept one.",
        "premium": false,
        "slug": "non-overlapping-intervals"
      },
      {
        "no": "452",
        "name": "Minimum Number of Arrows to Burst Balloons",
        "diff": "Med",
        "how": "Sort by end; one arrow at the earliest end covers all overlapping.",
        "premium": false,
        "slug": "minimum-number-of-arrows-to-burst-balloons"
      },
      {
        "no": "763",
        "name": "Partition Labels",
        "diff": "Med",
        "how": "Last-occurrence map; cut when the index reaches the running max last index.",
        "premium": false,
        "slug": "partition-labels"
      },
      {
        "no": "621",
        "name": "Task Scheduler",
        "diff": "Med",
        "how": "The most frequent task dictates idle slots (formula).",
        "premium": false,
        "slug": "task-scheduler"
      },
      {
        "no": "846",
        "name": "Hand of Straights",
        "diff": "Med",
        "how": "Always start from the smallest remaining card.",
        "premium": false,
        "slug": "hand-of-straights"
      },
      {
        "no": "678",
        "name": "Valid Parenthesis String",
        "diff": "Med",
        "how": "Track the range [lo, hi] of possible open counts.",
        "premium": false,
        "slug": "valid-parenthesis-string"
      },
      {
        "no": "1029",
        "name": "Two City Scheduling",
        "diff": "Med",
        "how": "Sort by costA − costB; send the first half to A.",
        "premium": false,
        "slug": "two-city-scheduling"
      }
    ]
  },
  {
    "n": 27,
    "slug": "intervals",
    "title": "Intervals & Sweep Line",
    "part": "Part V",
    "when": "overlapping ranges, merging, calendar booking, counting concurrent events, skyline.",
    "core": "sort by start; merge when next.start ≤ cur.end. A sweep line turns intervals into +1/−1 events processed in time order.",
    "template": "intervals.sort()\nout = [intervals[0]]\nfor s, e in intervals[1:]:\n    if s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)\n    else: out.append([s, e])",
    "complexity": "O(n log n).",
    "visualization": "horizontal bars on a timeline; a sweep line moving across with a live counter.",
    "problems": [
      {
        "no": "56",
        "name": "Merge Intervals",
        "diff": "Med",
        "how": "Sort and merge.",
        "premium": false,
        "slug": "merge-intervals"
      },
      {
        "no": "57",
        "name": "Insert Interval",
        "diff": "Med",
        "how": "Add before-overlap, merge the overlap, add after.",
        "premium": false,
        "slug": "insert-interval"
      },
      {
        "no": "252",
        "name": "Meeting Rooms",
        "diff": "Easy",
        "how": "Sorted; any overlap means false.",
        "premium": true,
        "slug": "meeting-rooms"
      },
      {
        "no": "253",
        "name": "Meeting Rooms II",
        "diff": "Med",
        "how": "Sweep events, or a min-heap of end times.",
        "premium": true,
        "slug": "meeting-rooms-ii"
      },
      {
        "no": "986",
        "name": "Interval List Intersections",
        "diff": "Med",
        "how": "Two pointers on two sorted lists.",
        "premium": false,
        "slug": "interval-list-intersections"
      },
      {
        "no": "729",
        "name": "My Calendar I",
        "diff": "Med",
        "how": "Overlap check against stored bookings (or a sorted structure): [s, e) overlaps if s < e2 and s2 < e.",
        "premium": false,
        "slug": "my-calendar-i"
      },
      {
        "no": "731",
        "name": "My Calendar II",
        "diff": "Med",
        "how": "Keep booked and double-booked intervals; reject a booking that overlaps a double-booked one.",
        "premium": false,
        "slug": "my-calendar-ii"
      },
      {
        "no": "218",
        "name": "The Skyline Problem",
        "diff": "Hard",
        "how": "Sweep events plus a max-heap of active heights.",
        "premium": false,
        "slug": "the-skyline-problem"
      },
      {
        "no": "1851",
        "name": "Minimum Interval to Include Each Query",
        "diff": "Hard",
        "how": "Offline: sort queries, heap of intervals by size.",
        "premium": false,
        "slug": "minimum-interval-to-include-each-query"
      }
    ]
  },
  {
    "n": 28,
    "slug": "bit-manipulation",
    "title": "Bit Manipulation",
    "part": "Part V",
    "when": "parity and uniqueness tricks, subsets via masks, power-of-two checks, XOR properties.",
    "core": "x ^ x = 0; x & (x−1) clears the lowest set bit; x & −x isolates it; shifts multiply or divide by 2.",
    "template": "res = 0\nfor x in nums: res ^= x            # Single Number\ndef popcount(x):\n    c = 0\n    while x: x &= x - 1; c += 1\n    return c",
    "complexity": "O(n) or O(bits).",
    "visualization": "binary cells flipping with operator animations (AND, OR, XOR, shift).",
    "problems": [
      {
        "no": "136",
        "name": "Single Number",
        "diff": "Easy",
        "how": "XOR cancels pairs.",
        "premium": false,
        "slug": "single-number"
      },
      {
        "no": "137",
        "name": "Single Number II",
        "diff": "Med",
        "how": "Count bits mod 3 per position.",
        "premium": false,
        "slug": "single-number-ii"
      },
      {
        "no": "260",
        "name": "Single Number III",
        "diff": "Med",
        "how": "XOR all, then split by the lowest set bit of the result.",
        "premium": false,
        "slug": "single-number-iii"
      },
      {
        "no": "191",
        "name": "Number of 1 Bits",
        "diff": "Easy",
        "how": "Kernighan's x &= x−1.",
        "premium": false,
        "slug": "number-of-1-bits"
      },
      {
        "no": "338",
        "name": "Counting Bits",
        "diff": "Easy",
        "how": "dp[i] = dp[i>>1] + (i&1).",
        "premium": false,
        "slug": "counting-bits"
      },
      {
        "no": "268",
        "name": "Missing Number",
        "diff": "Easy",
        "how": "XOR indices with values.",
        "premium": false,
        "slug": "missing-number"
      },
      {
        "no": "190",
        "name": "Reverse Bits",
        "diff": "Easy",
        "how": "Shift out and in 32 times.",
        "premium": false,
        "slug": "reverse-bits"
      },
      {
        "no": "371",
        "name": "Sum of Two Integers",
        "diff": "Med",
        "how": "XOR is the sum without carry; AND<<1 is the carry; loop.",
        "premium": false,
        "slug": "sum-of-two-integers"
      },
      {
        "no": "201",
        "name": "Bitwise AND of Numbers Range",
        "diff": "Med",
        "how": "The result is the common binary prefix of left and right.",
        "premium": false,
        "slug": "bitwise-and-of-numbers-range"
      },
      {
        "no": "78",
        "name": "Subsets",
        "diff": "Med",
        "how": "Iterate 0..2ⁿ−1; bit i means include a[i].",
        "premium": false,
        "slug": "subsets"
      },
      {
        "no": "421",
        "name": "Maximum XOR of Two Numbers in an Array",
        "diff": "Med",
        "how": "Binary trie (see §13).",
        "premium": false,
        "slug": "maximum-xor-of-two-numbers-in-an-array"
      }
    ]
  },
  {
    "n": 29,
    "slug": "math-matrix",
    "title": "Math, Matrix & Geometry",
    "part": "Part V",
    "when": "simulating rotations or spirals, number theory, fast power, counting formulas.",
    "core": "in-place matrix tricks (transpose then reverse), layer-by-layer boundaries for spirals, exponentiation by squaring, gcd, modular arithmetic.",
    "template": "def pw(x, n):\n    if n ",
    "complexity": "O(log n) for powers; O(mn) matrix passes.",
    "visualization": "matrix with highlighted rotation cycles; spiral path animating with shrinking bounds.",
    "problems": [
      {
        "no": "48",
        "name": "Rotate Image",
        "diff": "Med",
        "how": "Transpose then reverse each row.",
        "premium": false,
        "slug": "rotate-image"
      },
      {
        "no": "54",
        "name": "Spiral Matrix",
        "diff": "Med",
        "how": "Shrinking top, bottom, left and right bounds.",
        "premium": false,
        "slug": "spiral-matrix"
      },
      {
        "no": "73",
        "name": "Set Matrix Zeroes",
        "diff": "Med",
        "how": "Use the first row and column as markers for O(1) space.",
        "premium": false,
        "slug": "set-matrix-zeroes"
      },
      {
        "no": "202",
        "name": "Happy Number",
        "diff": "Easy",
        "how": "Cycle detection on the digit-square map.",
        "premium": false,
        "slug": "happy-number"
      },
      {
        "no": "50",
        "name": "Pow(x, n)",
        "diff": "Med",
        "how": "Exponentiation by squaring.",
        "premium": false,
        "slug": "powx-n"
      },
      {
        "no": "43",
        "name": "Multiply Strings",
        "diff": "Med",
        "how": "Grade-school multiplication into result indices i+j and i+j+1.",
        "premium": false,
        "slug": "multiply-strings"
      },
      {
        "no": "66",
        "name": "Plus One",
        "diff": "Easy",
        "how": "Carry propagation from the last digit; prepend 1 if all digits were 9.",
        "premium": false,
        "slug": "plus-one"
      },
      {
        "no": "67",
        "name": "Add Binary",
        "diff": "Easy",
        "how": "Two pointers from the ends of both strings with a carry.",
        "premium": false,
        "slug": "add-binary"
      },
      {
        "no": "149",
        "name": "Max Points on a Line",
        "diff": "Hard",
        "how": "For each point, hash slopes as reduced fractions (gcd).",
        "premium": false,
        "slug": "max-points-on-a-line"
      },
      {
        "no": "204",
        "name": "Count Primes",
        "diff": "Med",
        "how": "Sieve of Eratosthenes.",
        "premium": false,
        "slug": "count-primes"
      },
      {
        "no": "172",
        "name": "Factorial Trailing Zeroes",
        "diff": "Med",
        "how": "Count factors of 5.",
        "premium": false,
        "slug": "factorial-trailing-zeroes"
      }
    ]
  },
  {
    "n": 30,
    "slug": "segment-fenwick",
    "title": "Segment Tree & Fenwick Tree (BIT)",
    "part": "Part VI",
    "when": "range sum, min or max queries with point or range updates; counting by value order (inversions).",
    "core": "a segment tree stores an aggregate per segment (O(log n) query and update; lazy propagation for range updates). A Fenwick tree stores partial sums by lowest set bit: a compact prefix sum with updates.",
    "template": "def update(i, d):\n    while i ",
    "complexity": "O(log n) per op; O(n) space.",
    "visualization": "a tree of segments with the O(log n) nodes touched by a query highlighted; Fenwick index responsibility ranges as stacked bars.",
    "problems": [
      {
        "no": "307",
        "name": "Range Sum Query – Mutable",
        "diff": "Med",
        "how": "Fenwick or segment tree for point update plus range sum.",
        "premium": false,
        "slug": "range-sum-query-mutable"
      },
      {
        "no": "315",
        "name": "Count of Smaller Numbers After Self",
        "diff": "Hard",
        "how": "Process right to left, BIT over compressed values to count smaller.",
        "premium": false,
        "slug": "count-of-smaller-numbers-after-self"
      },
      {
        "no": "327",
        "name": "Count of Range Sum",
        "diff": "Hard",
        "how": "Prefix sums plus BIT or merge-sort counting in [lo, hi].",
        "premium": false,
        "slug": "count-of-range-sum"
      },
      {
        "no": "493",
        "name": "Reverse Pairs",
        "diff": "Hard",
        "how": "BIT over compressed 2*nums[i], or merge sort.",
        "premium": false,
        "slug": "reverse-pairs"
      },
      {
        "no": "218",
        "name": "The Skyline Problem",
        "diff": "Hard",
        "how": "Segment tree with range-chmax (alternative to the heap sweep).",
        "premium": false,
        "slug": "the-skyline-problem"
      },
      {
        "no": "699",
        "name": "Falling Squares",
        "diff": "Hard",
        "how": "Range assign and range max on a coordinate-compressed segment tree.",
        "premium": false,
        "slug": "falling-squares"
      },
      {
        "no": "2407",
        "name": "Longest Increasing Subsequence II",
        "diff": "Hard",
        "how": "Segment tree for max over the value range [x−k, x−1].",
        "premium": false,
        "slug": "longest-increasing-subsequence-ii"
      }
    ]
  },
  {
    "n": 31,
    "slug": "strings",
    "title": "Advanced Strings (KMP, Rabin-Karp, Z, Manacher)",
    "part": "Part VI",
    "when": "substring search, repeated patterns, linear-time palindromes, hashing substrings.",
    "core": "KMP — the LPS (failure) array lets the matcher never move backward. Rabin–Karp — a rolling hash updates a window in O(1). Z-function — match length with the whole string at each index. Manacher — palindromic radii reusing mirror information.",
    "template": "lps = [0]*len(p); k = 0\nfor i in range(1, len(p)):\n    while k and p[i] != p[k]: k = lps[k-1]\n    if p[i] == p[k]: k += 1\n    lps[i] = k",
    "complexity": "KMP, Z and Manacher O(n+m); Rabin-Karp O(n) expected.",
    "visualization": "the pattern sliding along the text, showing which prefix is retained via failure links.",
    "problems": [
      {
        "no": "28",
        "name": "Find the Index of the First Occurrence in a String",
        "diff": "Easy",
        "how": "KMP, or Z on p + '#' + s.",
        "premium": false,
        "slug": "find-the-index-of-the-first-occurrence-in-a-string"
      },
      {
        "no": "459",
        "name": "Repeated Substring Pattern",
        "diff": "Easy",
        "how": "n % (n − lps[-1]) == 0 and lps[-1] > 0.",
        "premium": false,
        "slug": "repeated-substring-pattern"
      },
      {
        "no": "214",
        "name": "Shortest Palindrome",
        "diff": "Hard",
        "how": "LPS of s + '#' + reverse(s) gives the longest palindromic prefix.",
        "premium": false,
        "slug": "shortest-palindrome"
      },
      {
        "no": "187",
        "name": "Repeated DNA Sequences",
        "diff": "Med",
        "how": "Rolling hash or 2-bit encoding of 10-mers.",
        "premium": false,
        "slug": "repeated-dna-sequences"
      },
      {
        "no": "1044",
        "name": "Longest Duplicate Substring",
        "diff": "Hard",
        "how": "Binary search on length plus rolling hash.",
        "premium": false,
        "slug": "longest-duplicate-substring"
      },
      {
        "no": "686",
        "name": "Repeated String Match",
        "diff": "Med",
        "how": "Rabin–Karp or KMP on the repeated string.",
        "premium": false,
        "slug": "repeated-string-match"
      },
      {
        "no": "5",
        "name": "Longest Palindromic Substring",
        "diff": "Med",
        "how": "Expand around each center O(n²), or Manacher O(n).",
        "premium": false,
        "slug": "longest-palindromic-substring"
      },
      {
        "no": "647",
        "name": "Palindromic Substrings",
        "diff": "Med",
        "how": "Expand around each of the 2n-1 centers and count every palindrome found.",
        "premium": false,
        "slug": "palindromic-substrings"
      },
      {
        "no": "1392",
        "name": "Longest Happy Prefix",
        "diff": "Hard",
        "how": "The last value of the LPS array.",
        "premium": false,
        "slug": "longest-happy-prefix"
      }
    ]
  },
  {
    "n": 32,
    "slug": "design",
    "title": "Design Data Structures & Randomized Algorithms",
    "part": "Part VI",
    "when": "\"design X with O(1) get/put/random\", sampling from streams, caches.",
    "core": "combine primitives: hash map plus doubly linked list (LRU), hash map plus frequency lists (LFU), hash map plus array with swap-remove (random O(1)). Reservoir sampling keeps each of the n items seen with probability k/n.",
    "template": "pick, n = None, 0\nfor x in stream:\n    n += 1\n    if random.randrange(n) == 0: pick = x",
    "complexity": "O(1) per operation for the designs; O(1) memory for reservoir.",
    "visualization": "map and list connected with pointers; animate moving a node to the head on access.",
    "problems": [
      {
        "no": "146",
        "name": "LRU Cache",
        "diff": "Med",
        "how": "Hash map to a doubly linked list node; move to head on use, evict the tail.",
        "premium": false,
        "slug": "lru-cache"
      },
      {
        "no": "460",
        "name": "LFU Cache",
        "diff": "Hard",
        "how": "Key→freq map plus freq→ordered-dict; track minFreq.",
        "premium": false,
        "slug": "lfu-cache"
      },
      {
        "no": "380",
        "name": "Insert Delete GetRandom O(1)",
        "diff": "Med",
        "how": "Array plus index map; remove by swapping with the last.",
        "premium": false,
        "slug": "insert-delete-getrandom-o1"
      },
      {
        "no": "381",
        "name": "Insert Delete GetRandom O(1) - Duplicates allowed",
        "diff": "Hard",
        "how": "Map value to a set of indices.",
        "premium": false,
        "slug": "insert-delete-getrandom-o1-duplicates-allowed"
      },
      {
        "no": "432",
        "name": "All O`one Data Structure",
        "diff": "Hard",
        "how": "Doubly linked list of count buckets plus a map.",
        "premium": false,
        "slug": "all-oone-data-structure"
      },
      {
        "no": "398",
        "name": "Random Pick Index",
        "diff": "Med",
        "how": "Reservoir sampling.",
        "premium": false,
        "slug": "random-pick-index"
      },
      {
        "no": "382",
        "name": "Linked List Random Node",
        "diff": "Med",
        "how": "Reservoir sampling with k = 1.",
        "premium": false,
        "slug": "linked-list-random-node"
      },
      {
        "no": "384",
        "name": "Shuffle an Array",
        "diff": "Med",
        "how": "Fisher–Yates.",
        "premium": false,
        "slug": "shuffle-an-array"
      },
      {
        "no": "528",
        "name": "Random Pick with Weight",
        "diff": "Med",
        "how": "Prefix sums plus binary search.",
        "premium": false,
        "slug": "random-pick-with-weight"
      },
      {
        "no": "295",
        "name": "Find Median from Data Stream",
        "diff": "Hard",
        "how": "Two heaps (see §12).",
        "premium": false,
        "slug": "find-median-from-data-stream"
      }
    ]
  },
  {
    "n": 33,
    "slug": "game-theory",
    "title": "Game Theory, Minimax & Memoized Search",
    "part": "Part VI",
    "when": "two-player optimal play, \"can the first player win\", states reachable via moves.",
    "core": "a state is winning if some move leads to a losing state for the opponent. Memoize on the state (bitmask, index pair), or find a math invariant (Nim).",
    "template": "@cache\ndef win(state):\n    return any(not win(nxt) for nxt in moves(state))",
    "complexity": "O(states × moves).",
    "visualization": "a game tree with W/L labels propagating bottom-up.",
    "problems": [
      {
        "no": "292",
        "name": "Nim Game",
        "diff": "Easy",
        "how": "Losing iff n % 4 == 0 (invariant).",
        "premium": false,
        "slug": "nim-game"
      },
      {
        "no": "877",
        "name": "Stone Game",
        "diff": "Med",
        "how": "Interval DP of score difference: dp[l][r] = max(a[l] − dp[l+1][r], a[r] − dp[l][r−1]).",
        "premium": false,
        "slug": "stone-game"
      },
      {
        "no": "486",
        "name": "Predict the Winner",
        "diff": "Med",
        "how": "Same score-difference DP.",
        "premium": false,
        "slug": "predict-the-winner"
      },
      {
        "no": "464",
        "name": "Can I Win",
        "diff": "Med",
        "how": "Bitmask memo.",
        "premium": false,
        "slug": "can-i-win"
      },
      {
        "no": "375",
        "name": "Guess Number Higher or Lower II",
        "diff": "Med",
        "how": "Minimax interval DP: min over guesses of (guess + max(left, right)).",
        "premium": false,
        "slug": "guess-number-higher-or-lower-ii"
      },
      {
        "no": "1140",
        "name": "Stone Game II",
        "diff": "Med",
        "how": "Memo on (i, M) with suffix sums.",
        "premium": false,
        "slug": "stone-game-ii"
      }
    ]
  }
]
