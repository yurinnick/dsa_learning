export const why = (
  <p>
    Every call makes exactly one choice and, before it returns, undoes that choice, so the shared path and sets look the same to each sibling branch. That makes the tree a complete enumeration without copying state. A prune is safe only when the failed test can never recover deeper down: here the remainder only shrinks and a queen&apos;s attacks only accumulate.
  </p>
)

export const pitfalls = [
  <>Append a copy, <code>path[:]</code>, to the results. Appending <code>path</code> itself stores a reference that the later pops empty, so every answer ends up as <code>[]</code>.</>,
  <>Skip duplicates with <code>i &gt; start</code>, not <code>i &gt; 0</code>. With <code>[1, 2, 2]</code> the second 2 must still be allowed deeper in the path, or <code>[1, 2, 2]</code> disappears.</>,
  <>The <code>break</code> in combination sum is valid only for sorted, positive candidates. With negatives or unsorted input a big number can be followed by a useful one, so you can only <code>continue</code>.</>,
  <>Undo everything you did. Forgetting one of <code>cols</code>, <code>d1</code>, <code>d2</code> leaves a phantom attack that wrongly blocks squares in later branches.</>,
]
