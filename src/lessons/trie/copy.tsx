export const why = (
  <p>A node stands for a prefix, and every word that begins with that prefix hangs below it. So a lookup never compares against other words: it only follows one letter at a time, and its cost depends on the word's length, not on how many words are stored. Asking for a prefix is just asking whether the walk reaches a node, which is why <code>startsWith</code> needs no extra work.</p>
)

export const pitfalls = [
  <>Reaching a node is not the same as finding a word. After inserting <code>car</code> and <code>card</code>, searching <code>ca</code> reaches a node but its flag is off, so only <code>startsWith</code> says yes.</>,
  <>A wildcard turns the walk into a DFS. A pattern of only dots can visit every node at that depth, so the O(L) bound no longer holds; only the plain letters keep it narrow.</>,
  <>Insert and search both need the end flag on the root if empty strings are allowed; forgetting it makes <code>insert("")</code> vanish.</>,
  <>When removing a word, only delete nodes that have no children and are not another word's end. Cutting a shared node erases words that merely share its prefix.</>,
]
