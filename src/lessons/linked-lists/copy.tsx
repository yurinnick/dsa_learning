export const why = (
  <p>A linked list gives you no random access, so every algorithm here is a walk that keeps just enough pointers to finish each rewiring without losing the rest of the list. Reversal saves the next node before overwriting a link, merge keeps a tail that always marks the end of the finished part, and the two-pointer gap turns "n from the end" into "n steps apart" with a single pass.</p>
)

export const pitfalls = [
  <>Overwrite <code>cur.next</code> before saving it and the remainder of the list is lost. Save it in <code>nxt</code> first.</>,
  <>Step 4 has an order too: set <code>prev = cur</code> first, then <code>cur = nxt</code>. Swap them and <code>prev</code> lands on the wrong node; return <code>cur</code> instead of <code>prev</code> and you get nothing, because <code>cur</code> is null at the end.</>,
  <>Merge with <code>&lt;</code> instead of <code>&lt;=</code> still sorts, but equal values from the second list jump ahead of the first, so the merge is no longer stable.</>,
  <>Without the dummy node, removing the head needs a separate branch, because no earlier node exists to rewire. Start slow on the dummy instead.</>,
  <>Check the loop condition on <code>fast.next</code>, not <code>fast</code>. Stopping one node later leaves slow on the node to delete, and you cannot unlink a node from itself.</>,
]
