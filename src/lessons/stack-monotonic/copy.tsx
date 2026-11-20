export const why = (
  <p>A popped entry is never needed again as an answer. Whatever it could still have waited for, the element that popped it is later and at least as good, so keeping it would only slow the loop. That is why the nested <code>while</code> stays linear: every index is pushed once and popped at most once, so the pushes and pops together never exceed 2n.</p>
)

export const pitfalls = [
  <>Store indices, not values. Wait times need <code>i - j</code>, and the deque needs the index to tell when the front has left the window; the value is always <code>a[i]</code> away.</>,
  <>Mind strict versus non-strict comparison. Daily Temperatures needs a strictly warmer day, so equal temperatures must stay on the stack (<code>&lt;</code>). In Sliding Window Maximum a newer equal value outlasts the older one, so the back may be dropped on <code>&lt;=</code>.</>,
  <>In the window deque, drop from the back before pushing, then drop the front if <code>dq[0] &lt;= i - k</code>. Only the front can expire, because indices in the deque increase.</>,
  <>For parentheses, test <code>not st</code> before reading <code>st[-1]</code>, and return <code>not st</code> at the end: <code>"(("</code> never fails inside the loop.</>,
]
