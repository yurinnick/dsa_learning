export const why = (
  <p>In the stack, a popped entry has found its answer, so nothing more is needed from it. In the deque, a popped entry is older and no larger than the new one, so it can never be a window max again. That is why the nested <code>while</code> stays linear: every index is pushed once and popped at most once, so the pushes and pops together never exceed 2n.</p>
)

export const pitfalls = [
  <>Store indices when you need a distance or an expiry: wait times need <code>i - j</code>, and the deque needs the index to tell when the front has left the window (the value is always <code>a[i]</code> away). For brackets the character itself is enough.</>,
  <>Mind strict versus non-strict comparison. Daily Temperatures needs a strictly warmer day, so equal temperatures must stay on the stack (<code>&lt;</code>). In Sliding Window Maximum a newer equal value outlasts the older one, so the back may be dropped on <code>&lt;=</code>.</>,
  <>In the window deque, drop from the back before pushing, then drop the front if <code>dq[0] &lt;= i - k</code>. Only the front can expire, because indices in the deque increase.</>,
  <>For parentheses, test <code>not st</code> before reading <code>st[-1]</code>, and return <code>not st</code> at the end: <code>"(("</code> never fails inside the loop.</>,
]
