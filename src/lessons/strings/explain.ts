import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'When a match fails, reuse what you already matched',
    intro: "Finding a short word (the **pattern**) inside a long text is easy to do badly: line the pattern up at every position and compare letter by letter, restarting from scratch after each miss. That re-reads the same text again and again. The fix is to notice that a failed attempt still taught you something. The letters you matched are known, so you only need to ask which shorter beginning of the pattern could still be matching. This lesson shows two ways to use that idea: **KMP** (Knuth-Morris-Pratt), which remembers it in a small table, and a **rolling hash**, which rules out most positions without reading their letters.",
  },
  analogy: {
    title: 'Think of listening for a phrase',
    body: [
      'You are listening to a long speech for the phrase "aabaaab", one word at a time. You keep a tally: how many words of the phrase you have heard in a row. Hearing "a", "a", "b", "a", "a" puts the tally at 5. The next word you need is "a", but the speaker says "b". You do not wipe the tally and start over.',
      'Instead you ask: do the last words I heard also form the start of my phrase? The last two, "a a", do, so your tally drops to 2, not 0, and the next word you need is "b", which the speaker just said. In KMP the listener is `i` moving through the text, the tally is `k`, and the cheat sheet that answers "what do I drop to?" is the table `lps`, built from the phrase before the speech starts.',
    ],
  },
  how: {
    title: 'How KMP works',
    steps: [
      'First build the table `lps` from the pattern alone. `lps[j]` is the length of the longest piece that is both a beginning and an ending of the first `j+1` letters (not counting the whole thing). Such a piece is called a **border**.',
      'Build it by scanning the pattern `p` against itself: `i` reads the next letter and `k` is the border length so far.',
      'At each `i`, first handle a mismatch: while `k` is above 0 and the letters at `i` and `k` differ, do not restart. Set `k` to `lps[k-1]`, the next-longest border, and compare again.',
      'Then, if the letters at `i` and `k` are equal, `k` grows by one. Store `k` in `lps[i]`.',
      'To search, run the same loop over the text: `i` walks the text and never moves back, while `k` counts matched pattern letters.',
      'If `k` reaches the pattern length, the pattern ends at `i`, so it starts at `i - m + 1`. If the text runs out first, the answer is -1.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem asks to find one string inside another, to count or locate repeats, or whether a string is a block repeated. Phrases like "first index of", "longest prefix that is also a suffix" or "shortest repeating unit" point to the failure table. Many substrings compared against one pattern points to a rolling hash.',
  },
  limits: {
    title: 'Where it goes wrong',
    body: 'On a mismatch you must fall back to `lps[k-1]`, not `lps[k]`, and only while `k` is above 0. A rolling hash match is only a hint: two different words can share a hash, so you must still compare the letters before you trust it. Z-function and Manacher are not covered here.',
  },
  extra: {
    title: 'What it costs, and the hash variant',
    body: [
      'Each step either moves `i` right or makes `k` smaller, and `k` can only shrink as often as it has grown. So searching a text of 1,000 letters takes at most about 2,000 compares, and building the table is O(m) by the same argument: O(n+m) in all. Restarting from scratch can need nearly n x m compares (about 250,000 for 1,000 and 500).',
      'The **rolling hash** (Rabin-Karp) turns each window into one number (letters as base-26 digits, kept mod a prime Q; this demo uses 97), compares it with the pattern\'s number, and reads letters only when they are equal. Sliding the window costs a subtract, a multiply and an add, not a re-hash.',
      'Rabin-Karp is O(n+m) on average but O(nm) in the worst case, when many windows collide. Equal hashes must be verified, because different strings can share one. A large prime modulus makes false alarms rare; modulus 97 collides often (181 of the 17,576 three-letter strings share the hash of "aba"), so you can see one.',
    ],
  },
  example: {
    title: 'Build the table for "aabaaa"',
    intro: 'Here the pattern is `p` = "aabaaa". Its first letter has no border, so `lps[0]` is 0 and the scan starts at `i = 1` with `k = 0`. Each row reads one letter and shows what `k` does.',
    columns: ['READ', 'k BEFORE', 'WHAT HAPPENS', 'lps[i]'],
    rows: [
      ['`i = 1`, "a"', '0', 'Equals `p[0]` "a", so `k` grows to 1', '1'],
      ['`i = 2`, "b"', '1', 'Differs from `p[1]` "a"; fall back to `lps[0]` = 0, still differs', '0'],
      ['`i = 3`, "a"', '0', 'Equals `p[0]` "a", so `k` grows to 1', '1'],
      ['`i = 4`, "a"', '1', 'Equals `p[1]` "a", so `k` grows to 2', '2'],
      ['`i = 5`, "a"', '2', 'Differs from `p[2]` "b"; fall back to `lps[1]` = 1, equals `p[1]`, so `k` is 2', '2'],
      ['**Done**', '-', 'The finished table is `0 1 0 1 2 2`', '**0 1 0 1 2 2**'],
    ],
    outro: 'The last entry, 2, says "aabaaa" starts and ends with "aa". Searching a text with this table uses exactly the same moves, with the text in place of the second copy of the pattern.',
  },
  watch: {
    title: 'Now watch it on a text',
    notice: 'In the KMP techniques the top row is the text and the bottom row the pattern under it. Light blue cells are the matched prefix (solid blue once a match is found), the orange pair is the comparison with a `=` or `≠` tag, and grey cells are skipped for good; the `lps` table fills in below. In the rolling hash technique, compare the bracket `hs` with `hp`; the False alarm preset shows a collision.',
  },
}
