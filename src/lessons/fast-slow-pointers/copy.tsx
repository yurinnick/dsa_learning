export const why = (
  <p>Both pointers walk the same path, so once they are inside a cycle the only thing that changes is the gap between them: it shrinks by exactly one node per round and must hit zero, because the hare can never hop over the tortoise. For the entry, the tortoise has walked a + b nodes when they meet (a to reach the entry, b more inside the loop), and the hare has walked twice that, so a + b is a whole number of laps. Going a more steps from the meeting point therefore lands on the entry, exactly where a pointer restarted at the head arrives.</p>
)

export const pitfalls = [
  <>Test <code>fast and fast.next</code> in that order. Without <code>fast.next</code> odd-length lists crash (fast is the last node); without <code>fast</code> first, even-length lists crash (fast ends as <code>None</code>, and <code>None.next</code> fails). The loop condition is <code>while fast and fast.next</code>.</>,
  <>In phase 2 both pointers move one step. Keeping the hare at speed two overshoots the entry.</>,
  <>An even-length list has two middles and this loop returns the second. To get the first, stop one round earlier with <code>while fast.next and fast.next.next</code>.</>,
  <>The duplicate trick needs values in 1..n, so index 0 has no incoming edge. Use the same start for both phases (index 0 here). Racing from one start and resetting to another makes the pointers meet at the wrong index.</>,
]
