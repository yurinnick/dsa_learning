export const why = (
  <p>Every failed alignment of a naive search throws away what it just learned. If p[:k] matched the text and then p[k] failed, those k text characters are known, and the only shorter prefixes that can still match are borders of p[:k], which the failure table already lists. So KMP never re-reads text, and the rolling hash gives the same speed-up differently: a window hash changes by one subtraction and one addition, so only candidates with an equal hash ever cost a character check.</p>
)

export const pitfalls = [
  <>On a mismatch fall back to <code>lps[k-1]</code>, not <code>lps[k]</code>, and only while <code>k &gt; 0</code>. The table index is the last matched character.</>,
  <>Compute the table with the same loop as the search; it is the pattern matched against itself, which is why the first character is never compared (<code>i</code> starts at 1).</>,
  <>In Rabin-Karp a hash hit is a candidate, not an answer. Always compare the characters (the false-alarm preset has a real collision), and in languages whose <code>%</code> can return a negative number (JS, C++, Java) normalise the subtracted hash; Python already does.</>,
  <>For repeated patterns the period is <code>n - lps[-1]</code> only when it divides <code>n</code>; <code>abcabcab</code> has a border of 2 but is not a repeat.</>,
]
