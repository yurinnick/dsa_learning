export const why = (
  <p>A node stands for a prefix, and every word that begins with that prefix hangs below it. So a lookup never compares against other words: it only follows one letter at a time, and its cost depends on the word's length, not on how many words are stored. Asking for a prefix is just asking whether the walk reaches a node, which is why <code>startsWith</code> needs no extra work.</p>
)

export const pitfalls = [
  <>Reaching a node is not the same as finding a word. After inserting <code>car</code> and <code>card</code>, searching <code>ca</code> reaches a node but its flag is off, so only <code>startsWith</code> says yes.</>,
  <>A wildcard turns the walk into a depth-first search (DFS): try one child, and back up if it fails. A pattern of only dots can visit every node at that depth, so the O(L) bound no longer holds. LC 211 allows at most 2 dots, which keeps it small.</>,
  <>If you allow the empty word, <code>insert("")</code> must set the flag on the root itself, and <code>search("")</code> then reads it. Here <code>startsWith("")</code> is always True, even on an empty trie, because the root is reached. LC 208 never sends an empty word.</>,
  <>To remove a word, clear its end flag first. Then, walking back up, delete a node only while it has no children and is not another word's end. Cutting a shared node erases words that merely share its prefix. For <code>car</code> and <code>card</code>, removing <code>car</code> only clears one flag.</>,
]
