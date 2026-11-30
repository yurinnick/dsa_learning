export const why = (
  <p>
    A recursive call sees only its own subtree, so a tree problem splits into what to do at this node and what each child can report.
    Traversal order is just where the visit sits relative to the two recursive calls. Because every node is entered once and the stack holds only one root-to-node path, the work is O(n) time and O(h) space, where h is the height.
  </p>
)

export const pitfalls = [
  <>A chain-shaped tree makes the recursion n frames deep, so O(h) space is O(n) in the worst case. Try the chain preset and watch the stack. Python stops at about 1000 frames by default, so a very deep tree needs an explicit stack or a raised limit.</>,
  <>In the diameter, the value a call returns (1 + max(l, r)) is not the value it records (l + r). Returning l + r would let a parent build a path that forks twice.</>,
  <>The diameter need not pass through the root. Count edges, not nodes: a single node has diameter 0.</>,
  <>In level order, read len(q) before the inner loop starts. Using len(q) as the loop condition would mix levels as children are added.</>,
]
