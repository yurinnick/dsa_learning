export const why = (
  <p>Sorted order is what makes a single look so powerful. If the middle value is smaller than the target, everything before it is smaller too, so none of it can be the target. That is why half the array can be thrown away safely, and why the same loop works on any yes/no question that flips once.</p>
)

export const pitfalls = [
  <>Loop on <code>lo &lt;= hi</code> when checking single elements, and on <code>lo &lt; hi</code> for first-true searches.</>,
  <>Move to <code>mid + 1</code> or <code>mid - 1</code> when mid is ruled out. Reusing it can loop forever.</>,
  <>Try the missing-target input to watch the bracket collapse to nothing.</>,
  <>Switch to the answer-space variant to see the same loop run on a yes/no question.</>,
]
