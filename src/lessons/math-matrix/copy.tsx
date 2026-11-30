export const why = (
  <p>Each matrix trick turns a global move into local, repeatable ones. A transpose followed by a row reversal is two reflections, and two reflections make a quarter turn (for example, transposing [[1, 2], [3, 4]] and then reversing each row gives [[3, 1], [4, 2]], the clockwise turn), so no cell ever needs to be routed through a temporary copy of the grid. A spiral and the zeroes marker trick both keep a small piece of state (four bounds, or the margins) that always describes exactly what is still undecided.</p>
)

export const pitfalls = [
  <>Transpose only over <code>j &gt; i</code>. Looping over every pair swaps each one twice and restores the original matrix.</>,
  <>Transpose then reverse rows is clockwise. For counter-clockwise, reverse each row first and then transpose, or transpose and then flip the grid upside down (reverse the order of the rows). The grid must be square (n x n).</>,
  <>After the top row and right column, the guards <code>top &lt;= bot</code> and <code>left &lt;= right</code> are required. On a single row or column they stop the layer being read a second time in reverse.</>,
  <>Set Matrix Zeroes: record <code>row0</code> and <code>col0</code> before writing markers, and apply the margins last. Zeroing the first row or column early would make every cell in the rest of the grid look marked, so the interior turns zero.</>,
]
