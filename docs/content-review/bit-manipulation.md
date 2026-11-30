# bit-manipulation: Bit Manipulation

Reviewed: 2026-11-29 · Commit: 132e1a8 · Sources used (cited): cp-algorithms https://cp-algorithms.com/algebra/bit-manipulation.html ; Python docs https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types ; Wikipedia Hamming weight https://en.wikipedia.org/wiki/Hamming_weight ; MDN operator precedence https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/bit/chk.py`, model dump `.../bit/dump.txt`). The Bullinaria PDF has no bit-trick content. · Fetched, not cited: Wikipedia Two's complement, Bit manipulation, Bitwise operation (all 200; used only for background, no sentence needed), Python language reference expressions page (200). `tier0-code-panels.md` has no row for bit-manipulation (no lint hits). LeetCode statements and editorials not read; fit judged from `lc-snapshot.json` tags plus reference solutions I ran.

## Scope contract
Concepts the title, subtitle, `when`, `core`, `complexity` name: bit manipulation in general; XOR cancellation (`x ^ x = 0`); `x & (x-1)` clears lowest set bit; `x & -x` isolates it; shifts multiply or divide by 2; parity, power-of-two checks; subsets via masks; "O(n) or O(bits)".
Taught: XOR (identity, self-inverse, running XOR for Single Number), AND, Kernighan popcount with the borrow explanation, power-of-two as "exactly one 1 bit" (final message, `when`, pitfall 2), subset masks (`2^n` masks, bit i = item i).
Missing or only touched: OR and NOT (never shown), shifts `<<` `>>` (used in the panel `1 << n`, `mask >> i & 1`, never explained), set/clear/toggle/test-bit idioms (`1 << i`), `n & -n` (only undisplayed `core` and the LC 260 row note), bit position numbering (0 = least significant, only visible as the index header in the picture), two's complement / negatives / Python infinite-precision ints and 32-bit masking (only a one-line JS pitfall), `~x = -x-1`, shifts as floor division for negatives, counting-bits DP identity (LC 338 row only), maximum XOR (LC 421 row only).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 2 | 1 |
| C2 Matches title | partial | 0 | 0 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | fail | 0 | 1 | 1 |

## Findings

### F1 (primary C1; Major) Complexity chip "O(n) or O(bits)." is wrong for the Subsets tab and imprecise for popcount
- Where: `curriculum.ts` bit-manipulation `complexity` (displayed chip); `explain.ts` `extra.body`.
- Lesson says: chip "O(n) or O(bits)."; `extra`: "Subsets visit `2^n` masks: 4 items give 16 subsets."
- Problem: the Subsets tab is exponential: 2^n masks, and each builds its subset by testing n bits, so O(n * 2^n) time (and 2^n subsets of output). The chip contradicts the tab on the same page. "O(bits)" is also loose for the popcount panel: the loop runs once per set bit (the text itself says so), so it is O(set bits), at most O(bits). The text never writes any of these costs.
- Evidence: model dump subsets preset n = 4: 16 masks (`Total 2^n = 16`); panel does `range(1 << n)` and an inner `for i in range(n)`. Wikipedia Hamming weight: "algorithms ... that count these bits one at a time ... if x is expected to have few nonzero bits".
- Proposed fix: chip: "O(n) single number; O(set bits) popcount; O(n * 2^n) subsets." Add to `extra`: "Building every subset costs n checks per mask, so O(n * 2^n) in total."
- Status: open

### F2 (primary C1, also C4; Major) Python negatives and 32-bit masking are never taught, so the shown Python panels and LC 371 hang on negative input
- Where: `explain.ts` `limits.body`; `copy.tsx` pitfall 4 (JavaScript only); `model.ts` popcount code panel; `curriculum.ts` LC 371 row note.
- Lesson says: limits "Check the number size too, because some languages use 32-bit signed integers."; pitfall 4 "JavaScript bit operators work on 32-bit signed integers"; LC 371 note "XOR is the sum without carry; AND<<1 is the carry; loop."; how-step 3 "Subtracting 1 turns the lowest 1 into 0 and the zeros below it into 1s, so AND with `x` clears exactly that one bit."
- Problem: every code panel on the page is Python, where ints have unlimited precision and a negative number behaves as an infinite string of leading 1 bits. So (a) `while x: x &= x - 1` never ends for negative x (x = -1 gives -2, -4, -8 ... forever), and the lesson states no `x >= 0` precondition; (b) the LC 371 loop `a, b = a ^ b, (a & b) << 1` never terminates in Python when an operand is negative unless every step is masked with `0xFFFFFFFF` and the result converted back; the row note says nothing about it, and neither does the lesson; (c) `~x = -x - 1`, `-x` as "invert and add 1", and `>>` as floor division (`-5 >> 1 == -3`, not -2) are never mentioned although `core` says "shifts multiply or divide by 2" (true only as floor division). The "32-bit" caveat is aimed at JS, the language the panels are not in.
- Evidence: I ran the panel exactly as shown: `popcount(-1)` and `popcount(-8)` hang (alarm after 2 s). Unmasked LC 371 loop: `add(-1, 1)` and `add(1, -1)` hang; a masked version equals `a + b` on 2000 random pairs in [-1000, 1000]. `-5 >> 1 == -3 == -5 // 2`, `int(-5/2) == -2`, `~5 == -6`, `bin(-5) == '-0b101'`, `-5 & 0xFFFFFFFF == 4294967291`. Python docs: "The result of bitwise operations is calculated as though carried out in two's complement with an infinite number of sign bits" and "A right shift by n bits is equivalent to floor division by pow(2, n)".
- Proposed fix: limits: "This lesson's Python ints never overflow, and a negative int behaves as if it had endless leading 1 bits, so `x &= x - 1` loops forever on a negative x. Use it on x >= 0, or mask first (`x & 0xFFFFFFFF`) to mimic 32-bit. Languages with 32-bit signed ints (JavaScript, Java, C) wrap instead." Add a pitfall: "In Python, `~x` is `-x - 1` and `x >> 1` rounds down (floor), so -5 >> 1 is -3." LC 371 note: add "Python needs `& 0xFFFFFFFF` on each step or it never ends for negatives."
- Status: open

### F3 (primary C3; Major) Step message "that is a pair cancelling" is false when the shared 1 bit comes from two different numbers
- Where: `model.ts` `singleModel` XOR-step message; legend "Both 1 (cancels)"; `explain.ts` `watch.notice`.
- Lesson says: "XOR flips the bits of res where x has a 1. Bits that were 1 in both turn back to 0: that is a pair cancelling."
- Problem: a bit that is 1 in both `res` and `x` always flips to 0, but that is not evidence of a pair of equal numbers. In preset `6 3 6 9 3 5 9` the message appears on res = 6 ^ x = 3 (shared bit 1), res = 3 ^ x = 9 (shared bit 0) and res = 9 ^ x = 5 (shared bit 0): none of those is a pair. It teaches that overlapping bits mean duplicates; the real fact is that each bit position cancels in pairs, so the whole result is the XOR of the odd-count values.
- Evidence: `dump.txt` single 3 lines 33, 37, 41 (messages with `res=6;x=3`, `res=3;x=9`, `res=9;x=5`); in preset 0 (`4 1 2 1 2`) the message is true on steps 8 and 10 only because those are the real duplicates.
- Proposed fix: replace with "Bits that were 1 in both turn back to 0: each bit position cancels in pairs of 1s." and reserve "that is a pair cancelling" for the case `x` is already counted in `res` (i.e. a value seen before); or drop the pair claim from the message.
- Status: open

### F4 (primary C5, also C2; Major) Shifts and the bit-i test are used by the subsets panel but never explained, and bit numbering is never stated
- Where: `explain.ts` `how.steps[4]`; `model.ts` `SUBSET_CODE` lines `for mask in range(1 << n):` and `cur = [a[i] for i in range(n) if mask >> i & 1]`.
- Lesson says: "count a number called `mask` from 0 up to `2^n - 1`. Bit `i` of `mask` says whether item `i` is in (1) or out (0)."
- Problem: how-steps teach XOR and AND only. The subsets how-step has no step for "how do I read bit i" (`mask >> i & 1`, which needs `>>` and `&` together and the precedence of Python) or for "how do I write `2^n`" (`1 << n`). `<<` and `>>` appear in no explainer text. "Bit i" is used without saying that bit 0 is the least significant one (the picture shows index 7..0 from the left, so a learner cannot predict which chip a cell selects). Set, clear, toggle, test with `1 << i` and OR/NOT, the usual first things under the title, are absent.
- Evidence: grep for `<<`, `>>`, `shift`, `OR`, `least significant` across `explain.ts` and `copy.tsx` finds only the JS pitfall. cp-algorithms bit-manipulation covers "Shift operators", `1 << k` for "2^k" and `n & -n`: "extracts the last set bit".
- Proposed fix: add a how-step: "A shift `1 << i` is a number with only bit i set (bit 0 is the rightmost, least significant). `mask >> i & 1` shifts bit i down to the right end and keeps it, so it is 1 exactly when item i is in. `1 << n` is `2^n`." Add one line in `how` or `extra` naming OR (set a bit), AND with the inverse (clear), `n & -n` (isolate the lowest set bit, used in LC 260).
- Status: open

### F5 (primary C3; Minor) Legend swatches do not match the cells they name
- Where: `model.ts` legends; `src/lessons/TraceLesson.tsx` `LEGEND_CLASS`; `src/styles/styles.css` `.legend i`; `src/components/visuals/Bits.css`.
- Lesson says: legends "Both 1 (cancels)" (kind `range`), "Lowest 1 bit" (`range`), "Bit is 1 (item in)" (`range`), "Bit is 0 (item out)" (`line`).
- Problem: kind `range` maps to the empty class, i.e. a white square, but the cells it describes are `bits__cell--set` (blue-soft fill, blue border). `line` draws a blue horizontal bar, but the "out" cells are `bits__cell--mask` (dashed blue border, white fill). The `notice` says the "Both 1 (cancels)" colour marks switches; the learner cannot match a white square to a blue-tinted cell. The orange `Flipped`/`Borrow flips`, grey `Cleared` and blue `Answer` swatches do match (`toggled` orange, `cleared` dim, `answer` blue).
- Evidence: `.legend i { background: var(--surface) }`, `.legend i.line { width:22px; height:5px; background: var(--blue) }`; `.bits__cell--set { border-color: var(--blue); background: var(--blue-soft) }`, `.bits__cell--mask { border: 1.5px dashed var(--blue); background: var(--surface) }`.
- Proposed fix: add a `set`-style legend kind (blue-soft square) and a dashed-border kind, or reword the labels to describe position ("highlighted bits") and drop reliance on swatches.
- Status: open

### F6 (primary C5; Minor) Subsets tab: chips lag the mask, `out = []` is never highlighted, analogy does not cover subsets
- Where: `model.ts` `subsetModel` (line-3 steps use `subset: { items, mask: 0 }`); `explain.ts` `analogy`.
- Problem: on the step "mask = 5" (line 3) the bits row shows 5 but the Subset chips still show the empty set (mask 0), then update on the next step. Panel line `out = []` (index 2) never gets a step. The switch analogy only maps XOR and popcount ("flip", "push down the lowest"); nothing says a switch is "item in or out" for the subsets variant, and the idea paragraph's "touch only one switch" is the only link.
- Evidence: `dump.txt` sub 2: `L3 ... subsetmask=0 wordmask=1`.
- Proposed fix: pass `mask` in the line-3 step (or say in the message "the chips update on the next step"); add one analogy sentence: "For subsets, the wall is the set of items: switch up means the item goes in the bag."
- Status: open

### F7 (primary C1; Minor) "act on every switch of a number in a single step" holds for machine words only
- Where: `explain.ts` `idea.intro`.
- Problem: true for one word; Python ints of any size cost time proportional to their length. Harmless at the sizes shown, but it sits next to the claim that popcount costs "once per 1 bit".
- Evidence: Python docs: ints are arbitrary precision, "infinite number of sign bits". Alternative not mentioned: `int.bit_count()` (documented in the same page, "Return the number of ones in the binary representation of the absolute value of the integer").
- Proposed fix: "act on every switch of a number at once (for numbers that fit a machine word)". Optionally mention `int.bit_count()` after the panel.
- Status: open

### F8 (primary C4; Minor) Row order, missing power-of-two row, thin notes for 421 and 78
- Where: `curriculum.ts` bit-manipulation `problems`.
- Problem: order is 136 E, 137 M, 260 M, 191 E, 338 E, 268 E, 190 E, 371 M, 201 M, 78 M, 421 M: Mediums 137 and 260 come before four Easy rows. LC 231 Power of Two is taught in `when`, pitfall 2 and the popcount final message but is not a row. LC 421's note "Binary trie (see §13)." says nothing about the bit concept used here (a bit-by-bit greedy with the opposite bit; a prefix-set variant uses only masks), and LC 78's note does not say why it is also in Backtracking.
- Evidence: `lc-snapshot.json` tags: 421 `Array, Hash Table, Bit Manipulation, Trie`; 78 `Array, Backtracking, Bit Manipulation`; 231 not in snapshot rows for this topic. Reference solutions I ran: 421 prefix-set version equals brute force on 500 random arrays.
- Proposed fix: move 191, 338, 268, 190 up to follow 136; add LC 231 (Easy); 421 note: "Choose the answer bit by bit from the top; a trie or a set of prefixes tells whether the opposite bit exists."; 78 note: "Here by counting masks 0..2^n-1; the Backtracking lesson builds the same subsets recursively."
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "`x ^ x` is 0 and `0 ^ x` is `x`" | `chk.py` single-number panel vs unique value on 3000 random arrays incl. 0, negatives, 2^64+3 | pass (`single bad 0`) |
| "Pairs cancel, so what remains is the lonely value" | same run, pairs shuffled in any order | pass |
| By-hand table `4 1 2 1 2`: 100, 101, 111, 110, 100 | recomputed with `^=`: `100 000 100 / 001 100 101 / 010 101 111 / 001 111 110 / 010 110 100` | all 5 rows and the answer 4 match; same input as preset 0, model steps give res 4, 5, 7, 6, 4 |
| "`x & (x - 1)` ... clears exactly that one bit" (x > 0) | `n & (n-1) == n - (n & -n)` and `(n & (n-1) == 0) == (popcount == 1)` on 2000 random n up to 2^70; cp-algorithms: "n = 01011000, n-1 = 01010111 ... n & (n-1) = 01010000" | pass |
| "The loop runs once per 1 bit, not once per position" | model test + my run: panel equals `bin(x).count('1')` for 0..1999, powers of two 2^0..2^99, 2^k-1, 200-bit randoms (`pop bad 0`); Wikipedia Hamming weight: "the bitwise AND of x with x - 1 differs from x only in zeroing out the least significant nonzero bit" | pass |
| "255 ... takes 8 rounds, while 64 is `1000000` and takes just 1" | dump pop 3 / pop 2; popcount(255) = 8, popcount(64) = 1 | pass |
| "The power-of-two test needs `n > 0` as well ... because 0 also passes the AND check" | `0 & (0 - 1) == 0` in Python | pass |
| "in JavaScript and C, `==` binds tighter than `&` ... Python orders them the other way" | MDN: "8: equality operators", "7: bitwise AND"; Python docs: bitwise priorities are "higher than the comparisons" | pass |
| "`1 << 31` is negative ... Use `>>> 0`" (JS) | MDN/ECMAScript 32-bit signed conversion (standard behaviour; not re-run) | pass, not run |
| "20 items already means over a million masks" | 2^20 = 1,048,576 | pass |
| Subsets panel yields 2^n distinct subsets of the right items | `chk.py` n = 0..10: `len == 2^n`, all distinct, all subsets of a (`subsets bad 0`); `subsets([]) == [[]]` | pass |
| All presets and every custom value (popcount 0..255, subsets n 0..4) verify | vitest dump: all `verify=true`, `bad 0` | pass |
| Panels exactly as shown run with no imports | `exec` in a fresh namespace, no names supplied | pass (no undefined names) |
| Bit position numbering in the picture (MSB left, index header 7..0, lowest 1 of 172 = bit 2) | `Bits.tsx`, `bitsModel.ts bitIndexAt`; dump pop 0 "lowest 1 bit (bit 2)" for 10101100 | consistent |
| Popcount step messages (borrow, bit index, c, "Loops left") | dump pop 0..3: bits 2, 3, 5, 7 for 172; `Loops left` = remaining set bits | pass |
| `watch.notice` "orange cell in the array is the number being read", "orange bits ... Flipped", "(grey)" Cleared | `ArrayStrip.css .array-strip__cell--hot` orange; `.bits__cell--toggled` orange; `.bits__cell--cleared` dim/grey | pass |
| LC 136 XOR, LC 191 Kernighan, LC 338 `dp[i] = dp[i>>1] + (i&1)`, LC 268 XOR indices with values, LC 190 shift 32 times, LC 201 common prefix, LC 137 bits mod 3, LC 260 split by `x & -x`, LC 421 prefix sets | `chk.py` reference solutions vs brute force (338 for 0..300; 268 on 500 random; 190 on edge values incl. 2^32-1; 201 for all 0<=l<=r<40; 421 on 500 random arrays; 260 and 137 on LeetCode examples) | pass; cp-algorithms: "`n & -n` extracts the last set bit" |

## Features checked
- Variants: Single Number LC 136, Count 1 bits LC 191, Subsets LC 78. Each panel solves exactly its labelled problem: 136 returns the unique int; 191 returns the count for a non-negative int (hangs for negative: F2); 78 returns a list of lists in mask order (any order is accepted by LC 78).
- Presets: 4 / 4 / 4; custom input exists for popcount (0 to 255) and subsets (0 to 4), clamped in the model and validated by `TraceLesson` (NaN never reaches the model).
- Stats tiles (Read, res, Bits set in res; x, c, Loops left; mask, Subsets collected, Total 2^n): first-step values correct (Read 0 / n, c 0, collected 0).
- Rounds rows (READ / XOR; CHECK / CLEAR / COUNT; MASK / PICK / APPEND) match panel lines. Panel line `out = []` has no step (F6).
- Not present although the text implies them: no toggle for width (always 8 bits, enough for values up to 255; preset values are all <= 255), no negative-number view, no OR / shift animation (`core`'s "AND, OR, XOR, shift" in `visualization` is undisplayed).

## Data hygiene (fields the learner does not see)
- `core` says "shifts multiply or divide by 2": true for non-negative ints; for negatives right shift is floor division (`-5 >> 1 == -3`). Reword: "shifting left by k multiplies by 2^k; shifting right by k floor-divides by 2^k".
- `core` and `template` name `x & -x` and the template has no subset or power-of-two example; `visualization` promises "operator animations (AND, OR, XOR, shift)" but only XOR and AND-with-decrement are drawn. Counted as Minor.
- `when` "parity" is never taught (parity is `x & 1` or XOR of all bits).

## C3 by-hand table recomputation
Ran in `chk.py`: `res = 0; for x in [4,1,2,1,2]: res ^= x` printing `format(x,'03b')`, before, after. Output rows: `100 000 100`, `001 100 101`, `010 101 111`, `001 111 110`, `010 110 100`. The lesson's table is identical in every row, the last row is the answer (4). The table uses the same input as the first preset of the Single Number tab and model steps agree (res 4, 5, 7, 6, 4). The table needs XOR (a set or counter would also work but not in O(1) space), so it fits the topic. `watch.notice` words ("Flipped", "Both 1 (cancels)", "Lowest 1 bit", "Cleared") all exist in the legends; colour claims verified above (swatch issue F5).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 136 | Single Number | good | XOR cancels pairs; the taught variant. |
| 137 | Single Number II | good | Standard solution counts bits mod 3 (or two-variable state machine); good contrast with the XOR limit. Python result must be sign-converted when bit 31 is set (see F2). Order: Medium before Easy (F8). |
| 260 | Single Number III | good | XOR all, split by `x & -x`; the only row that uses the isolate-lowest-bit identity, which the lesson never teaches (F4). |
| 191 | Number of 1 Bits | good | Kernighan; taught. Tags: Divide and Conquer, Bit Manipulation. |
| 338 | Counting Bits | good | `dp[i] = dp[i >> 1] + (i & 1)` verified for 0..300; also `dp[i & (i-1)] + 1`. Tagged DP too; not duplicated in `dp-1d` rows of this lesson set. |
| 268 | Missing Number | good | XOR indices with values verified; the sum formula is equally standard (also an arrays row candidate), single listing in the curriculum. |
| 190 | Reverse Bits | good | Shift out and in 32 times verified; fixed 32 iterations so no masking needed in Python. |
| 371 | Sum of Two Integers | good, note incomplete | Xor/carry loop is the intended solution but hangs in Python for negatives without masking (F2). |
| 201 | Bitwise AND of Numbers Range | good | Common prefix verified (shift both until equal); uses shifts, not taught (F4). |
| 78 | Subsets | good | Mask solution is the topic's technique; also in Backtracking (justified: two methods for the same output; note should say so, F8). Output shape matches the panel. |
| 421 | Maximum XOR of Two Numbers in an Array | good | Prefix-set or trie greedy, verified. Also in Trie (justified: same problem, bit-greedy lens), but the note only says "see §13" (F8). |
No premium rows (`lc-snapshot.json` `paid: false` for all). No duplicates inside the topic. Quoted LC numbers in text: LC 136, 191, 78 (tab labels, panels match), LC 137 (pitfall 3: "With triples (LC 137)" correct), LC 231 (model comment only, not displayed).

## C5 consistency notes
Analogy mapping:
| Analogy element | Concept element |
|---|---|
| wall of switches | the number `res` / the bit row |
| pattern card | one array element `x` |
| "flip every switch that is up on my pattern card" | `res ^= x` |
| same card twice cancels | `x ^ x = 0` |
| "find the lowest one that is up and push it down" | `x &= x - 1` |
| number of pushes | `c` |
| (nothing) | subset mask, `2^n` masks, in/out of an item (F6) |
Step to code mapping: single `how[1]` -> lines `res = 0`, `for`, `res ^= x`, `return` (ok); popcount `how[2]`/`how[3]` -> `x &= x - 1`, `c += 1`, `while x` (ok); subsets `how[4]` -> `for mask in range(1 << n)` and `mask >> i & 1` (operators not explained, F4). `how[0]` (XOR identities) has no code line of its own, which is fine.
Contradictions: `core` "shifts multiply or divide by 2" vs Python floor semantics for negatives (hygiene, F2); chip vs Subsets tab (F1); step message vs real cause of cancellation (F3). A newcomer can predict the first two single-number rows from idea + how, but not the second popcount round without reading the borrow message, and cannot predict which chip a subset cell selects (F4).

## Unverified claims
- "`1 << 31` is negative" in JavaScript was not executed (no JS REPL used here); supported by MDN's 32-bit signed conversion statement but I did not quote it.
- LC statements and constraints (for example LC 190/191 input as unsigned 32-bit) were not fetched; fit judged from tags and reference solutions.

## Resolution
- F1: fixed. Complexity chip is per tab (O(n) single number, O(set bits) popcount, O(n * 2^n) subsets); `extra` states the subsets cost.
- F2: fixed. Popcount panel masks `x` to 32 bits (`c, x = 0, x & 0xFFFFFFFF`) with a preamble comment, so negatives terminate; `limits` and a new pitfall cover Python negatives (`~x == -x - 1`, `>>` floors, masking for LC 371/190); LC 371 row note says masking is needed. Model and panel agree on 0..255 (masking is a no-op there).
- F3: fixed. "Pair cancelling" is said only when `res == x`; otherwise the message says each bit position cancels in pairs of 1s.
- F4: fixed in part (bit 0 = least significant sentence added); how-steps for shifts, bit-i test, OR/NOT, set/clear/toggle, `n & -n` (LC 260) are todo.
- F5: fixed. Legend kinds now `soft` (set cells) and `dashed` (mask cells).
- F6: fixed in part. Line-3 message says chips update next step; analogy covers subsets. A separate step for `out = []` is todo.
- F7: fixed. Intro says "for numbers that fit a machine word"; `int.bit_count()` mentioned in `extra`.
- F8: fixed. Easy rows first, LC 231 added (verify in todo, GraphQL blocked), 421 and 78 notes rewritten.
- Also: `core`, `when`, `visualization` reworded in the curriculum JSON.
