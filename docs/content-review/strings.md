# strings: Advanced Strings (KMP, Rabin-Karp, Z, Manacher)

Reviewed: 2026-11-29 · Commit: 84c23ed · Sources used (cited): cp-algorithms prefix function https://cp-algorithms.com/string/prefix-function.html ; cp-algorithms Rabin-Karp https://cp-algorithms.com/string/rabin-karp.html ; cp-algorithms Z-function https://cp-algorithms.com/string/z-function.html ; Wikipedia Rabin-Karp https://en.wikipedia.org/wiki/Rabin%E2%80%93Karp_algorithm ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/str/chk.py`, model dump `.../str/dump.txt`, scratch vitest deleted); `lc-snapshot.json` tags. The Bullinaria PDF has no string-matching content. · Fetched, not cited: none. Not fetched: cp-algorithms manacher, Princeton algs4 53substring, Wikipedia KMP/Manacher (Manacher is not taught, so no claim depends on it). LeetCode statements not fetched. `tier0-code-panels.md` row: `strings [rk]` uses undefined `val` (F9).

## Scope contract
Title names four algorithms: KMP, Rabin-Karp, Z, Manacher. Subtitle/chip: "KMP, Z and Manacher O(n+m); Rabin-Karp O(n) expected." `idea.intro` says "This lesson shows two ways" (KMP, rolling hash).

| Technique | Taught how | Status |
|---|---|---|
| KMP failure table (build) | variants `kmp`, `period`; how-steps 1-4; by-hand table "aabaaa"; panel; analogy | taught |
| KMP search (text pointer never moves back) | variant `kmp`; how-steps 5-6; `why`; `extra` amortised argument | taught (build cost O(m) vs search O(n) not stated, F5) |
| Rabin-Karp rolling hash | variant `rk` (presets, step messages, formula bar, panel); `extra` paragraph 2; `limits`; pitfall 3 | taught by variant only: no how-steps, no by-hand row, base/modulus only in step text and panel (F4) |
| Z-function | nothing. Only in the complexity chip, undisplayed `core`, and LC 28 row note ("Z on p + '#' + s") | **absent** |
| Manacher | nothing. Only in the chip, undisplayed `core`/`when` ("linear-time palindromes"), and the LC 5 row note | **absent** |

Missing or only touched: Z-function, Manacher, palindromes in general, Rabin-Karp worst case and collision probability, base/modulus choice, KMP all-occurrences, Rabin-Karp as multi-pattern/2D.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 5 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | fail | 0 | 1 | 2 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

## Findings

### F1 (primary C2, also C4; Major) Title and chip name Z-function and Manacher; neither is taught
- Where: `curriculum.ts` strings `title` and `complexity` (both displayed); `explain.ts`, `index.ts` (variants kmp, period, rk only).
- Lesson says: title "Advanced Strings (KMP, Rabin-Karp, Z, Manacher)"; chip "KMP, Z and Manacher O(n+m)"; `idea.intro`: "This lesson shows two ways to use that idea".
- Problem: no variant, how-step, example or panel for z[i] or palindromic radii. `grep -i "z-function|manacher|palindrom|z algorithm"` over `src/lessons/strings/*` has no hit. The "two ways" sentence scopes them out only implicitly, while the title and chip promise four. Rows 28, 214, 5 and 647 mention them or need them.
- Evidence: coverage table above; cp-algorithms Z-function: z[i] is "the greatest number of characters starting from the position" i that match the start of the string, with a "[l, r) ... rightmost segment match" window and linear time; I ran Z on `p + '#' + s` and compared with `str.find` on 5000 random strings: 0 mismatches, so the row note is correct but unsupported by the lesson.
- Proposed fix: either add a Z tab (z-array of `aabxaab`, search via `p + '#' + s`) and a Manacher tab (odd/even centres, mirror, expansion), or retitle to "Advanced Strings (KMP, Rabin-Karp)" and drop Z and Manacher from the chip and from rows 5 and 647 (or mark them "next lesson").
- Status: open

### F2 (primary C1, also C5; Major) `why` and the chip present the rolling hash as the same speed-up as KMP; worst case O(nm) and the collision rate are never stated
- Where: `copy.tsx` `why`; `curriculum.ts` `complexity`; `explain.ts` `limits`, `extra`.
- Lesson says: "the rolling hash gives the same speed-up differently ... so only candidates with an equal hash ever cost a character check."
- Problem: KMP is O(n+m) guaranteed; Rabin-Karp is only expected linear and its worst case is O(nm) (many collisions, or many true hits when all occurrences are wanted). The chip says "expected" but the text never gives the worst case, the collision probability (about 1/modulus per window for a random hash) or why base and modulus matter (the demo uses modulus 97, which collides in about 1% of window pairs: 181 of 26^3 three-letter strings share the hash of "aba").
- Evidence: Wikipedia Rabin-Karp: "its worst-case time complexity is the product of the two lengths" and "the expected time of the algorithm is linear in the combined length of the pattern and text". cp-algorithms Rabin-Karp gives O(|t|+|s|) and uses p = 31, m = 1e9+9. My count: hash of "aba" mod 97 = 50, shared by 181 of 17576 strings.
- Proposed fix: add to `extra`: "Rabin-Karp is O(n+m) on average but O(nm) in the worst case, when many windows collide; a large prime modulus makes a false alarm about a 1-in-modulus event (this demo uses 97 so you can see one)." Change `why` to "gives a similar speed-up on average".
- Status: open

### F3 (primary C3, also C5; Major) `watch.notice` says matched cells turn green; they are dark blue
- Where: `explain.ts` `watch.notice`.
- Lesson says: "Blue cells are the matched prefix (green once a match is found)".
- Problem: found cells use state `answer`, drawn `--blue` (dark blue, white text); there is no green anywhere. The matched prefix is `--blue-soft` (light blue).
- Evidence: `Visual.tsx` `done ? 'answer' : 'soft'`; `ArrayStrip.css` `.array-strip__cell--answer { background: var(--blue) }`, `.array-strip__cell--soft { background: var(--blue-soft) }`; legend swatch `.legend i.ans { background: var(--blue) }`.
- Proposed fix: "Light blue cells are the matched prefix (solid blue once a match is found)".
- Status: open

### F4 (primary C2; Minor) Rabin-Karp is taught only by its tab: no how-steps, no by-hand example, hash formula not in the explainer
- Where: `explain.ts` `how` (title "How KMP works"), `example` (KMP table only), `extra` paragraph 2.
- Problem: the explainer never gives the formula `hs = ((hs - val(out)*top)*B + val(in)) mod Q`, never defines `top = B^(m-1) mod Q`, base or letter values; they exist only in the formula bar, step messages and panel. A newcomer reading idea/how cannot predict the first rows of the rk tab. Verified correct: dump `roll` steps, e.g. `hs = ((52 - 1*94) * 26 + 1) mod 97 = 73`, and `hashesOk` equals a from-scratch hash on every preset.
- Proposed fix: add a short "How the rolling hash works" list: hash a window as a base-B number mod Q; to slide, subtract the leading letter times B^(m-1), multiply by B, add the new letter; equal hashes get a character check.
- Status: open

### F5 (primary C1; Minor) Cost statements are partly imprecise
- (a) `extra`: "Plain restart-from-scratch search can need up to the text length times the pattern length, for example 1,000 x 500 = 500,000 compares." With n = 1000, m = 500 the maximum is (n-m+1)*m = 250,500 (I ran `a^1000` vs `a^499 b`: 250,500). Fix: "about 250,000".
- (b) `extra`: "Sliding the window one place right costs one subtraction and one addition" omits the multiplication by the base and the mod (the formula bar shows `* 26`). Fix: "a subtract, a multiply and an add".
- (c) `why`: "So KMP never re-reads text": the pointer `i` never moves back, but one text character is compared several times during a fallback chain (FALLBACKS stat, 3 in preset 1). Say "the text pointer never moves back".
- (d) KMP total cost: the 2n bound is given for the search only (I measured 1999 for n = 1000); building the table is O(m) by the same argument and the total O(n+m) is only in the chip.
- Evidence: `chk.py` counts; dump preset 1 stats `FALLBACKS=3`; cp-algorithms prefix function: the final algorithm "only performs O(n) actions" because the value can grow by at most one per step.
- Status: open

### F6 (primary C1; Minor) Pitfall 4 quotes the wrong border
- Where: `copy.tsx` pitfall 4.
- Lesson says: "`abcabcab` has a border of 2 but is not a repeat."
- Problem: the relevant quantity is `lps[-1]`, which is 5 for `abcabcab` (border "abcab"); n - 5 = 3 does not divide 8. A learner who applies the stated rule with 2 gets n - 2 = 6, which also does not divide 8, so the example still works by luck, but "border of 2" contradicts the tab's own message ("lps[-1] = 5 gives a candidate period of 3").
- Evidence: dump period "abcabcab (no)" final step; independent lps `[0,0,0,1,2,3,4,5]`.
- Proposed fix: "`abcabcab` has lps[-1] = 5, so the candidate period is 3, which does not divide 8."
- Status: open

### F7 (primary C3; Minor) Legend swatch "Matched prefix" is white; the cells are light blue
- Where: `model.ts` `BRIEF_KMP` (`kind: 'range'`); `TraceLesson.tsx` `LEGEND_CLASS.range = ''`; `styles.css` `.legend i`.
- Problem: `''` gives a plain surface swatch, while matched cells are `--blue-soft`. Same issue for rk "Window in play". Also the rk counter `WINDOWS HASHED` is 0 at the step "Hash the first window" (counts only `cmp` steps).
- Proposed fix: map `range` to `soft` for these legends; count the first window when hashed.
- Status: open

### F8 (primary C4; Minor) Row order and fit: 647 and 5 do not use this lesson's techniques; hardest KMP row is last
- Where: `curriculum.ts` strings rows: 28 Easy, 459 Easy, 214 Hard, 187 Med, 1044 Hard, 686 Med, 5 Med, 647 Med, 1392 Hard.
- Problem: Hard 214 comes before Medium rows; 1392 is labelled Hard but is the simplest KMP application (`lps[-1]`) and belongs next to 459. 647's note ("Expand around each of the 2n-1 centers") names a technique that is not KMP, RK, Z or Manacher (fit weak: the standard solution is expand-around-centre or DP; Manacher is optional and the note does not say how). 5's note offers Manacher O(n), which the lesson does not teach (F1). 5 is also a row in `dp-intervals-bitmask` (interval DP): justified (different technique), still note it.
- Evidence: `lc-snapshot.json` tags: 647 `Two Pointers, String, Dynamic Programming` (no Manacher, no String Matching tag); 5 `Two Pointers, String, Dynamic Programming, Manacher`; 214 `Rolling Hash ... Manacher, Z Algorithm, KMP`.
- Proposed fix: order 28, 459, 1392, 686, 187, 5, 647, 214, 1044; if Manacher is not added, drop 647 or reword it as "palindrome counting, a Manacher exercise".
- Status: open

### F9 (primary C5, also C1; Minor) Panels: `val` undefined in the rk panel; the `period` tab never explains why n - lps[-1] is the period
- Where: `model.ts` `RK_CODE` line 5 and 9; `REPEAT_CODE` last line; `explain.ts` `how`.
- Problem: run exactly as shown, `rabin_karp('abc','b')` raises `NameError: name 'val' is not defined` (tier0 hit). Supplying `val = lambda c: ord(c)-96` it is correct. No how-step covers the repeat check; the formula appears only in the code panel, pitfall 4 and tab messages.
- Evidence: `chk.py` first line of output; with `val` supplied, rk, KMP and repeated panels equal `str.find` / divisor-block brute force on 20000 random strings over `ab`/`abc` (0 mismatches).
- Proposed fix: add `val = lambda c: ord(c) - 96` as the first panel line (or a comment); add a how-step "the shortest period of s is n - lps[-1] if that divides n".
- Status: open

### F10 (primary C5; Info) Empty inputs
- Panels run on empty and single-character inputs under `signal.alarm(2)`: no hang. `kmp_search('a','')` raises IndexError (find returns 0) and `repeated('')` raises IndexError; LC 28 and LC 459 guarantee length >= 1, so no change needed. The rk panel returns 0 for an empty pattern, like `find`. Single-character cases correct in all three panels.

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| `lps[j]` "longest piece that is both a beginning and an ending of the first j+1 letters (not counting the whole thing)" (0-based, proper) | cp-algorithms: "a proper prefix of s[0 … i] ... that is also its suffix"; independent `bruteLps` | true |
| "Set k to lps[k-1], the next-longest border"; pitfall "not lps[k]" | panel vs `str.find`, 20000 random strings; model fuzz 4000 cases `kmp fuzz bad 0` | true |
| "i walks the text and never moves back" | dump: `i` non-decreasing; stat "TEXT i (NEVER BACK)"; `model.test.ts` | true |
| "for a text of 1,000 letters KMP does at most about 2,000 compares" | `chk.py`: 1999 for `a^1000`, `a^499 b`; cp-algorithms "can decrease at most n times" | true |
| By-hand table "aabaaa" (all 5 rows, final `0 1 0 1 2 2`) | recomputed with the lesson's loop: rows (k before, lps) = (0,1), (1,0), (0,1), (1,2), (2,2) | match; different input from the presets, same prefix as preset 1 pattern `aabaaab` whose table is `0 1 0 1 2 2 3` |
| Analogy: phrase "aabaaab", tally 5, speaker says "b", drop to 2, next needed "b" | dump preset 1 steps 21-22: `k = lps[4] = 2`, then `s[5]='b' equals p[2]` | true |
| Rolling update (remove leading, shift, add trailing) and `top = B^(m-1) mod Q` | dump rk roll steps; `hashesOk` on every preset; cp-algorithms uses polynomial hash with p and m | true |
| "the false-alarm preset has a real collision" | dump: "bbd" and "aba" both hash 50, differ at offset 0; true match at 6 | true |
| JS `%` negative remark | `node -e "(-5)%97"` prints -5; Python `%` is non-negative | true |
| LC 28 "Z on p + '#' + s"; LC 459 `n % (n - lps[-1]) == 0 and lps[-1] > 0`; LC 214 "LPS of s + '#' + reverse(s)"; LC 1392 "last value of the LPS array" | each run against brute force on 5000 random strings | 0 mismatches |
| Labelled tabs: "KMP search, LC 28" returns first index or -1; "Failure table, LC 459" returns bool | panels run in a fresh namespace | output shape matches |
| `step.line` indices | dump `L` values vs `code` arrays (kmp 1,3,4,5,6,8,9,10,11; rk 1,2,5,6,8,9,10) | all in range and on the right statement |
| `verify.ok` for every preset (12 runs) | dump | all true |
| Cost chip "Rabin-Karp O(n) expected" | Wikipedia: average O(n), worst O(mn) | true as stated, worst case missing (F2) |

## Features checked
- Variants: kmp (4 presets), period (4 presets, label "STRING" with no text field, only presets: `inputLabel` shows STRING but there is no typed input; Minor, harmless), rk (4 presets). No `custom` input anywhere.
- Hash arithmetic bar (`ARITHMETIC`) exists via `Work`. Predict-the-decision prompts exist for kmp, period and rk.
- Z tab, Manacher tab, all-occurrences search: do not exist (F1).

## Data hygiene (fields the learner does not see)
- `core` describes Z and Manacher in a sentence each ("Z-function — match length with the whole string at each index", "Manacher — palindromic radii reusing mirror information"): correct but untaught. `when` "linear-time palindromes" untaught. `template` is the lps loop, correct. `visualization` ("failure links") fine.

## C3 by-hand table recomputation
Ran the lesson's loop on `aabaaa` in `chk.py`: i=1 'a' k 0->1; i=2 'b' k=1 falls to lps[0]=0, still differs -> 0; i=3 'a' 0->1; i=4 'a' 1->2; i=5 'a' k=2, p[2]='b' differs, falls to lps[1]=1, p[1]='a' equal -> 2. Final `0 1 0 1 2 2`; every row in the lesson matches. The table needs KMP (border fallback in rows 2 and 5). Presets: kmp results 3, -1, 3, 3; period true, false, true, false; rk 3, -1... (3, 6, -1, -1); all equal brute force. `watch.notice` terms: "Comparing" is the orange pair, `hs`/`hp` brackets, "False alarm" preset exist; the colour claim "green" is wrong (F3).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 28 | Find the Index of the First Occurrence | good | Tab 1; tags include KMP and Z; note true. |
| 459 | Repeated Substring Pattern | good | Tab 2; note true (verified). |
| 214 | Shortest Palindrome | good | Standard KMP trick; note true; Hard placed early (F8). |
| 187 | Repeated DNA Sequences | good | Rolling hash or 2-bit encoding both valid; the common solution is a set of 10-char slices; rk tab names it. |
| 1044 | Longest Duplicate Substring | good | Binary search + rolling hash standard; needs collision handling, which the rk tab stresses. |
| 686 | Repeated String Match | good | KMP/RK on the repeated string is standard. Not in the checklist but a row. |
| 5 | Longest Palindromic Substring | weak | Expand-around-centre is standard; Manacher untaught (F1, F8); duplicate in dp-intervals-bitmask. |
| 647 | Palindromic Substrings | weak | Technique in the note is not this lesson's (F8). |
| 1392 | Longest Happy Prefix | good | `lps[-1]` exactly; Hard label, simplest KMP row (F8). |
No premium rows. Easy rows exist (28, 459); no Easy or Medium row for Z. LC numbers in labels (28, 459, 187) are right; the rk tab "as in LC 28 and LC 187" is fine.

## C5 consistency notes
Analogy (listening for a phrase):
| Analogy element | Concept element |
|---|---|
| speech, one word at a time | text, pointer `i` |
| phrase | pattern |
| tally of words heard in a row | `k` |
| cheat sheet "what do I drop to" | `lps` |
| dropping tally to 2 not 0 | `k = lps[k-1]` |
| Not mapped: rolling hash, Z, Manacher; "words" stand for letters. |
Step-to-code (kmp panel): how-step 1 -> lines 1 and 5 (`lps[i] = k`); 2 -> line 2; 3 -> line 3 (`while`); 4 -> lines 4-5; 5 -> lines 6-9; 6 -> lines 10-11. In order. Period and rk panels have no how-steps (F4, F9). Running the how-steps on `aabaaa` reproduces the by-hand rows. A newcomer can predict the first two rows (k grows to 1, then fall back). `idea`, `limits`, `why`, `pitfalls` agree except F2 (cost framing) and F6.

## Unverified claims
- Manacher claims in the chip ("O(n+m)" for Manacher is for one string, O(n)) not checked against cp-algorithms manacher or Wikipedia (page not fetched; the algorithm is not taught).
- LeetCode statements and constraints (needle length >= 1) not fetched; stated from memory, so only the Info note F10 depends on it.
- Princeton algs4 and Wikipedia KMP not fetched; KMP claims rest on cp-algorithms plus brute force.

## Resolution
- F1: fixed. Retitled to "Advanced Strings (KMP, Rabin-Karp)"; chip, `when`, `core`, `visualization` no longer name Z or Manacher; limits notes they are not covered. Z tab, Manacher tab and LC 5/647 moved to the TODO file (rows removed).
- F2: fixed. `extra` now states expected O(n+m) vs worst O(nm), mandatory verification, modulus choice and the 181-of-17,576 collision count for modulus 97; `why` says "similar speed-up on average"; chip updated.
- F3: fixed. `watch.notice` now says light blue prefix, solid blue when found.
- F4: fixed in one sentence (base-26 letters mod Q=97 in `extra`); full how-steps and by-hand example in the TODO file.
- F5: fixed. 250,000 figure, subtract/multiply/add, "text pointer never moves back", table build is O(m), total O(n+m).
- F6: fixed. Pitfall 4 quotes lps[-1] = 5, candidate period 3, and why n - lps[-1] is the period.
- F7: fixed. "Matched prefix" uses the soft swatch; the rk legend now reads "Characters matched in the check" (soft) and "First differing character" (hot) because the window itself is drawn as a bracket, not a filled cell; WINDOWS HASHED counts the first window.
- F8: fixed. Rows ordered Easy, Medium, Hard (28, 459, 686, 187, 214, 1044, 1392); 5 and 647 removed (TODO). No Easy added (28 and 459 are Easy).
- F9: fixed. rk panel has a `val` preamble; period tab message, status invariant and pitfall 4 explain why n - lps[-1] is the period; a full how-step is in the TODO file.
- F10: not an issue (inputs satisfy the LeetCode constraints).
