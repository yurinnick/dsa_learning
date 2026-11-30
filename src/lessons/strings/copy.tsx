export const why = (
  <p>Every failed alignment of a naive search throws away what it just learned. If p[:k] matched the text and then p[k] failed, those k text characters are known, and the only shorter prefixes that can still match are borders of p[:k], which the failure table already lists. So the text pointer of KMP never moves back, which gives a guaranteed O(n+m). The rolling hash gives a similar speed-up on average: a window hash changes by a subtract, a multiply and an add, so only candidates with an equal hash cost a character check, and each of those must still be verified.</p>
)

export const pitfalls = [
  <>On a mismatch fall back to <code>lps[k-1]</code>, not <code>lps[k]</code>, and only while <code>k &gt; 0</code>. The table index is the last matched character.</>,
  <>Compute the table with the same loop as the search; it is the pattern matched against itself, which is why the first character is never compared (<code>i</code> starts at 1).</>,
  <>In Rabin-Karp a hash hit is a candidate, not an answer. Always compare the characters (the false-alarm preset has a real collision), and in languages whose <code>%</code> can return a negative number (JS, C++, Java) normalise the subtracted hash; Python already does.</>,
  <>For repeated patterns the period is <code>n - lps[-1]</code> only when it divides <code>n</code>; <code>abcabcab</code> has <code>lps[-1] = 5</code>, so the candidate period is 3, which does not divide 8. The period is <code>n - lps[-1]</code> because a border of length b means the string equals itself shifted by <code>n - b</code>.</>,
]
