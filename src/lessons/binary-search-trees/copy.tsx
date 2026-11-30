export const why = (
  <p>Every comparison in a BST throws away a whole subtree, which is why insert and search cost one step per level. Inorder order comes for free: a node is reached only after everything smaller (its left subtree) and before everything larger (its right subtree), so the nodes come out sorted and the kth pop is the kth smallest. Validation needs the same global view, so each call carries the window its ancestors allow.</p>
)

export const pitfalls = [
  <>Checking only <code>left.val &lt; node.val &lt; right.val</code> misses a node that beats its parent but not a grandparent. Try the "bad deep node" input.</>,
  <>Use strict bounds on both sides. With <code>lo &lt;= n.val &lt;= hi</code> the tree <code>[2, 2, 2]</code> would pass, but the usual LeetCode definition rejects equal values.</>,
  <>Use <code>-inf</code> and <code>inf</code>, not <code>INT_MIN</code> and <code>INT_MAX</code>: a node holding the extreme value would fail its own bound.</>,
  <>Cost is O(h), not O(log n). Inserting sorted values builds a chain, and every operation degrades to O(n). Self-balancing trees such as AVL avoid this; they are not covered here.</>,
]
