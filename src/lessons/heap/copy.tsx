export const why = (
  <p>A heap is only half-sorted on purpose: it promises that each parent beats its children, not that siblings are ordered. That is enough to keep the best value at the root, and repairing a single broken spot only ever walks one root-to-leaf path, so a push or a pop costs the tree height, about log n swaps. A size-K heap therefore never pays more than log K per value, and the root is always the one value that must leave next.</p>
)

export const pitfalls = [
  <>Keep the right kind of heap: top-K <em>largest</em> needs a <em>min</em>-heap, because the root is the value you evict. Python only has min-heaps, so negate values (or keys) for a max-heap.</>,
  <>Sift-down must follow the better child. Swapping with the wrong one leaves the other child above its new parent and breaks the rule.</>,
  <>Building a heap by pushing n values costs O(n log n); bottom-up heapify costs O(n), because most nodes are leaves that never move.</>,
  <>With two heaps, push through the other heap before rebalancing. Pushing straight to one side can leave a lower value stuck in the upper half and give a wrong median.</>,
]
