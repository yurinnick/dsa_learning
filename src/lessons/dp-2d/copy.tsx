export const why = (
  <p>Every prefix pair is a smaller copy of the same question, and the last letters (or the last move into a cell) are the only thing that can differ between an answer and the answer one step smaller. Filling the table in row order guarantees up, left and diagonal are already final when a cell reads them, so no subproblem is solved twice. The table keeps the length; the path back through it recovers the actual answer.</p>
)

export const pitfalls = [
  <>The table is one row and column bigger than the strings. Row 0 and column 0 are the empty prefix, so index letters with <code>a[i-1]</code>, not <code>a[i]</code>.</>,
  <>The base row and column differ by problem: all zeros for LCS, <code>i</code> and <code>j</code> for edit distance. Zeros in edit distance would claim that deleting a whole word is free.</>,
  <>A longest common subsequence is not a substring: letters may skip. On a mismatch, LCS takes the max of up and left; copying only the diagonal undercounts (for ABC and AC it gives 1, the answer is 2).</>,
  <>Backtracking has many valid answers when neighbours tie. The length is unique, the string is not, so tests should check the length or validity.</>,
]
