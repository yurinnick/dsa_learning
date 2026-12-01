// Originally generated from docs/dsa-leetcode-reference.md; edited directly since the content review (docs/content-review/).
// Every problem's number, official title, slug, difficulty and premium flag is checked against LeetCode by
// scripts/check-leetcode.mjs (snapshot in docs/content-review/lc-snapshot.json, compared by src/data/lc-snapshot.test.ts).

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
    "title": "Hash Maps & Sets",
    "part": "Part I",
    "when": "O(1) average lookup, counting, grouping, de-duplication, \"have I seen X before?\".",
    "core": "trade memory for time. Store seen values, counts or canonical keys in a hash map or set so repeated scans become O(1) average lookups.",
    "template": "seen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen: return [seen[need], i]\n    seen[x] = i",
    "complexity": "Lookup, insert: O(1) average, O(n) worst case. Two Sum and sets: O(n) expected time, O(n) space. Group Anagrams by sorted key: O(n k log k) for n words of length k.",
    "visualization": "array on top, hash table below; animate each element hashing into a bucket (5-bucket toy table with chaining), highlight collisions and lookup hits.",
    "problems": [
      {
        "no": "1",
        "name": "Two Sum",
        "diff": "Easy",
        "how": "Store value→index; for each x look up target−x before inserting x. One pass replaces O(n²) pair search.",
        "premium": false,
        "slug": "two-sum"
      },
      {
        "no": "217",
        "name": "Contains Duplicate",
        "diff": "Easy",
        "how": "Set membership: if x is already in the set, return True; otherwise add it.",
        "premium": false,
        "slug": "contains-duplicate"
      },
      {
        "no": "169",
        "name": "Majority Element",
        "diff": "Easy",
        "how": "Frequency map: counts[x] = counts.get(x, 0) + 1, then return the value whose count exceeds n/2.",
        "premium": false,
        "slug": "majority-element"
      },
      {
        "no": "49",
        "name": "Group Anagrams",
        "diff": "Med",
        "how": "Canonical key (sorted string or 26-count tuple) puts anagrams in the same bucket; keys must be immutable.",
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
        "no": "36",
        "name": "Valid Sudoku",
        "diff": "Med",
        "how": "One set per row, column and box; key the box by (r//3, c//3); a repeat in any set means invalid.",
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
    "core": "prefix[r+1] − prefix[l] is the sum of nums[l..r]. Pair prefix sums with a hash map of earlier prefix values to count subarrays. A difference array turns a range-add into two point updates.",
    "template": "count, pre, freq = 0, 0, {0: 1}\nfor x in nums:\n    pre += x\n    count += freq.get(pre - k, 0)\n    freq[pre] = freq.get(pre, 0) + 1",
    "complexity": "Range sum: O(n) build, O(1) query. Subarray count: O(n) with a hash map. Difference array: O(1) per range update, O(n) to read the values back.",
    "visualization": "bars with a running-total line; select two indices and show the subtraction of prefix values.",
    "problems": [
      {
        "no": "303",
        "name": "Range Sum Query – Immutable",
        "diff": "Easy",
        "how": "Build the prefix array once in the constructor; each query is prefix[r+1] - prefix[l].",
        "premium": false,
        "slug": "range-sum-query-immutable"
      },
      {
        "no": "724",
        "name": "Find Pivot Index",
        "diff": "Easy",
        "how": "Compute the total; the left sum is a running prefix and the right sum is total - left - nums[i]; return the first index where they are equal.",
        "premium": false,
        "slug": "find-pivot-index"
      },
      {
        "no": "560",
        "name": "Subarray Sum Equals K",
        "diff": "Med",
        "how": "Count earlier prefixes equal to pre−k with a hash map seeded {0: 1}; works with negatives, unlike sliding window.",
        "premium": false,
        "slug": "subarray-sum-equals-k"
      },
      {
        "no": "525",
        "name": "Contiguous Array",
        "diff": "Med",
        "how": "Map 0 to −1; longest subarray between equal prefix sums (store the first index of each prefix, not a count).",
        "premium": false,
        "slug": "contiguous-array"
      },
      {
        "no": "974",
        "name": "Subarray Sums Divisible by K",
        "diff": "Med",
        "how": "Count earlier prefixes with the same prefix % k (seed {0: 1}): equal remainders mean the stretch between them is a multiple of k. Normalise negative remainders in C++/Java.",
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
      }
    ]
  },
  {
    "n": 3,
    "slug": "two-pointers",
    "title": "Two Pointers",
    "part": "Part I",
    "when": "sorted array or string, pair/triplet sums, palindrome checks, reversing in place, container-style area problems.",
    "core": "two indices start at opposite ends and move toward each other under an invariant that lets you discard candidates safely.",
    "template": "l, r = 0, len(a) - 1\nwhile l < r:\n    ...\n    if too_small:\n        l += 1\n    else:\n        r -= 1",
    "complexity": "O(n) pass on sorted input; O(n log n) with the sort; 3Sum O(n^2); O(1) extra space.",
    "visualization": "two colored pointers walking an array, with the discarded region greyed out.",
    "problems": [
      {
        "no": "344",
        "name": "Reverse String",
        "diff": "Easy",
        "how": "Opposite-end pointers: swap a[l] and a[r], then move both inward until they meet.",
        "premium": false,
        "slug": "reverse-string"
      },
      {
        "no": "125",
        "name": "Valid Palindrome",
        "diff": "Easy",
        "how": "Pointers from both ends: skip non-alphanumerics, compare case-insensitively, return false at the first mismatch.",
        "premium": false,
        "slug": "valid-palindrome"
      },
      {
        "no": "167",
        "name": "Two Sum II - Input Array Is Sorted",
        "diff": "Med",
        "how": "Sorted: sum too small moves l, too large moves r; exactly one solution, O(1) space (so no hash map), and the answer is 1-indexed.",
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
        "how": "Track leftMax and rightMax; if leftMax < rightMax, the water at l is fixed by leftMax (a taller wall exists on the right), so settle l and move it; otherwise settle r.",
        "premium": false,
        "slug": "trapping-rain-water"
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
    "complexity": "O(n) time (each item enters and leaves once); O(1) space for sums, O(alphabet) for letter counts.",
    "visualization": "a highlighted bracket sliding over a string with a live counter table.",
    "problems": [
      {
        "no": "643",
        "name": "Maximum Average Subarray I",
        "diff": "Easy",
        "how": "Exactly the fixed technique: sum the first k, slide with sum += a[r] - a[r-k], track the max sum, divide by k at the end.",
        "premium": false,
        "slug": "maximum-average-subarray-i"
      },
      {
        "no": "567",
        "name": "Permutation in String",
        "diff": "Med",
        "how": "Fixed-size window of len(s1) over letter counts; slide by adding one letter and removing one, and compare the 26 counts.",
        "premium": false,
        "slug": "permutation-in-string"
      },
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
        "how": "Window is valid while (window length - count of its most frequent letter) <= k, since those letters are the ones replaced; maxFreq never needs to decrease, so the window only grows or slides.",
        "premium": false,
        "slug": "longest-repeating-character-replacement"
      },
      {
        "no": "209",
        "name": "Minimum Size Subarray Sum",
        "diff": "Med",
        "how": "Positive numbers: shrink while sum >= target, recording the length inside the loop.",
        "premium": false,
        "slug": "minimum-size-subarray-sum"
      },
      {
        "no": "1004",
        "name": "Max Consecutive Ones III",
        "diff": "Med",
        "how": "Window is valid while zeros inside <= k (each zero in the window is a flip); expand r, shrink l when zeros exceed k, track the longest.",
        "premium": false,
        "slug": "max-consecutive-ones-iii"
      },
      {
        "no": "76",
        "name": "Minimum Window Substring",
        "diff": "Hard",
        "how": "Expand until all required chars are covered, then shrink to minimize; track have/need.",
        "premium": false,
        "slug": "minimum-window-substring"
      }
    ]
  },
  {
    "n": 5,
    "slug": "fast-slow-pointers",
    "title": "Fast & Slow Pointers, Cycle Detection",
    "part": "Part I",
    "when": "cycle in a linked list or functional graph, find the middle, \"duplicate in 1..n array\".",
    "core": "Floyd: tortoise moves 1, hare moves 2; they meet iff there is a cycle; resetting one pointer to the head finds the cycle start.",
    "template": "slow = fast = head\nwhile fast and fast.next:\n    slow, fast = slow.next, fast.next.next\n    if slow is fast: break",
    "complexity": "O(n) time, O(1) space.",
    "visualization": "node list or array strip with labelled slow and fast pointers; show the meeting point and the reset-to-head second phase.",
    "problems": [
      {
        "no": "141",
        "name": "Linked List Cycle",
        "diff": "Easy",
        "how": "Hare (2 steps) catches tortoise (1 step) iff a cycle exists; if fast hits null there is none.",
        "premium": false,
        "slug": "linked-list-cycle"
      },
      {
        "no": "876",
        "name": "Middle of the Linked List",
        "diff": "Easy",
        "how": "When the hare hits the end, the tortoise is at the middle (the second middle when the length is even).",
        "premium": false,
        "slug": "middle-of-the-linked-list"
      },
      {
        "no": "202",
        "name": "Happy Number",
        "diff": "Easy",
        "how": "Digit-square-sum sequence is a functional graph; detect the cycle with Floyd and check whether it sits at 1.",
        "premium": false,
        "slug": "happy-number"
      },
      {
        "no": "142",
        "name": "Linked List Cycle II",
        "diff": "Med",
        "how": "After meeting, start another pointer at the head; both move one step and meet at the cycle entry.",
        "premium": false,
        "slug": "linked-list-cycle-ii"
      },
      {
        "no": "287",
        "name": "Find the Duplicate Number",
        "diff": "Med",
        "how": "Treat i → nums[i] as a linked list; the duplicate is the cycle entry (Floyd phase 2).",
        "premium": false,
        "slug": "find-the-duplicate-number"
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
    "template": "res, st = [0]*n, []          # st holds indices, values never rise toward the top\nfor i, x in enumerate(a):\n    while st and a[st[-1]] < x:\n        j = st.pop()\n        res[j] = i - j        # day j waited i - j days\n    st.append(i)",
    "complexity": "O(n) amortized.",
    "visualization": "bars (or cells) with a Stack lane under them; the day being read and the day being popped carry i and j pointers, a popped entry shows as a ghost chip in the lane, and the res row fills in as days are resolved. The window technique draws a Deque lane with the max at the front.",
    "problems": [
      {
        "no": "20",
        "name": "Valid Parentheses",
        "diff": "Easy",
        "how": "Push openers; a closer must match the top; the stack must be empty at the end.",
        "premium": false,
        "slug": "valid-parentheses"
      },
      {
        "no": "496",
        "name": "Next Greater Element I",
        "diff": "Easy",
        "how": "Monotonic stack over nums2 into a value-to-next-greater map (safe because values are distinct); look up each nums1 element.",
        "premium": false,
        "slug": "next-greater-element-i"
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
        "no": "503",
        "name": "Next Greater Element II",
        "diff": "Med",
        "how": "Monotonic stack; loop the array twice (index mod n) for circularity.",
        "premium": false,
        "slug": "next-greater-element-ii"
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
      },
      {
        "no": "239",
        "name": "Sliding Window Maximum",
        "diff": "Hard",
        "how": "Monotonic deque: front is the current max; drop out-of-window indices.",
        "premium": false,
        "slug": "sliding-window-maximum"
      }
    ]
  },
  {
    "n": 7,
    "slug": "binary-search",
    "title": "Binary Search (including search on the answer)",
    "part": "Part I",
    "when": "sorted or rotated sorted data, a yes/no condition that flips once, or \"minimize the maximum\" or \"maximize the minimum\" (the smallest or largest value that still works).",
    "core": "halve the search space each step by testing a condition that tells you which half can be discarded (a monotonic yes/no condition in most problems; a sorted array is the common case). For optimization problems, binary search the answer value and check feasibility with a greedy pass or simulation.",
    "template": "lo, hi = 0, n  # answer in [lo, hi]\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if ok(mid):\n        hi = mid\n    else:\n        lo = mid + 1\nreturn lo",
    "complexity": "O(log n) for a sorted array; O(log(range) × cost of one check) when searching on the answer.",
    "visualization": "lo, mid, hi markers over a number line; shade the discarded half; for answer-search show the predicate as a green/red strip.",
    "problems": [
      {
        "no": "704",
        "name": "Binary Search",
        "diff": "Easy",
        "how": "Baseline exact-match loop (lo <= hi, mid ± 1), as in the first technique.",
        "premium": false,
        "slug": "binary-search"
      },
      {
        "no": "35",
        "name": "Search Insert Position",
        "diff": "Easy",
        "how": "First-true loop on indices: the first i with nums[i] >= target (lower bound), lo < hi with hi = mid.",
        "premium": false,
        "slug": "search-insert-position"
      },
      {
        "no": "74",
        "name": "Search a 2D Matrix",
        "diff": "Med",
        "how": "Treat the m x n matrix as a flattened sorted array of m*n items; item i is at row i // n, column i % n (n = columns).",
        "premium": false,
        "slug": "search-a-2d-matrix"
      },
      {
        "no": "34",
        "name": "Find First and Last Position of Element in Sorted Array",
        "diff": "Med",
        "how": "Run the first-true loop twice: first a[i] >= target (lower bound) and first a[i] > target (upper bound, minus one).",
        "premium": false,
        "slug": "find-first-and-last-position-of-element-in-sorted-array"
      },
      {
        "no": "33",
        "name": "Search in Rotated Sorted Array",
        "diff": "Med",
        "how": "One half around mid is always sorted; check whether the target lies in it and keep that half, else the other.",
        "premium": false,
        "slug": "search-in-rotated-sorted-array"
      },
      {
        "no": "153",
        "name": "Find Minimum in Rotated Sorted Array",
        "diff": "Med",
        "how": "First-true loop: if nums[mid] > nums[hi] the minimum is right of mid (lo = mid + 1), else hi = mid.",
        "premium": false,
        "slug": "find-minimum-in-rotated-sorted-array"
      },
      {
        "no": "162",
        "name": "Find Peak Element",
        "diff": "Med",
        "how": "No sorted order: compare nums[mid] with nums[mid + 1] and move toward the larger neighbor; a peak must exist on that side.",
        "premium": false,
        "slug": "find-peak-element"
      },
      {
        "no": "875",
        "name": "Koko Eating Bananas",
        "diff": "Med",
        "how": "Search on the answer, as in the second technique of the Binary Search lesson: speed k from 1 to max(piles), feasible if sum(ceil(p/k)) <= h; keep the smallest feasible k.",
        "premium": false,
        "slug": "koko-eating-bananas"
      },
      {
        "no": "1011",
        "name": "Capacity To Ship Packages Within D Days",
        "diff": "Med",
        "how": "Search capacity between max(weights) and sum(weights); greedy pass counts the days, feasible if days <= D.",
        "premium": false,
        "slug": "capacity-to-ship-packages-within-d-days"
      },
      {
        "no": "410",
        "name": "Split Array Largest Sum",
        "diff": "Hard",
        "how": "Search the largest allowed sum between max(nums) and sum(nums); greedy count of pieces, feasible if it is <= k.",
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
      }
    ]
  },
  {
    "n": 8,
    "slug": "sorting",
    "title": "Sorting, Divide & Conquer, Quickselect, Counting",
    "part": "Part I",
    "when": "ordering needed, k-th element, counting inversions, merging two sorted sequences.",
    "core": "divide, solve, combine (merge sort). Quickselect partitions around a pivot and recurses on one side only (average O(n), worst O(n^2)). Counting sort exploits a small range of non-negative integers and beats the n log n comparison bound.",
    "template": "import random\n\ndef select(a, k):             # k-th smallest, 0-indexed\n    pivot = random.choice(a)\n    lo = [x for x in a if x < pivot]\n    eq = [x for x in a if x == pivot]\n    hi = [x for x in a if x > pivot]\n    if k < len(lo):\n        return select(lo, k)\n    if k < len(lo) + len(eq):\n        return pivot\n    return select(hi, k - len(lo) - len(eq))",
    "complexity": "merge sort O(n log n) time, O(n) space; quickselect O(n) average, O(n^2) worst, O(1) space; counting O(n + k) time and space.",
    "visualization": "recursion tree for merge sort; pivot partition and shrinking range for quickselect; buckets and output for counting sort.",
    "problems": [
      {
        "no": "88",
        "name": "Merge Sorted Array",
        "diff": "Easy",
        "how": "The merge step on its own: two sorted arrays, write the larger front item from the back so nothing is overwritten.",
        "premium": false,
        "slug": "merge-sorted-array"
      },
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
        "no": "75",
        "name": "Sort Colors",
        "diff": "Med",
        "how": "Counting sort with k = 2 (count 0s, 1s, 2s, then rewrite), or a three-way partition in one pass.",
        "premium": false,
        "slug": "sort-colors"
      },
      {
        "no": "315",
        "name": "Count of Smaller Numbers After Self",
        "diff": "Hard",
        "how": "Merge sort carrying original indices: when writing left[i], add j (right items already taken) to its answer (or a BIT, §30).",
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
    "when": "pointer rewiring in singly linked lists: reverse, merge two sorted lists, delete the nth node from the end, done in place.",
    "core": "keep prev/cur/next while rewiring (save the next link before overwriting); use a dummy head to unify edge cases; use two pointers n apart for \"nth from the end\".",
    "template": "def reverse_list(head):\n    prev, cur = None, head\n    while cur:\n        cur.next, prev, cur = prev, cur, cur.next\n    return prev",
    "complexity": "Iterative reverse and remove-nth: O(n) time; merge: O(m + n) time; all O(1) extra space (a recursive version uses O(n) stack).",
    "visualization": "nodes as boxes with arrows; animate pointer reassignment step by step with named pointers.",
    "problems": [
      {
        "no": "206",
        "name": "Reverse Linked List",
        "diff": "Easy",
        "how": "Three-pointer rewiring (prev, cur, nxt); a recursive version costs O(n) stack.",
        "premium": false,
        "slug": "reverse-linked-list"
      },
      {
        "no": "21",
        "name": "Merge Two Sorted Lists",
        "diff": "Easy",
        "how": "Dummy head plus tail; attach the smaller front node each step, then hang the remainder.",
        "premium": false,
        "slug": "merge-two-sorted-lists"
      },
      {
        "no": "234",
        "name": "Palindrome Linked List",
        "diff": "Easy",
        "how": "Middle (fast/slow), reverse the second half with the reverse loop, compare both halves.",
        "premium": false,
        "slug": "palindrome-linked-list"
      },
      {
        "no": "203",
        "name": "Remove Linked List Elements",
        "diff": "Easy",
        "how": "Dummy head so removing the head is not a special case; unlink matching nodes with prev.next = cur.next.",
        "premium": false,
        "slug": "remove-linked-list-elements"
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
        "how": "Find the middle, reverse the second half, interleave (the interleave is not taught here).",
        "premium": false,
        "slug": "reorder-list"
      },
      {
        "no": "2",
        "name": "Add Two Numbers",
        "diff": "Med",
        "how": "Dummy head plus a carry; walk both lists at once, appending one digit node per step.",
        "premium": false,
        "slug": "add-two-numbers"
      },
      {
        "no": "25",
        "name": "Reverse Nodes in k-Group",
        "diff": "Hard",
        "how": "Apply the reverse loop to each segment of k and reconnect the borders.",
        "premium": false,
        "slug": "reverse-nodes-in-k-group"
      },
      {
        "no": "23",
        "name": "Merge k Sorted Lists",
        "diff": "Hard",
        "how": "Divide and conquer: merge lists pairwise with the LC 21 routine (the heap version is in the heap lesson).",
        "premium": false,
        "slug": "merge-k-sorted-lists"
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
    "complexity": "O(n) time. Space: O(h) for DFS (h = height), O(w) for BFS (w = widest level, about n/2 on a balanced tree).",
    "visualization": "tree with a call-stack panel; highlight pre/in/post-order visit order and show returned values bubbling up.",
    "problems": [
      {
        "no": "94",
        "name": "Binary Tree Inorder Traversal",
        "diff": "Easy",
        "how": "In-order DFS: left, node, right; recursion or an explicit stack (push the left spine, pop, go right).",
        "premium": false,
        "slug": "binary-tree-inorder-traversal"
      },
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
        "no": "111",
        "name": "Minimum Depth of Binary Tree",
        "diff": "Easy",
        "how": "BFS stops at the first leaf; or post-order 1 + min(l, r), taking the only child when one side is empty.",
        "premium": false,
        "slug": "minimum-depth-of-binary-tree"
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
        "no": "236",
        "name": "Lowest Common Ancestor of a Binary Tree",
        "diff": "Med",
        "how": "If p and q are found in different subtrees, the current node is the LCA.",
        "premium": false,
        "slug": "lowest-common-ancestor-of-a-binary-tree"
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
      }
    ]
  },
  {
    "n": 11,
    "slug": "binary-search-trees",
    "title": "Binary Search Trees",
    "part": "Part II",
    "when": "ordered data with insert and lookup; inorder traversal is sorted.",
    "core": "Every node in the left subtree < node < every node in the right subtree gives O(h) search and insert. Validity is about ranges, not just the parent comparison.",
    "template": "def valid(n, lo=-inf, hi=inf):\n    return not n or (lo < n.val < hi and valid(n.left, lo, n.val) and valid(n.right, n.val, hi))",
    "complexity": "O(h) per insert; O(n) traversal.",
    "visualization": "BST insert path highlighting; show inorder as a sorted ribbon.",
    "problems": [
      {
        "no": "108",
        "name": "Convert Sorted Array to Binary Search Tree",
        "diff": "Easy",
        "how": "Middle element as root, recursively; gives a height-balanced BST (the remedy for the sorted-insert chain).",
        "premium": false,
        "slug": "convert-sorted-array-to-binary-search-tree"
      },
      {
        "no": "701",
        "name": "Insert into a Binary Search Tree",
        "diff": "Med",
        "how": "Follow comparisons to a null spot, then attach the new node there (the insert technique).",
        "premium": false,
        "slug": "insert-into-a-binary-search-tree"
      },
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
        "how": "Iterative inorder, stop at the kth pop.",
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
    "template": "import heapq\nh = []\nfor x in nums:\n    heapq.heappush(h, x)\n    if len(h) > k: heapq.heappop(h)   # if len(nums) >= k, h[0] is the k-th largest",
    "complexity": "Top-K O(n log k); push and pop O(log n); peek O(1); heapify O(n); heap sort O(n log n); two-heap median O(log n) per value.",
    "visualization": "heap as a tree, with the array under it on the Top K and heapify techniques (the median technique shows two trees); sift-up and sift-down animation.",
    "problems": [
      {
        "no": "703",
        "name": "Kth Largest Element in a Stream",
        "diff": "Easy",
        "how": "Technique 1 on a stream: keep a min-heap of size k; after each add, pop while it holds more than k; the root is the answer.",
        "premium": false,
        "slug": "kth-largest-element-in-a-stream"
      },
      {
        "no": "1046",
        "name": "Last Stone Weight",
        "diff": "Easy",
        "how": "Max-heap by negation (Python heapq): pop the two heaviest stones, push the difference back; reading the max is peek, O(1).",
        "premium": false,
        "slug": "last-stone-weight"
      },
      {
        "no": "215",
        "name": "Kth Largest Element in an Array",
        "diff": "Med",
        "how": "Technique 1: size-k min-heap, the root is the k-th largest (or quickselect, average O(n)).",
        "premium": false,
        "slug": "kth-largest-element-in-an-array"
      },
      {
        "no": "347",
        "name": "Top K Frequent Elements",
        "diff": "Med",
        "how": "Count frequencies, then keep a size-k min-heap keyed by count (or bucket sort).",
        "premium": false,
        "slug": "top-k-frequent-elements"
      },
      {
        "no": "973",
        "name": "K Closest Points to Origin",
        "diff": "Med",
        "how": "Mirror of technique 1: a max-heap of size k by distance keeps the k smallest; evict the root when it holds more than k.",
        "premium": false,
        "slug": "k-closest-points-to-origin"
      },
      {
        "no": "621",
        "name": "Task Scheduler",
        "diff": "Med",
        "how": "Max-heap of remaining counts plus a cooldown queue (or the O(n) formula).",
        "premium": false,
        "slug": "task-scheduler"
      },
      {
        "no": "355",
        "name": "Design Twitter",
        "diff": "Med",
        "how": "k-way merge: heap of each followee latest tweet, pop the newest, push that user next one.",
        "premium": false,
        "slug": "design-twitter"
      },
      {
        "no": "253",
        "name": "Meeting Rooms II",
        "diff": "Med",
        "how": "Min-heap of end times; reuse a room if the earliest end is at most the new start.",
        "premium": true,
        "slug": "meeting-rooms-ii"
      },
      {
        "no": "295",
        "name": "Find Median from Data Stream",
        "diff": "Hard",
        "how": "Technique 3: max-heap lower half, min-heap upper half, sizes kept equal or lower one bigger.",
        "premium": false,
        "slug": "find-median-from-data-stream"
      },
      {
        "no": "23",
        "name": "Merge k Sorted Lists",
        "diff": "Hard",
        "how": "Heap of the current head of each list; pop the smallest, push its successor.",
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
    "when": "prefix search, dictionary of words, autocomplete, matching a pattern with . against many words. Keys can also be bits, not just letters (LC 421).",
    "core": "each node is a character; paths are prefixes; flag nodes that end words. Shared prefixes share nodes.",
    "template": "class Trie:\n    def __init__(self):\n        self.ch, self.end = {}, False\n    def insert(self, w):\n        n = self\n        for c in w:\n            n = n.ch.setdefault(c, Trie())\n        n.end = True\n    def _walk(self, s):\n        n = self\n        for c in s:\n            if c not in n.ch:\n                return None\n            n = n.ch[c]\n        return n\n    def search(self, w):\n        n = self._walk(w)\n        return n is not None and n.end\n    def startsWith(self, p):\n        return self._walk(p) is not None",
    "complexity": "O(L) per op, where L is the word length and child lookup is O(1); space O(total letters) nodes, the sum of word lengths, less when prefixes are shared.",
    "visualization": "growing tree as words are typed; highlight the path for a prefix query.",
    "problems": [
      {
        "no": "14",
        "name": "Longest Common Prefix",
        "diff": "Easy",
        "how": "Optional trie route: insert all strings, then walk down while a node has exactly one child and is not a word end. A column scan is simpler and needs no extra space.",
        "premium": false,
        "slug": "longest-common-prefix"
      },
      {
        "no": "208",
        "name": "Implement Trie (Prefix Tree)",
        "diff": "Med",
        "how": "Direct implementation: insert creates or reuses one edge per letter, search needs the end flag, startsWith only needs the walk to arrive.",
        "premium": false,
        "slug": "implement-trie-prefix-tree"
      },
      {
        "no": "211",
        "name": "Design Add and Search Words Data Structure",
        "diff": "Med",
        "how": "Trie plus DFS: a plain letter follows one edge, a dot tries each child and stops at the first success; at most 2 dots per query.",
        "premium": false,
        "slug": "design-add-and-search-words-data-structure"
      },
      {
        "no": "1268",
        "name": "Search Suggestions System",
        "diff": "Med",
        "how": "Walk the trie letter by letter and return the 3 lexicographically smallest words under each prefix (a sorted list plus binary search also works).",
        "premium": false,
        "slug": "search-suggestions-system"
      },
      {
        "no": "421",
        "name": "Maximum XOR of Two Numbers in an Array",
        "diff": "Med",
        "how": "Binary trie over the bits, most significant first: insert every number, then walk each one preferring the opposite bit at each level.",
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
    "when": "enumerate all subsets, combinations or placements; constraint satisfaction (permutations are not covered yet).",
    "core": "build a candidate incrementally, recurse, then undo the choice. Prune as soon as constraints fail.",
    "template": "def bt(path, start):\n    if done(path): res.append(path[:]); return\n    for i in range(start, n):\n        if skip(i): continue          # dedupe / prune\n        path.append(a[i]); bt(path, i + 1); path.pop()",
    "complexity": "exponential: about 2ⁿ nodes for subsets (O(n·2ⁿ) once each answer is copied); pruning cuts the real count.",
    "visualization": "decision tree growing and collapsing; show chosen and unchosen state, pruned branches in grey.",
    "problems": [
      {
        "no": "401",
        "name": "Binary Watch",
        "diff": "Easy",
        "how": "Choose which of the 10 LEDs are on with a start index (subsets of fixed size k), then keep the combinations that form a valid time.",
        "premium": false,
        "slug": "binary-watch"
      },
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
        "how": "Sort; skip a[i] == a[i−1] when i > start (a repeated value at the same loop level).",
        "premium": false,
        "slug": "subsets-ii"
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
        "how": "One level per digit; the choices are that digit's letters, so no start index, and the path is a string.",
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
    "title": "Graph Traversal: BFS and DFS",
    "part": "Part III",
    "when": "reachability, shortest path (fewest edges) in an unweighted graph, visiting every node, cycle and bipartite checks, word-graph search.",
    "core": "DFS goes deep (stack or recursion, keeping the current path); BFS goes by layers (queue), so first arrival is the shortest unweighted distance. Mark visited when you add a node to the queue or stack path.",
    "template": "q = deque([start]); dist = {start: 0}\nwhile q:\n    u = q.popleft()\n    for v in adj[u]:\n        if v not in dist:\n            dist[v] = dist[u] + 1; q.append(v)",
    "complexity": "Time O(V+E) for both. Space O(V): visited set plus the queue (up to a level) or the stack (up to the longest path).",
    "visualization": "graph with frontier coloring and a queue or stack lane; BFS rings expanding versus DFS snaking.",
    "problems": [
      {
        "no": "1971",
        "name": "Find if Path Exists in Graph",
        "diff": "Easy",
        "how": "Reachability: run BFS or DFS from source with a visited set and report whether destination was reached.",
        "premium": false,
        "slug": "find-if-path-exists-in-graph"
      },
      {
        "no": "133",
        "name": "Clone Graph",
        "diff": "Med",
        "how": "DFS or BFS plus a map old→new that doubles as the visited set, so cycles stop.",
        "premium": false,
        "slug": "clone-graph"
      },
      {
        "no": "785",
        "name": "Is Graph Bipartite?",
        "diff": "Med",
        "how": "BFS or DFS from every unvisited node: give each neighbour the opposite colour; meeting a neighbour of the same colour means no.",
        "premium": false,
        "slug": "is-graph-bipartite"
      },
      {
        "no": "261",
        "name": "Graph Valid Tree",
        "diff": "Med",
        "how": "A tree has exactly n−1 edges and is connected: check the edge count, then traverse from node 0 and confirm all n nodes are visited.",
        "premium": true,
        "slug": "graph-valid-tree"
      },
      {
        "no": "200",
        "name": "Number of Islands",
        "diff": "Med",
        "how": "Grid as a graph: cells are nodes, the 4 adjacent land cells are edges. Start a DFS or BFS at each unvisited land cell, marking cells seen, and count the starts.",
        "premium": false,
        "slug": "number-of-islands"
      },
      {
        "no": "695",
        "name": "Max Area of Island",
        "diff": "Med",
        "how": "Grid as a graph (cells are nodes, adjacent land cells are edges): DFS from each unvisited land cell, returning the number of cells reached; keep the maximum.",
        "premium": false,
        "slug": "max-area-of-island"
      },
      {
        "no": "1091",
        "name": "Shortest Path in Binary Matrix",
        "diff": "Med",
        "how": "Grid as a graph (open cells are nodes, the 8 neighbouring open cells are edges): BFS from the top-left cell; first arrival at the bottom-right is the answer.",
        "premium": false,
        "slug": "shortest-path-in-binary-matrix"
      },
      {
        "no": "127",
        "name": "Word Ladder",
        "diff": "Hard",
        "how": "BFS over words (nodes) joined when they differ by one letter; neighbours via wildcard buckets (h*t); first arrival at the end word gives the shortest ladder.",
        "premium": false,
        "slug": "word-ladder"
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
    "complexity": "O(V+E) time, O(V) extra space.",
    "visualization": "DAG with indegree badges counting down; nodes peel off layer by layer.",
    "problems": [
      {
        "no": "207",
        "name": "Course Schedule",
        "diff": "Med",
        "how": "Build edge b to a for each pair [a, b] (b comes first, the reverse of the pair order). Cycle detection: if Kahn orders fewer than n courses, there is a cycle.",
        "premium": false,
        "slug": "course-schedule"
      },
      {
        "no": "210",
        "name": "Course Schedule II",
        "diff": "Med",
        "how": "Same graph as 207 (edge b to a for each [a, b]); return the Kahn order, any valid order is accepted. Return [] if a cycle blocks it.",
        "premium": false,
        "slug": "course-schedule-ii"
      },
      {
        "no": "802",
        "name": "Find Eventual Safe States",
        "diff": "Med",
        "how": "Reverse every edge, then run Kahn from the sinks; nodes that get ordered are safe. Or use DFS colouring (gray on the path means a cycle): the only row for the DFS technique.",
        "premium": false,
        "slug": "find-eventual-safe-states"
      },
      {
        "no": "2115",
        "name": "Find All Possible Recipes from Given Supplies",
        "diff": "Med",
        "how": "Edge from each ingredient to the recipe that needs it; start Kahn from the supplies (in-degree counts missing ingredients) and collect the recipes that get ordered.",
        "premium": false,
        "slug": "find-all-possible-recipes-from-given-supplies"
      },
      {
        "no": "310",
        "name": "Minimum Height Trees",
        "diff": "Med",
        "how": "Not a topological sort: the tree is undirected, so there are no arrows. The same peeling idea works with degree 1 as the ready test: remove all leaves layer by layer until 1 or 2 nodes remain.",
        "premium": false,
        "slug": "minimum-height-trees"
      },
      {
        "no": "1136",
        "name": "Parallel Courses",
        "diff": "Med",
        "how": "Number of Kahn rounds (queue layers) equals the longest chain; fewer than n nodes ordered means -1.",
        "premium": true,
        "slug": "parallel-courses"
      },
      {
        "no": "269",
        "name": "Alien Dictionary",
        "diff": "Hard",
        "how": "Edges from the first differing char of adjacent words, then topo-sort the letters; handle the invalid-prefix case (a longer word before its own prefix).",
        "premium": true,
        "slug": "alien-dictionary"
      }
    ]
  },
  {
    "n": 17,
    "slug": "union-find",
    "title": "Union-Find (Disjoint Set Union)",
    "part": "Part III",
    "when": "dynamic connectivity, grouping, cycle detection in undirected graphs, Kruskal's MST.",
    "core": "a forest of parent pointers (a disjoint set union, DSU); find with path compression (this lesson uses path halving) and union by rank or size give amortized O(α(n)) per operation.",
    "template": "def find(x):\n    while p[x] != x:\n        p[x] = p[p[x]]; x = p[x]\n    return x\ndef union(a, b):\n    ra, rb = find(a), find(b)\n    if ra == rb: return False\n    if rank[ra] < rank[rb]: ra, rb = rb, ra\n    p[rb] = ra\n    if rank[ra] == rank[rb]: rank[ra] += 1\n    return True",
    "complexity": "amortized O(α(n)) per operation, where α is the inverse Ackermann function (below 5 in practice); this needs path compression (or halving) AND union by rank or size. Compression alone is O(log n) amortized.",
    "visualization": "sets as trees; the demo always uses union by rank and path halving, and counters show hops climbed and shortcuts made.",
    "problems": [
      {
        "no": "1971",
        "name": "Find if Path Exists in Graph",
        "diff": "Easy",
        "how": "Union every edge, then check that find(source) == find(destination). Plain connectivity.",
        "premium": false,
        "slug": "find-if-path-exists-in-graph"
      },
      {
        "no": "547",
        "name": "Number of Provinces",
        "diff": "Med",
        "how": "Union friends; count roots. (DFS also works; union-find wins when links arrive one at a time.)",
        "premium": false,
        "slug": "number-of-provinces"
      },
      {
        "no": "684",
        "name": "Redundant Connection",
        "diff": "Med",
        "how": "The first edge whose endpoints already share a root closes the cycle (undirected graph).",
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
        "no": "1584",
        "name": "Min Cost to Connect All Points",
        "diff": "Med",
        "how": "Kruskal: sort all pairs by distance, union until one set remains (Prim also works; see the minimum-spanning-tree lesson).",
        "premium": false,
        "slug": "min-cost-to-connect-all-points"
      },
      {
        "no": "305",
        "name": "Number of Islands II",
        "diff": "Hard",
        "how": "Online union as land cells are added; the count changes with each add.",
        "premium": true,
        "slug": "number-of-islands-ii"
      }
    ]
  },
  {
    "n": 18,
    "slug": "shortest-paths",
    "title": "Shortest Paths (Dijkstra, Bellman-Ford, 0-1 BFS)",
    "part": "Part III",
    "when": "weighted graphs; minimum cost, time or effort; at most K edges (Bellman-Ford on a copy of the previous round); negative weights; weights only 0 and 1.",
    "core": "Dijkstra greedily finalizes the closest unvisited node with a min-heap (non-negative weights; lazy deletion of stale entries). Bellman-Ford relaxes all edges V−1 times (handles negatives; \"at most K stops\" needs a copy of the previous round). 0-1 BFS uses a deque for weights 0 and 1. Floyd–Warshall is not taught here.",
    "template": "dist = {s: 0}; h = [(0, s)]\nwhile h:\n    d, u = heappop(h)\n    if d > dist[u]: continue\n    for v, w in adj[u]:\n        if d + w < dist.get(v, inf):\n            dist[v] = d + w; heappush(h, (d + w, v))\nreturn dist",
    "complexity": "V = nodes, E = roads. Dijkstra O((V+E) log V) with a heap, O(V²) with an array; Bellman-Ford O(VE); 0-1 BFS O(V+E).",
    "visualization": "weighted graph with a priority-queue panel and distance labels updating on relaxation; Bellman-Ford edge-list rounds; 0-1 BFS deque.",
    "problems": [
      {
        "no": "743",
        "name": "Network Delay Time",
        "diff": "Med",
        "how": "Dijkstra from the source on the times edges; answer is the max distance, or -1 if some node is unreachable.",
        "premium": false,
        "slug": "network-delay-time"
      },
      {
        "no": "1631",
        "name": "Path With Minimum Effort",
        "diff": "Med",
        "how": "Dijkstra where the cost of a path is its max edge difference (minimax); the loop works because that cost never decreases along a path.",
        "premium": false,
        "slug": "path-with-minimum-effort"
      },
      {
        "no": "1514",
        "name": "Path with Maximum Probability",
        "diff": "Med",
        "how": "Dijkstra on max-product (max-heap or negative log); probabilities are at most 1, so the value never rises along a path.",
        "premium": false,
        "slug": "path-with-maximum-probability"
      },
      {
        "no": "505",
        "name": "The Maze II",
        "diff": "Med",
        "how": "Dijkstra where each edge is a roll until a wall; cost is the number of cells rolled.",
        "premium": true,
        "slug": "the-maze-ii"
      },
      {
        "no": "787",
        "name": "Cheapest Flights Within K Stops",
        "diff": "Med",
        "how": "Bellman-Ford for K+1 rounds relaxing from a copy of the previous round (the in-place panel here would let a round use more edges), or BFS with (node, stops) state.",
        "premium": false,
        "slug": "cheapest-flights-within-k-stops"
      },
      {
        "no": "1334",
        "name": "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
        "diff": "Med",
        "how": "Run Dijkstra from every node (Floyd–Warshall also works but is not taught here) and count nodes within the threshold.",
        "premium": false,
        "slug": "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance"
      },
      {
        "no": "778",
        "name": "Swim in Rising Water",
        "diff": "Hard",
        "how": "Dijkstra minimizing the max cell elevation on the path (or binary search plus BFS or DSU).",
        "premium": false,
        "slug": "swim-in-rising-water"
      },
      {
        "no": "1368",
        "name": "Minimum Cost to Make at Least One Valid Path in a Grid",
        "diff": "Hard",
        "how": "0-1 BFS on grid cells: following the arrow costs 0 (front of the deque), changing it costs 1 (back); read dist at the bottom-right cell.",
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
    "complexity": "Kruskal O(E log E) with path halving and union by size; Prim O(E log V) with a heap, O(V^2) without one.",
    "visualization": "edges sorted at the side; accepted edges turn dark blue, rejected (cycle) edges fade to dashed grey; Prim's heap edges stay lighter blue until popped.",
    "problems": [
      {
        "no": "1584",
        "name": "Min Cost to Connect All Points",
        "diff": "Med",
        "how": "Every pair of points is an edge with weight |dx|+|dy|, so E is about n^2/2: build the edges and run Kruskal, or use Prim without a heap in O(n^2), keeping the cheapest known distance to the tree for each point (the dense-graph variant mentioned in the lesson).",
        "premium": false,
        "slug": "min-cost-to-connect-all-points"
      },
      {
        "no": "1135",
        "name": "Connecting Cities With Minimum Cost",
        "diff": "Med",
        "how": "Direct Kruskal over the connection list; if fewer than n-1 edges are kept the cities are not connected, return -1 (the same check as the lesson's panel). Premium.",
        "premium": true,
        "slug": "connecting-cities-with-minimum-cost"
      },
      {
        "no": "1489",
        "name": "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
        "diff": "Hard",
        "how": "Compute the MST weight with Kruskal, then re-run it once excluding each edge (critical if the weight grows) and once forcing it in (pseudo-critical if the weight is unchanged); relies on the equal-weight behaviour.",
        "premium": false,
        "slug": "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree"
      },
      {
        "no": "1168",
        "name": "Optimize Water Distribution in a Village",
        "diff": "Hard",
        "how": "Add a virtual node 0 joined to each house by an edge of that house's well cost, then take the MST of the pipes plus wells with Kruskal or Prim. Premium.",
        "premium": true,
        "slug": "optimize-water-distribution-in-a-village"
      }
    ]
  },
  {
    "n": 20,
    "slug": "advanced-graphs",
    "title": "Advanced Graph Algorithms (Bridges, Euler Paths)",
    "part": "Part III",
    "when": "critical links (bridges), and using every edge exactly once (Euler paths, itineraries).",
    "core": "Tarjan low-link bridges — low[u] is the earliest discovery time reachable; edge (u, v) is a bridge if low[v] > disc[u]. Hierholzer — DFS, append nodes post-order, reverse to get the Euler path (check the in/out counts first).",
    "template": "def dfs(u, parent):\n    disc[u] = low[u] = next(timer)\n    for v in adj[u]:\n        if v == parent: continue\n        if v in disc: low[u] = min(low[u], disc[v])\n        else:\n            dfs(v, u); low[u] = min(low[u], low[v])\n            if low[v] > disc[u]: bridges.append((u, v))",
    "complexity": "Bridges: O(V+E). Hierholzer: O(E), or O(E log E) with the sort for smallest-first order.",
    "visualization": "DFS tree with back edges drawn dashed orange; show disc and low numbers and mark bridges as dotted dark-orange lines. Euler technique: tickets as directed edges, call stack and the route built backwards.",
    "problems": [
      {
        "no": "1192",
        "name": "Critical Connections in a Network",
        "diff": "Hard",
        "how": "Build adj both ways, DFS with disc/low from node 0, return each tree edge (u, v) with low[v] > disc[u].",
        "premium": false,
        "slug": "critical-connections-in-a-network"
      },
      {
        "no": "332",
        "name": "Reconstruct Itinerary",
        "diff": "Hard",
        "how": "Hierholzer: sort tickets so pop() gives the smallest destination, run from JFK, reverse the post-order route.",
        "premium": false,
        "slug": "reconstruct-itinerary"
      },
      {
        "no": "2097",
        "name": "Valid Arrangement of Pairs",
        "diff": "Hard",
        "how": "Out-degree minus in-degree = 1 marks the start (any node if all equal); run Hierholzer from it and return consecutive pairs of the reversed route.",
        "premium": false,
        "slug": "valid-arrangement-of-pairs"
      }
    ]
  },
  {
    "n": 21,
    "slug": "dp-1d",
    "title": "DP — 1D / Linear",
    "part": "Part IV",
    "when": "maximum or minimum along a sequence where the answer at i depends on earlier answers.",
    "core": "dp[i] is the best value for the first i items, or for the chain ending at i (LIS), or for amount i (coin change). With a fixed look-back of 1–2 cells (House Robber) two variables replace the table, O(1) space; LIS and coin change read many earlier cells and keep the table.",
    "template": "a, b = 0, 0                    # House Robber\nfor x in nums:\n    a, b = b, max(b, a + x)\nreturn b",
    "complexity": "House Robber O(n) time (O(1) space with two variables); Coin Change O(amount × coins) time, O(amount) space; LIS O(n²) time, O(n) space (O(n log n) with binary search).",
    "visualization": "a dp array filling left to right; the cells the current one reads are tinted (no arrows).",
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
        "how": "dp[i] = cost[i] + min(dp[i−1], dp[i−2]); the answer is min(dp[n−1], dp[n−2]).",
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
        "how": "Circular: run twice, excluding the first, then the last (a single house is its own answer).",
        "premium": false,
        "slug": "house-robber-ii"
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
    "when": "two sequences to compare (edit distance, LCS), or a right/down grid with a cheapest route.",
    "core": "dp[i][j] over prefixes of both inputs (or cell coordinates). The transition looks at match or mismatch and the neighbors (i−1, j), (i, j−1), (i−1, j−1); backtrack to rebuild the answer.",
    "template": "for i in range(1, m+1):\n    for j in range(1, n+1):\n        dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])",
    "complexity": "O(mn) time and O(mn) space.",
    "visualization": "2D table with highlighted dependency cells; backtrack the path to reconstruct the answer.",
    "problems": [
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
        "no": "64",
        "name": "Minimum Path Sum",
        "diff": "Med",
        "how": "grid value plus min(up, left).",
        "premium": false,
        "slug": "minimum-path-sum"
      },
      {
        "no": "97",
        "name": "Interleaving String",
        "diff": "Med",
        "how": "dp[i][j]: can the first i of s1 and j of s2 form s3[:i+j]; same prefix-pair table, boolean cells.",
        "premium": false,
        "slug": "interleaving-string"
      },
      {
        "no": "221",
        "name": "Maximal Square",
        "diff": "Med",
        "how": "1 + min(up, left, diagonal) for 1-cells: the cell holds the side of the largest square ending there.",
        "premium": false,
        "slug": "maximal-square"
      },
      {
        "no": "115",
        "name": "Distinct Subsequences",
        "diff": "Hard",
        "how": "dp[i][j] = ways to form t[:j] from s[:i]: skip s[i-1] (dp[i-1][j]), plus dp[i-1][j-1] when s[i-1] == t[j-1]; counts add instead of taking max.",
        "premium": false,
        "slug": "distinct-subsequences"
      }
    ]
  },
  {
    "n": 23,
    "slug": "dp-knapsack-family",
    "title": "DP — Subset Sum & Coin Change (Knapsack Style)",
    "part": "Part IV",
    "when": "reach an exact total with items used once or reused: subset sum (yes/no), fewest coins, counting combinations; counting ordered sequences is the pitfall loop order.",
    "core": "Subset sum is a boolean 0/1 knapsack: sweep the totals downward so each item is used once; reusable coins sweep upward. Items outer counts combinations; target outer counts ordered sequences.",
    "template": "dp = [False]*(T+1); dp[0] = True          # subset sum (0/1)\nfor x in nums:\n    for t in range(T, x-1, -1):\n        dp[t] = dp[t] or dp[t-x]",
    "complexity": "O(n·T) time, O(T) space (T = goal total; pseudo-polynomial).",
    "visualization": "a row of totals 0..T with items processed one at a time; cells flip to true, shrink to a smaller coin count, or add up ways.",
    "problems": [
      {
        "no": "416",
        "name": "Partition Equal Subset Sum",
        "diff": "Med",
        "how": "0/1 subset sum to total/2 (odd total: answer is false at once).",
        "premium": false,
        "slug": "partition-equal-subset-sum"
      },
      {
        "no": "322",
        "name": "Coin Change",
        "diff": "Med",
        "how": "Unbounded minimum count: sweep upward, dp[t] = min(dp[t], dp[t - c] + 1).",
        "premium": false,
        "slug": "coin-change"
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
        "how": "Count ordered sequences (amount outer loop, items inner).",
        "premium": false,
        "slug": "combination-sum-iv"
      },
      {
        "no": "494",
        "name": "Target Sum",
        "diff": "Med",
        "how": "With P the subset taking +, P = (total + target) / 2. If that is not a whole number or |target| > total the answer is 0; otherwise count subsets summing to P with a downward sweep.",
        "premium": false,
        "slug": "target-sum"
      },
      {
        "no": "474",
        "name": "Ones and Zeroes",
        "diff": "Med",
        "how": "Same downward 0/1 sweep with two capacities (zeros and ones budgets); maximises the count.",
        "premium": false,
        "slug": "ones-and-zeroes"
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
        "how": "Two-constraint 0/1 sweep (people, profit capped at minProfit), counting ways.",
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
    "core": "one value per state: each day is computed from yesterday's values (cooldown technique, assigned together) or updated in order in place (two-transaction technique).",
    "template": "hold, sold, rest = -inf, 0, 0           # cooldown variant\nfor p in prices:\n    hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)\nreturn max(sold, rest)",
    "complexity": "O(n) time and O(1) space for a fixed number of states (both techniques); with at most k transactions it is O(nk) time and O(k) space, and when k >= n/2 it is the unlimited case.",
    "visualization": "a table of best profit per state per day, with a list of the arrows (transitions) between states; the arrow used by the current step is highlighted.",
    "problems": [
      {
        "no": "121",
        "name": "Best Time to Buy and Sell Stock",
        "diff": "Easy",
        "how": "The same state-machine idea with fewer states: one transaction is buy1 and sell1 only (best cash while holding, best cash after selling); equivalently track the min price so far.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock"
      },
      {
        "no": "309",
        "name": "Best Time to Buy and Sell Stock with Cooldown",
        "diff": "Med",
        "how": "Three states: hold, sold, rest; buy only from rest, assign all three from yesterday's values.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-with-cooldown"
      },
      {
        "no": "122",
        "name": "Best Time to Buy and Sell Stock II",
        "diff": "Med",
        "how": "The same idea with fewer states (no cooldown): hold and free, buying and selling any number of times; equals the sum of positive daily gains.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-ii"
      },
      {
        "no": "714",
        "name": "Best Time to Buy and Sell Stock with Transaction Fee",
        "diff": "Med",
        "how": "The same two-state hold/free machine with one more cost: subtract the fee when selling (charging it on the buy gives the same answer).",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-with-transaction-fee"
      },
      {
        "no": "123",
        "name": "Best Time to Buy and Sell Stock III",
        "diff": "Hard",
        "how": "Four states buy1, sell1, buy2, sell2, updated in order in place; answer sell2.",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-iii"
      },
      {
        "no": "188",
        "name": "Best Time to Buy and Sell Stock IV",
        "diff": "Hard",
        "how": "The same idea with more states: a buy and sell pair for each of k transactions, O(nk) time; if k >= n/2 it is the unlimited case (LC 122).",
        "premium": false,
        "slug": "best-time-to-buy-and-sell-stock-iv"
      },
      {
        "no": "801",
        "name": "Minimum Swaps To Make Sequences Increasing",
        "diff": "Hard",
        "how": "Two states per index (kept or swapped), each computed from the previous index's two states.",
        "premium": false,
        "slug": "minimum-swaps-to-make-sequences-increasing"
      }
    ]
  },
  {
    "n": 25,
    "slug": "dp-intervals-bitmask",
    "title": "DP — Intervals, Bitmask & Tree",
    "part": "Part IV",
    "when": "interval DP for the best way to split or merge a segment; bitmask when n ≤ ~20 with the state being which items are used; tree DP when answers depend on child subtrees.",
    "core": "interval — dp[l][r] is the best over a split point k. Bitmask — the state is a set of used items as an integer (TSP also tracks the last city). Tree — return a tuple of states per node.",
    "template": "for length in range(2, n):\n    for l in range(n - length):\n        r = l + length\n        for k in range(l + 1, r):\n            dp[l][r] = best(dp[l][r], dp[l][k] + v[l] * v[k] * v[r] + dp[k][r])",
    "complexity": "interval O(n³) time, O(n²) space; bitmask TSP O(2ⁿ·n²) time, O(2ⁿ·n) space; tree O(n).",
    "visualization": "square table for interval DP and for the bitmask (visited set by last city); bit display for subsets; tree with (rob, skip) pairs at nodes.",
    "problems": [
      {
        "no": "516",
        "name": "Longest Palindromic Subsequence",
        "diff": "Med",
        "how": "Interval DP on (l, r): equal ends add 2 to dp[l+1][r-1], else max of dropping either end (or LCS of s and its reverse).",
        "premium": false,
        "slug": "longest-palindromic-subsequence"
      },
      {
        "no": "5",
        "name": "Longest Palindromic Substring",
        "diff": "Med",
        "how": "Interval DP: dp[l][r] = s[l] == s[r] and dp[l+1][r-1]; expanding around each center is the usual faster answer.",
        "premium": false,
        "slug": "longest-palindromic-substring"
      },
      {
        "no": "1039",
        "name": "Minimum Score Triangulation of Polygon",
        "diff": "Med",
        "how": "Interval DP: for edge (l, r) pick the apex k of the triangle, cost v[l]*v[k]*v[r] + dp[l][k] + dp[k][r]; same split as the Burst Balloons technique.",
        "premium": false,
        "slug": "minimum-score-triangulation-of-polygon"
      },
      {
        "no": "464",
        "name": "Can I Win",
        "diff": "Med",
        "how": "Bitmask DP: the mask of used numbers is the state; memoize whether the player to move wins.",
        "premium": false,
        "slug": "can-i-win"
      },
      {
        "no": "698",
        "name": "Partition to K Equal Sum Subsets",
        "diff": "Med",
        "how": "Bitmask DP: dp[mask] = sum of the numbers used so far modulo target, so the next number must fit the current bucket; or backtracking.",
        "premium": false,
        "slug": "partition-to-k-equal-sum-subsets"
      },
      {
        "no": "337",
        "name": "House Robber III",
        "diff": "Med",
        "how": "The tree technique: return (rob, skip) per node, rob = val + children's skips, skip = sum of children's best.",
        "premium": false,
        "slug": "house-robber-iii"
      },
      {
        "no": "312",
        "name": "Burst Balloons",
        "diff": "Hard",
        "how": "The interval technique: pick the last balloon k in (l, r), so the two sides are independent subproblems.",
        "premium": false,
        "slug": "burst-balloons"
      },
      {
        "no": "664",
        "name": "Strange Printer",
        "diff": "Hard",
        "how": "Interval DP on (l, r): print s[l] alone, or merge its print with a later k where s[k] == s[l].",
        "premium": false,
        "slug": "strange-printer"
      },
      {
        "no": "847",
        "name": "Shortest Path Visiting All Nodes",
        "diff": "Hard",
        "how": "BFS over (mask, node) states: the same mask-and-last-node state as the TSP technique, with the shortest path as the cost.",
        "premium": false,
        "slug": "shortest-path-visiting-all-nodes"
      },
      {
        "no": "1125",
        "name": "Smallest Sufficient Team",
        "diff": "Hard",
        "how": "Bitmask DP: the mask is the set of skills covered; dp[mask] = smallest team reaching it.",
        "premium": false,
        "slug": "smallest-sufficient-team"
      },
      {
        "no": "943",
        "name": "Find the Shortest Superstring",
        "diff": "Hard",
        "how": "TSP-style bitmask DP over words: state (set of words used, last word), cost is word length minus overlap; same state as the TSP technique.",
        "premium": false,
        "slug": "find-the-shortest-superstring"
      },
      {
        "no": "968",
        "name": "Binary Tree Cameras",
        "diff": "Hard",
        "how": "Tree DP returning 3 states per node (has camera, covered without camera, needs cover), or greedy post-order.",
        "premium": false,
        "slug": "binary-tree-cameras"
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
    "template": "intervals.sort(key=lambda x: x[1])      # earliest end first\nend, keep = float('-inf'), 0\nfor s, e in intervals:\n    if s >= end: keep += 1; end = e     # LC 435 tie rule; LC 452 needs s > end",
    "complexity": "O(n log n) with a sort (activity selection); O(n) time, O(1) extra space for the single passes (Jump Game, Gas Station).",
    "visualization": "intervals on a timeline; chosen ones highlighted, conflicting ones struck through.",
    "problems": [
      {
        "no": "455",
        "name": "Assign Cookies",
        "diff": "Easy",
        "how": "Sort children by greed and cookies by size; give each child the smallest cookie that satisfies them, two pointers.",
        "premium": false,
        "slug": "assign-cookies"
      },
      {
        "no": "860",
        "name": "Lemonade Change",
        "diff": "Easy",
        "how": "Track 5 and 10 bills; for a 20 bill always give 10+5 first (keeps the more flexible 5s), else 5+5+5.",
        "premium": false,
        "slug": "lemonade-change"
      },
      {
        "no": "435",
        "name": "Non-overlapping Intervals",
        "diff": "Med",
        "how": "Sort by end; keep an interval when start >= last end (touching is allowed); answer is n minus kept.",
        "premium": false,
        "slug": "non-overlapping-intervals"
      },
      {
        "no": "452",
        "name": "Minimum Number of Arrows to Burst Balloons",
        "diff": "Med",
        "how": "Sort by end; start a new arrow when start > arrow position (balloons that touch share an arrow, the opposite tie rule from LC 435).",
        "premium": false,
        "slug": "minimum-number-of-arrows-to-burst-balloons"
      },
      {
        "no": "55",
        "name": "Jump Game",
        "diff": "Med",
        "how": "Track the furthest reachable index; stranded when i > reach.",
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
        "how": "Restart at i+1 whenever the running tank goes below 0; the answer exists only if total gas >= total cost.",
        "premium": false,
        "slug": "gas-station"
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
        "no": "846",
        "name": "Hand of Straights",
        "diff": "Med",
        "how": "Always start from the smallest remaining card.",
        "premium": false,
        "slug": "hand-of-straights"
      },
      {
        "no": "621",
        "name": "Task Scheduler",
        "diff": "Med",
        "how": "The most frequent task dictates idle slots: answer = max(len(tasks), (maxFreq-1)*(n+1) + number of tasks with maxFreq).",
        "premium": false,
        "slug": "task-scheduler"
      },
      {
        "no": "1029",
        "name": "Two City Scheduling",
        "diff": "Med",
        "how": "Sort by costA - costB; send the first half to A.",
        "premium": false,
        "slug": "two-city-scheduling"
      },
      {
        "no": "678",
        "name": "Valid Parenthesis String",
        "diff": "Med",
        "how": "Track the range [lo, hi] of possible open counts.",
        "premium": false,
        "slug": "valid-parenthesis-string"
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
    "template": "intervals = sorted(intervals)\nout = [list(intervals[0])] if intervals else []\nfor s, e in intervals[1:]:\n    if s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)\n    else: out.append([s, e])",
    "complexity": "O(n log n) time with the sort (Insert Interval: O(n)); O(n) extra space.",
    "visualization": "horizontal bars on a timeline; a sweep line moving across with a live counter.",
    "problems": [
      {
        "no": "252",
        "name": "Meeting Rooms",
        "diff": "Easy",
        "how": "Sort by start, then check neighbours: if intervals[i][0] < intervals[i-1][1] two meetings overlap (strict, since [1,3] and [3,5] do not conflict), so return false.",
        "premium": true,
        "slug": "meeting-rooms"
      },
      {
        "no": "2848",
        "name": "Points That Intersect With Cars",
        "diff": "Easy",
        "how": "Cars are closed ranges [start, end]. Sort by start and merge with s <= end, then add end - start + 1 for each merged run (or sweep +1/-1 events).",
        "premium": false,
        "slug": "points-that-intersect-with-cars"
      },
      {
        "no": "56",
        "name": "Merge Intervals",
        "diff": "Med",
        "how": "Sort by start, keep an open run, and extend its end with max(end, e) while the next start is <= the run's end; otherwise start a new run.",
        "premium": false,
        "slug": "merge-intervals"
      },
      {
        "no": "57",
        "name": "Insert Interval",
        "diff": "Med",
        "how": "One pass, no sort: copy intervals ending before the new one, fold in those starting at or before its end (min start, max end), append it, copy the rest.",
        "premium": false,
        "slug": "insert-interval"
      },
      {
        "no": "253",
        "name": "Meeting Rooms II",
        "diff": "Med",
        "how": "Turn each meeting into +1/-1 events, sort by time with -1 first at ties, and track the running count; the peak is the answer.",
        "premium": true,
        "slug": "meeting-rooms-ii"
      },
      {
        "no": "1288",
        "name": "Remove Covered Intervals",
        "diff": "Med",
        "how": "Sort by start (larger end first on ties), keep the largest end seen so far, and count an interval as covered when its end is <= that maximum.",
        "premium": false,
        "slug": "remove-covered-intervals"
      },
      {
        "no": "986",
        "name": "Interval List Intersections",
        "diff": "Med",
        "how": "Two pointers on two sorted lists: the overlap is [max(starts), min(ends)] if non-empty (closed ranges, so touching counts); advance the list whose interval ends first.",
        "premium": false,
        "slug": "interval-list-intersections"
      },
      {
        "no": "731",
        "name": "My Calendar II",
        "diff": "Med",
        "how": "After adding a booking, sweep the sorted +1/-1 boundary events (or keep booked and double-booked lists); reject the booking if the live count ever reaches 3. Bookings are half-open [s, e).",
        "premium": false,
        "slug": "my-calendar-ii"
      }
    ]
  },
  {
    "n": 28,
    "slug": "bit-manipulation",
    "title": "Bit Manipulation",
    "part": "Part V",
    "when": "uniqueness tricks (every value twice except one), counting set bits, power-of-two checks, subsets via masks, XOR properties.",
    "core": "x ^ x = 0; x & (x−1) clears the lowest set bit; x & −x isolates it; shifting left by k multiplies by 2^k, shifting right by k floor-divides by 2^k (Python: ~x = −x−1, mask with 0xFFFFFFFF for 32-bit).",
    "template": "res = 0\nfor x in nums: res ^= x            # Single Number\ndef popcount(x):\n    c = 0\n    while x: x &= x - 1; c += 1\n    return c",
    "complexity": "O(n) single number; O(set bits) popcount; O(n * 2^n) subsets.",
    "visualization": "binary cells flipping: XOR in Single Number, AND with x−1 in Count 1 bits, mask bits selecting items in Subsets.",
    "problems": [
      {
        "no": "136",
        "name": "Single Number",
        "diff": "Easy",
        "how": "XOR cancels pairs: x ^ x = 0, so XOR of all values leaves the lonely one.",
        "premium": false,
        "slug": "single-number"
      },
      {
        "no": "191",
        "name": "Number of 1 Bits",
        "diff": "Easy",
        "how": "Kernighan's loop: x &= x - 1 clears the lowest set bit, count the rounds.",
        "premium": false,
        "slug": "number-of-1-bits"
      },
      {
        "no": "231",
        "name": "Power of Two",
        "diff": "Easy",
        "how": "A power of two has exactly one 1 bit: n > 0 and n & (n - 1) == 0.",
        "premium": false,
        "slug": "power-of-two"
      },
      {
        "no": "338",
        "name": "Counting Bits",
        "diff": "Easy",
        "how": "dp[i] = dp[i >> 1] + (i & 1): drop the last bit, add it back.",
        "premium": false,
        "slug": "counting-bits"
      },
      {
        "no": "268",
        "name": "Missing Number",
        "diff": "Easy",
        "how": "XOR all indices 0..n with all values; pairs cancel and the missing number is left.",
        "premium": false,
        "slug": "missing-number"
      },
      {
        "no": "190",
        "name": "Reverse Bits",
        "diff": "Easy",
        "how": "Shift out the lowest bit and shift it into the result, 32 times.",
        "premium": false,
        "slug": "reverse-bits"
      },
      {
        "no": "137",
        "name": "Single Number II",
        "diff": "Med",
        "how": "XOR fails for triples: count each bit position mod 3 and rebuild the value (in Python, convert bit 31 back to negative).",
        "premium": false,
        "slug": "single-number-ii"
      },
      {
        "no": "260",
        "name": "Single Number III",
        "diff": "Med",
        "how": "XOR all gives a ^ b; split the numbers by the lowest set bit x & -x, then XOR each group.",
        "premium": false,
        "slug": "single-number-iii"
      },
      {
        "no": "78",
        "name": "Subsets",
        "diff": "Med",
        "how": "Here by counting masks 0..2^n-1, bit i means include a[i]; the Backtracking lesson builds the same subsets recursively.",
        "premium": false,
        "slug": "subsets"
      },
      {
        "no": "371",
        "name": "Sum of Two Integers",
        "diff": "Med",
        "how": "XOR is the sum without carry, (a & b) << 1 is the carry; loop until carry is 0. Python needs & 0xFFFFFFFF on each step or it never ends for negatives.",
        "premium": false,
        "slug": "sum-of-two-integers"
      },
      {
        "no": "201",
        "name": "Bitwise AND of Numbers Range",
        "diff": "Med",
        "how": "The result is the common binary prefix of left and right: shift both right until equal, then shift back.",
        "premium": false,
        "slug": "bitwise-and-of-numbers-range"
      },
      {
        "no": "421",
        "name": "Maximum XOR of Two Numbers in an Array",
        "diff": "Med",
        "how": "Choose the answer bit by bit from the top; a trie or a set of prefixes tells whether the opposite bit exists.",
        "premium": false,
        "slug": "maximum-xor-of-two-numbers-in-an-array"
      }
    ]
  },
  {
    "n": 29,
    "slug": "math-matrix",
    "title": "Matrix Manipulation (Rotate, Spiral, Set Zeroes)",
    "part": "Part V",
    "when": "the grid must be changed in place or walked in a pattern: rotating or transposing an image, reading cells in a spiral or layer by layer, zeroing whole rows and columns from a few special cells.",
    "core": "in-place matrix tricks: transpose then reverse each row for a clockwise turn, four shrinking bounds with two guards for spirals, first row and column as markers with two flags for set zeroes.",
    "template": "def rotate(m):\n    n = len(m)\n    for i in range(n):\n        for j in range(i + 1, n):\n            m[i][j], m[j][i] = m[j][i], m[i][j]\n    for row in m:\n        row.reverse()\n    return m",
    "complexity": "O(m * n) time and O(1) extra space beyond the output for each technique (rotate is n x n, so O(n^2)).",
    "visualization": "matrix with swapped cell pairs highlighted for rotate; spiral path animating with shrinking bounds; first row and column markers for set zeroes.",
    "problems": [
      {
        "no": "867",
        "name": "Transpose Matrix",
        "diff": "Easy",
        "how": "Cell (i, j) goes to (j, i); the grid may be m x n, so build a new n x m grid (the in-place swap is for square grids only).",
        "premium": false,
        "slug": "transpose-matrix"
      },
      {
        "no": "48",
        "name": "Rotate Image",
        "diff": "Med",
        "how": "Transpose over j > i, then reverse each row for a clockwise turn; the grid is n x n.",
        "premium": false,
        "slug": "rotate-image"
      },
      {
        "no": "54",
        "name": "Spiral Matrix",
        "diff": "Med",
        "how": "Shrinking top, bottom, left and right bounds; guard the bottom row and left column for single-row and single-column layers.",
        "premium": false,
        "slug": "spiral-matrix"
      },
      {
        "no": "59",
        "name": "Spiral Matrix II",
        "diff": "Med",
        "how": "Same four shrinking bounds, writing 1 to n^2 in order instead of reading.",
        "premium": false,
        "slug": "spiral-matrix-ii"
      },
      {
        "no": "73",
        "name": "Set Matrix Zeroes",
        "diff": "Med",
        "how": "Use the first row and column as markers for O(1) space; save row0 and col0 flags first and apply the margins last.",
        "premium": false,
        "slug": "set-matrix-zeroes"
      }
    ]
  },
  {
    "n": 30,
    "slug": "segment-fenwick",
    "title": "Segment Tree & Fenwick Tree (BIT)",
    "part": "Part VI",
    "when": "point updates mixed with range sum queries (Fenwick tree for sums and counts, segment tree when the node must hold min, max or more than a sum).",
    "core": "a segment tree stores an aggregate per segment (O(log n) query and update, O(n) build). A basic Fenwick tree stores partial sums by lowest set bit: point update plus prefix sum, which needs an invertible operation (so not min or max). Range updates, lazy propagation and coordinate compression are not taught here.",
    "template": "def add(i, d):\n    while i <= n:\n        tree[i] += d\n        i += i & -i",
    "complexity": "Per update or query: O(log n). Build: O(n) for the segment tree, O(n log n) for a Fenwick tree built by n adds (O(n) with a linear pass). Space: O(n) (up to 4n slots for the recursive segment tree).",
    "visualization": "a tree of segments with the O(log n) nodes touched by an update or query highlighted; Fenwick index responsibility ranges as a table of cells tagged with the positions they sum.",
    "problems": [
      {
        "no": "307",
        "name": "Range Sum Query – Mutable",
        "diff": "Med",
        "how": "Point update plus range sum. Segment tree: update(i, val) sets the leaf and re-pulls the path, sumRange is the query. Fenwick: use index + 1 and add val - old, then prefix(r) - prefix(l - 1).",
        "premium": false,
        "slug": "range-sum-query-mutable"
      },
      {
        "no": "2407",
        "name": "Longest Increasing Subsequence II",
        "diff": "Hard",
        "how": "Segment tree whose nodes store the maximum: point update at value x, range max over [x - k, x - 1] gives the best chain ending below x. A basic Fenwick tree cannot answer this range max.",
        "premium": false,
        "slug": "longest-increasing-subsequence-ii"
      }
    ]
  },
  {
    "n": 31,
    "slug": "strings",
    "title": "Advanced Strings (KMP, Rabin-Karp)",
    "part": "Part VI",
    "when": "substring search, repeated patterns, hashing substrings.",
    "core": "KMP — the LPS (failure) array lets the matcher never move backward. Rabin–Karp — a rolling hash updates a window in O(1) per slide.",
    "template": "lps = [0]*len(p); k = 0\nfor i in range(1, len(p)):\n    while k and p[i] != p[k]: k = lps[k-1]\n    if p[i] == p[k]: k += 1\n    lps[i] = k",
    "complexity": "KMP O(n+m) worst case; Rabin-Karp O(n+m) expected, O(nm) worst case.",
    "visualization": "the pattern sliding along the text, showing which prefix is retained via failure links, and a hashed window rolling along the text.",
    "problems": [
      {
        "no": "28",
        "name": "Find the Index of the First Occurrence in a String",
        "diff": "Easy",
        "how": "KMP search: build lps of p, scan s with a matched length k, return i - m + 1 when k reaches m.",
        "premium": false,
        "slug": "find-the-index-of-the-first-occurrence-in-a-string"
      },
      {
        "no": "459",
        "name": "Repeated Substring Pattern",
        "diff": "Easy",
        "how": "Build lps of s; the period is n - lps[-1], so answer lps[-1] > 0 and n % (n - lps[-1]) == 0.",
        "premium": false,
        "slug": "repeated-substring-pattern"
      },
      {
        "no": "686",
        "name": "Repeated String Match",
        "diff": "Med",
        "how": "Repeat a until it is at least as long as b (plus one more copy), then find b in it with KMP or a rolling hash; the answer is the copy count.",
        "premium": false,
        "slug": "repeated-string-match"
      },
      {
        "no": "187",
        "name": "Repeated DNA Sequences",
        "diff": "Med",
        "how": "Hash each 10-letter window with a rolling hash (or 2 bits per letter) and keep a set of seen hashes; equal hashes mean a repeat.",
        "premium": false,
        "slug": "repeated-dna-sequences"
      },
      {
        "no": "214",
        "name": "Shortest Palindrome",
        "diff": "Hard",
        "how": "Build lps of s + '#' + reverse(s); lps[-1] is the longest palindromic prefix, so prepend the reverse of the rest.",
        "premium": false,
        "slug": "shortest-palindrome"
      },
      {
        "no": "1044",
        "name": "Longest Duplicate Substring",
        "diff": "Hard",
        "how": "Binary search on the length L; for each L roll a hash over all windows and look for a repeated hash, verifying equal hashes to rule out collisions.",
        "premium": false,
        "slug": "longest-duplicate-substring"
      },
      {
        "no": "1392",
        "name": "Longest Happy Prefix",
        "diff": "Hard",
        "how": "Build the lps array; its last value is the length of the longest prefix that is also a suffix.",
        "premium": false,
        "slug": "longest-happy-prefix"
      }
    ]
  },
  {
    "n": 32,
    "slug": "design",
    "title": "Design Data Structures (LRU, Min Stack, Random Set)",
    "part": "Part VI",
    "when": "\"design X with O(1) get/put/getMin/getRandom\", caches, a structure that needs lookup by key plus an order or a random pick.",
    "core": "combine primitives so each covers the other's weakness: hash map plus doubly linked list (LRU), a stack of (value, running minimum) pairs (min stack), hash map plus dense array with swap-remove (random pick in O(1)). LFU extends the LRU pairing with frequency lists.",
    "template": "# remove v from a dense array plus an index map\ni, last = pos[v], vals[-1]\nvals[i], pos[last] = last, i\nvals.pop(); del pos[v]",
    "complexity": "Hash-map calls O(1) expected; list append amortised O(1); pointer moves and min-stack operations O(1) worst case.",
    "visualization": "LRU: map and doubly linked list connected with pointers, animate moving a node to the head on access. Min stack: stack of (value, min) pairs. Random set: dense array with a value-to-index map and swap-remove.",
    "problems": [
      {
        "no": "706",
        "name": "Design HashMap",
        "diff": "Easy",
        "how": "Build the map itself: an array of buckets, hash the key to a bucket index, and search only that short chain. Same idea: a direct handle replaces a scan.",
        "premium": false,
        "slug": "design-hashmap"
      },
      {
        "no": "146",
        "name": "LRU Cache",
        "diff": "Med",
        "how": "Hash map from key to a node of a doubly linked list; unlink and re-link the node at the head on every use, evict `tail.prev`.",
        "premium": false,
        "slug": "lru-cache"
      },
      {
        "no": "155",
        "name": "Min Stack",
        "diff": "Med",
        "how": "Store each value with the minimum at or below it, so `getMin` reads the top slot and `pop` needs no recomputation.",
        "premium": false,
        "slug": "min-stack"
      },
      {
        "no": "380",
        "name": "Insert Delete GetRandom O(1)",
        "diff": "Med",
        "how": "Dense array plus value-to-index map; remove by copying the last element into the hole, then pop.",
        "premium": false,
        "slug": "insert-delete-getrandom-o1"
      },
      {
        "no": "381",
        "name": "Insert Delete GetRandom O(1) - Duplicates allowed",
        "diff": "Hard",
        "how": "Same array, but map each value to a set of indices; swap-remove moves one index of the last value from its set to the hole.",
        "premium": false,
        "slug": "insert-delete-getrandom-o1-duplicates-allowed"
      },
      {
        "no": "460",
        "name": "LFU Cache",
        "diff": "Hard",
        "how": "Key-to-frequency map plus frequency-to-ordered-list of keys; track `minFreq` and evict the oldest key in that list.",
        "premium": false,
        "slug": "lfu-cache"
      },
      {
        "no": "432",
        "name": "All O`one Data Structure",
        "diff": "Hard",
        "how": "Doubly linked list of count buckets plus a key-to-bucket map; an increment moves a key to the neighbouring bucket in O(1).",
        "premium": false,
        "slug": "all-oone-data-structure"
      }
    ]
  },
  {
    "n": 33,
    "slug": "game-theory",
    "title": "Game Theory, Minimax & Memoized Search",
    "part": "Part VI",
    "when": "two-player optimal play, \"can the first player win\", states reachable via moves.",
    "core": "a state is winning if some move leads to a losing state for the opponent. Memoize on the state (bitmask, index pair). Nim and XOR are not covered; LC 292 has the closed form n % 4.",
    "template": "@cache\ndef win(state):\n    return any(not win(nxt) for nxt in moves(state))",
    "complexity": "O(states × moves): technique 1 is (n + 1) states × 3 moves, technique 2 is about n²/2 intervals × 2 picks.",
    "visualization": "technique 1: a call tree with W/L labels and a memo row filled in as calls return; technique 2: a table of leads filled by interval length.",
    "problems": [
      {
        "no": "292",
        "name": "Nim Game",
        "diff": "Easy",
        "how": "Subtraction game (take 1-3): you lose iff n % 4 == 0, since a multiple of 4 leaves a non-multiple and any other n can leave a multiple. O(1) closed form, because n reaches 2^31 and a memo is impossible.",
        "premium": false,
        "slug": "nim-game"
      },
      {
        "no": "877",
        "name": "Stone Game",
        "diff": "Med",
        "how": "Interval DP of score difference: dp[l][r] = max(a[l] − dp[l+1][r], a[r] − dp[l][r−1]). The first player in fact always wins (even pile count, odd total), so return True works too.",
        "premium": false,
        "slug": "stone-game"
      },
      {
        "no": "486",
        "name": "Predict the Winner",
        "diff": "Med",
        "how": "The same score-difference DP as technique 2: dp[l][r] is the mover's best lead; player 1 wins or ties iff dp[0][n-1] >= 0.",
        "premium": false,
        "slug": "predict-the-winner"
      },
      {
        "no": "464",
        "name": "Can I Win",
        "diff": "Med",
        "how": "Win/lose memo search: the state is the bitmask of used numbers (the running total follows from it). Handle first: maxChoosableInteger >= desiredTotal is True; sum of 1..max < desiredTotal is False.",
        "premium": false,
        "slug": "can-i-win"
      },
      {
        "no": "375",
        "name": "Guess Number Higher or Lower II",
        "diff": "Med",
        "how": "True minimax interval DP: min over guesses k of k + max(dp[i][k-1], dp[k+1][j]); the adversary picks the worse side.",
        "premium": false,
        "slug": "guess-number-higher-or-lower-ii"
      },
      {
        "no": "1140",
        "name": "Stone Game II",
        "diff": "Med",
        "how": "Memo on (i, M) with suffix sums: the best stones the mover can collect from piles i.. with limit M.",
        "premium": false,
        "slug": "stone-game-ii"
      }
    ]
  }
]
