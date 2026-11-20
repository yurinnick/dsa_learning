import { lc } from './problems'

export interface Pattern {
  signal: string; technique: string; cost: string; how: string
  a: [string, string]; b: [string, string]
  lesson: string
  strip: { cells: string[]; kinds: string; cap: string }
}

const TOPICS = '/#curriculum'

/** Kinds: p plain, d dim, h hot, s soft, b blue (matches .cell modifiers). */
export const patterns: Pattern[] = [
  { signal: 'Sorted input, or a yes/no question that flips at some point', technique: 'Binary search', cost: 'O(log n)', how: 'Keep a range that must contain the answer and cut it in half each step. Works on answers too, not only arrays.', a: ['704. Binary Search', 'binary-search'], b: ['875. Koko Eating Bananas', 'koko-eating-bananas'], lesson: '/topics/binary-search', strip: { cells: ['1', '3', '5', '7', '9', '11', '13', '15'], kinds: 'dddpHppp', cap: 'The bracket shrinks around the answer' } },
  { signal: 'A pair or triple in sorted data, or a palindrome check', technique: 'Two pointers', cost: 'O(n)', how: 'Start one pointer at each end and move whichever one the comparison says is wrong. No nested loop needed.', a: ['167. Two Sum II', 'two-sum-ii-input-array-is-sorted'], b: ['125. Valid Palindrome', 'valid-palindrome'], lesson: TOPICS, strip: { cells: ['2', '4', '7', '9', '12', '15', '18', '21'], kinds: 'bppppppH', cap: 'Two pointers close in from both ends' } },
  { signal: 'Longest or shortest subarray or substring under a constraint', technique: 'Sliding window', cost: 'O(n)', how: 'Grow the right edge until the constraint breaks, then shrink the left edge until it holds again.', a: ['3. Longest Substring Without Repeating Characters', 'longest-substring-without-repeating-characters'], b: ['209. Minimum Size Subarray Sum', 'minimum-size-subarray-sum'], lesson: TOPICS, strip: { cells: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], kinds: 'ppsssppp', cap: 'The window grows right and shrinks left' } },
  { signal: 'Counting, deduplicating, or asking have I seen this before', technique: 'Hash map', cost: 'O(n) time and space', how: 'Spend memory to make each lookup constant time. Store what you need to recognize later, keyed by what you will ask.', a: ['1. Two Sum', 'two-sum'], b: ['49. Group Anagrams', 'group-anagrams'], lesson: TOPICS, strip: { cells: ['3', '8', '1', '9', '5', '3', '8', '2'], kinds: 'ssssshpp', cap: 'Earlier values are stored, the current one is looked up' } },
  { signal: 'Next greater element, matching brackets, or undoing the latest step', technique: 'Stack', cost: 'O(n)', how: 'Push while the answer is still open, pop when a new element settles it. Keeping the stack ordered gives the monotonic variant.', a: ['20. Valid Parentheses', 'valid-parentheses'], b: ['739. Daily Temperatures', 'daily-temperatures'], lesson: TOPICS, strip: { cells: ['73', '74', '75', '71', '69', '72', '76', '73'], kinds: 'pppdddhp', cap: 'Smaller values pop when a bigger one arrives' } },
  { signal: 'Shortest path with equal edge weights, or a tree level by level', technique: 'BFS', cost: 'O(V + E)', how: 'Process a queue one layer at a time. The first time you reach a node is the shortest way to it.', a: ['102. Binary Tree Level Order Traversal', 'binary-tree-level-order-traversal'], b: ['994. Rotting Oranges', 'rotting-oranges'], lesson: '/topics/graphs', strip: { cells: ['S', 'a', 'b', 'c', 'd', 'e', 'f', 'g'], kinds: 'bsspppdd', cap: 'The frontier spreads out layer by layer' } },
  { signal: 'Top K, k-th largest, or merging several sorted streams', technique: 'Heap', cost: 'O(n log k)', how: 'Keep only K candidates in a heap so the weakest one is always at the top, ready to be replaced.', a: ['215. Kth Largest Element in an Array', 'kth-largest-element-in-an-array'], b: ['23. Merge k Sorted Lists', 'merge-k-sorted-lists'], lesson: TOPICS, strip: { cells: ['9', '4', '7', '1', '3', '8', '2', '5'], kinds: 'sdsddsdd', cap: 'Only the K best stay in the heap' } },
  { signal: 'Generate every combination, permutation, or subset', technique: 'Backtracking', cost: 'Exponential', how: 'Choose, recurse, then undo the choice. Prune a branch as soon as it cannot lead to a valid answer.', a: ['78. Subsets', 'subsets'], b: ['46. Permutations', 'permutations'], lesson: TOPICS, strip: { cells: ['1', '2', '3', 'x', '1', '3', 'x', '2'], kinds: 'ppphdpdp', cap: 'The path grows, hits a dead end, backs up' } },
  { signal: 'Best or count of ways, and the same subproblem keeps coming back', technique: 'Dynamic programming', cost: 'States x transitions', how: 'Name the state, write the recurrence, then cache results top-down or fill a table bottom-up.', a: ['70. Climbing Stairs', 'climbing-stairs'], b: ['322. Coin Change', 'coin-change'], lesson: TOPICS, strip: { cells: ['1', '1', '2', '3', '5', '8', '13', '?'], kinds: 'ppppssHd', cap: 'Each cell is built from the two before it' } },
]

export const kindClass: Record<string, string> = { p: '', d: 'cell--dim', h: 'cell--hot', H: 'cell--hot', s: 'cell--soft', b: 'cell--ans' }
export const patternLink = (slug: string) => lc(slug)
