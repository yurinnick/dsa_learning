# math-matrix: Math, Matrix & Geometry

Reviewed: 2026-11-29 · Commit: 84c23ed · Sources used (cited): Wikipedia Transpose https://en.wikipedia.org/wiki/Transpose ; Wikipedia Exponentiation by squaring https://en.wikipedia.org/wiki/Exponentiation_by_squaring ; cp-algorithms https://cp-algorithms.com/algebra/binary-exp.html ; Wikipedia Euclidean algorithm https://en.wikipedia.org/wiki/Euclidean_algorithm ; LeetCode GraphQL statements (constraints) for 48, 54, 73, 50, 149 ; `docs/content-review/lc-snapshot.json` tags ; code I ran (scratchpad `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/mm/`: `py.py`, `chk2.py`, model dump `dump.txt`, `dump.json`). The Bullinaria PDF has nothing on this topic. · Fetched, not cited: Wikipedia Rotation matrix, Reflection (mathematics), Cross product, Collinearity (all 200; no sentence needed or no sentence found: the "two reflections compose into a rotation" claim in `why` was verified by running code instead). `tier0-code-panels.md` has no row for math-matrix (no lint hits).

## Scope contract
Concepts the title (and `when`, `core`, `complexity`) name: **Math** (number theory, fast power / exponentiation by squaring, gcd, modular arithmetic, counting formulas), **Matrix** (in-place transpose then reverse, layer-by-layer spiral bounds), **Geometry** (the only geometry word anywhere is LC 149's row note, "reduced fractions (gcd)"). Taught: rotate by transpose + reverse (variant, how-steps 1-2, by-hand table), spiral with four bounds and two guards (variant, how-steps 3-4), set matrix zeroes with first row/column markers and two flags (variant, how-steps 5-6).
Missing or only touched: see the coverage table.

| Family / technique | Variant tab | How-step | Explainer / copy text | LeetCode row only | Verdict |
|---|---|---|---|---|---|
| Matrix: rotate (transpose + reverse) | yes (LC 48) | 1-2 | idea, analogy, example, limits, pitfalls 1-2 | 48 | taught |
| Matrix: spiral bounds | yes (LC 54) | 3-4 | idea, pitfall 3 | 54 | taught |
| Matrix: set zeroes markers | yes (LC 73) | 5-6 | pitfall 4 | 73 | taught |
| Math: fast exponentiation by squaring, negative exponent | no | no | no (only chip "O(log n) for powers") | 50 | **absent** |
| Math: gcd / Euclid, `O(log min(a,b))` | no | no | no | 149 (note only) | **absent** |
| Math: modular arithmetic | no | no | no (only undisplayed `core`) | none | **absent** |
| Math: primes / sieve, factors of 5, digit-square cycle, big-number carry | no | no | no | 204, 172, 202, 43, 66, 67 | **absent** |
| Geometry: collinearity (cross product or gcd-normalised slope) | no | no | no | 149 | **absent** |
| Geometry: Python `//`, `%`, `pow` with negatives, float-vs-integer slopes | no | no | no | none | absent |

`grep -iE "gcd|euclid|expon|squaring|geometr|cross product|collinear|slope|modul|prime|sieve|power|pow\("` over `src/lessons/math-matrix/` returns no match at all. The lesson's idea intro, analogy, how, when, limits, extra, why and pitfalls are about matrices only.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 4 |
| C2 Matches title | fail | 0 | 2 | 1 |
| C3 Example matches topic | warn | 0 | 0 | 3 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 1 |

All three panels, all 12 presets, custom sizes 1..6 and 2000 random inputs per variant agree with independent references (see Verified OK); the matrix content that is taught is correct. The failures are about what is not taught.

## Findings

### F1 (primary C2, also C1; Major) "Math" is named in the title but no math technique is taught
- Where: title "Math, Matrix & Geometry"; `explain.ts` (all fields); `index.ts` variants; `curriculum.ts` `complexity`.
- Lesson says: chip "O(log n) for powers; O(mn) matrix passes." (displayed); `core` (undisplayed): "exponentiation by squaring, gcd, modular arithmetic"; LeetCode rows 50, 43, 66, 67, 204, 172, 202.
- Problem: there is no variant, how-step, example or pitfall for exponentiation by squaring, gcd, modular arithmetic, sieve or digit/carry arithmetic. The learner sees a chip about powers on a page that never mentions a power, then seven LeetCode rows whose only teaching is a one-line note. Missing facts a learner needs for those rows: squaring halves the exponent (`x^n = (x^2)^(n/2)`, times `x` when n is odd) so O(log n) multiplications instead of O(n); a negative exponent is handled as `(1/x)^(-n)` and `n = -2^31` must be negated carefully in fixed-width languages (Python is fine); gcd by Euclid `gcd(a, b) = gcd(b, a % b)` in O(log min(a, b)) steps; Python `//` and `%` floor toward negative infinity (`-7 // 2 == -4`, `-7 % 2 == 1`).
- Evidence: cp-algorithms binary-exp: "using only $O(\log n)$ multiplications (instead of $O(n)$ multiplications required by the naive approach)"; Wikipedia Exponentiation by squaring: "If the exponent is negative then we can reuse the previous formula by rewriting the value using a positive exponent. That is, x^n = (1/x)^(-n)"; Wikipedia Euclidean algorithm: the step count is "no more than five times the number of digits (base 10) of the smaller integer" (Lame, 1844). I ran reference solutions for the rows: `myPow` matches `x**n` for 6 bases and n in -20..20; sieve matches trial division for n < 500; factor-of-5 count matches `math.factorial` for n < 400; multiply-strings with result index `i+j`, `i+j+1` matches `a*b` for 0..149; Floyd on digit squares matches a seen-set for 1..2999; plus-one matches `n+1` for 0..2999. The standard solutions all work, but none of it is on the page. `-7 // 2, -7 % 2, pow(2, -2)` printed `-4 1 0.25`.
- Proposed fix: add two variants, "Fast power, LC 50" (trace `x`, `n`, `result` while n halves; panel `def my_pow(x, n): if n < 0: x, n = 1 / x, -n; r = 1.0; while n: if n & 1: r *= x; x *= x; n >>= 1; return r`) and "gcd, Euclid" (trace `(a, b) -> (b, a % b)`), each with a how-step stating the cost (O(log n) multiplications; O(log min(a, b)) steps). Or retitle to "Matrix Tricks" and move rows 202, 50, 43, 66, 67, 204, 172 to a separate math lesson. Minimum fix if neither is possible: state in the intro that math and geometry are practised through the LeetCode table only, and move the "O(log n) for powers" chip claim out of the displayed chip.
- Status: open

### F2 (primary C2; Major) "Geometry" is named in the title but nothing geometric is taught
- Where: title; `explain.ts`; LC 149 row note.
- Lesson says: only "For each point, hash slopes as reduced fractions (gcd)." (LC 149 row).
- Problem: no collinearity test, cross product, slope or gcd normalisation appears in any lesson text, tab or panel. "Rotate image" is a matrix permutation, not a geometry lesson. The one geometry row (Hard) states a technique without saying why the slope must be a reduced integer fraction (and why not a float, why `dx = 0` needs a rule, why the sign of `dx` must be normalised).
- Evidence: `chk2.py`: gcd-normalised slope counting (`dx, dy` divided by `gcd`, sign-normalised so `dx > 0` or `dx == 0 and dy > 0`) equals the cross-product brute force `dx1*dy2 == dy1*dx2` on 2000 random point sets in [-4, 4]^2 (0 mismatches). Floats fail: for P = (0,0), (94911151, 94911150), (94911152, 94911151) the float slopes compare equal (`True`) although the exact cross-product test says not collinear (`False`). LeetCode 149 constraints: "-10^4 <= xi, yi <= 10^4. All the points are unique." so with that range floats happen to survive, which is exactly why learners get away with them and fail elsewhere.
- Proposed fix: add a "Max points on a line, LC 149" variant or at least a how-step "two points define a line; three points A, B, C are collinear iff `(B.x-A.x)*(C.y-A.y) == (B.y-A.y)*(C.x-A.x)` (cross product zero); counting by slope needs `(dy, dx)` divided by `gcd` and with a fixed sign, never a float". Otherwise drop "Geometry" from the title.
- Status: open

### F3 (primary C2, also C1; Minor) Complexity chip names untaught costs and reuses `n` for two meanings
- Where: `curriculum.ts` `complexity` (displayed chip).
- Lesson says: "O(log n) for powers; O(mn) matrix passes."
- Problem: "O(log n) for powers" has no matching tab or text (F1). In the same sentence `n` is an exponent while on the page `n` is also the side of the square in rotate (`n x n`), and rotate's cost is O(n^2), which the chip writes as O(mn) with an `m` the rotate tab never defines (`extra` says only "grows with the number of cells"). Spiral is m x n; zero-matrix is m x n.
- Evidence: panels: rotate does `n(n-1)/2 + n*(n//2)` swaps (4 x 4: 6 + 8 = 14, stats tile `SWAPS NEEDED = 14`); spiral reads each of m*n cells once; set zeroes makes about 2mn passes.
- Proposed fix: "Matrices: O(m * n) time, O(1) extra space (rotate is n x n, so O(n^2)). Powers: O(log n) multiplications." and add the m x n definition to `extra`.
- Status: open

### F4 (primary C1, also C5; Minor) Rotate needs a square matrix, never stated
- Where: `explain.ts` `limits.body`, `idea`; rotate panel.
- Lesson says: nothing about shape; the custom input label is "or type n (1 to 6)".
- Problem: the in-place transpose-then-reverse works only for `n x n`. On a rectangle the shown panel silently returns a wrong, non-rotated result. LeetCode 48 guarantees `n == matrix.length == matrix[i].length`.
- Evidence: I ran the panel exactly as shown: `rotate([[1,2,3],[4,5,6]])` returns `[[4, 1, 3], [5, 2, 6]]` (no error; a correct rotation is `[[4,1],[5,2],[6,3]]`). On 3000 random n x n matrices (values -5..5) the panel equals `[list(r) for r in zip(*m[::-1])]` (0 mismatches). Constraint text (GraphQL): "n == matrix.length == matrix[i].length, 1 <= n <= 20".
- Proposed fix: add to `limits`: "This rotate is for a square grid (n x n). A non-square grid changes shape when it turns, so it needs a new grid."
- Status: open

### F5 (primary C1; Minor) Pitfall 4 overstates the effect of zeroing the margins early
- Where: `copy.tsx` pitfalls[3].
- Lesson says: "Zeroing them early would turn every cell zero."
- Problem: zeroing the first row (or column) early marks every column (or row), so the whole interior becomes zero, but the other margin keeps its values. It is not "every cell". It is also not the only failure: not saving the flags first is wrong in a different way.
- Evidence: `chk2.py`: applying the margins before the interior pass differs from the reference on 1035 of 3000 random matrices; the output is entirely zero in only 435 of them. Dropping the saved `row0`/`col0` flags (the previous sentence in the same pitfall) differs on 1674 of 3000, so that half of the pitfall is confirmed.
- Proposed fix: "Zeroing the first row or column early would make every cell in the rest of the grid look marked, so the interior turns zero."
- Status: open

### F6 (primary C1; Minor) `limits` names only the single-row failure of the missing guards
- Where: `explain.ts` `limits.body`.
- Lesson says: "Spiral loops need the two guards, or a single row gets read twice."
- Problem: the `top <= bot` guard protects a single row and the `left <= right` guard protects a single column; each guard alone is not enough. Pitfall 3 says "single row or column", so `limits` and pitfall 3 differ.
- Evidence: `chk2.py`: without the top guard `[[1,2,3,4]]` reads `[1, 2, 3, 4, 3, 2, 1]`; without the left guard `[[1],[2],[3],[4]]` reads `[1, 2, 3, 4, 3, 2]`. Removing the opposite guard in each case still gives the right answer (`[1, 2, 3, 4]`), so the guards are not interchangeable.
- Proposed fix: "the bottom-row guard stops a single row being read twice, and the left-column guard does the same for a single column."
- Status: open

### F7 (primary C1; Minor) "reverse the rows first" is ambiguous and can give the wrong turn
- Where: `copy.tsx` pitfalls[1].
- Lesson says: "Transpose then reverse rows is clockwise. For counter-clockwise, reverse the rows first or reverse the columns instead."
- Problem: how-step 2 uses "reverse every row" for reversing the cells inside each row. "Reverse the rows first" read the other way (reverse the order of the rows, i.e. flip vertically) followed by a transpose is clockwise, not counter-clockwise. "Reverse the columns instead" is also unclear (after the transpose it must mean flip vertically, reversing the order of the rows).
- Evidence: `chk2.py` on `[[1,2,3],[4,5,6],[7,8,9]]`: transpose then reverse each row = `[[7,4,1],[8,5,2],[9,6,3]]` (clockwise); reverse each row then transpose = `[[3,6,9],[2,5,8],[1,4,7]]` (counter-clockwise); transpose then reverse the order of the rows = the same counter-clockwise result; reverse the order of the rows then transpose = clockwise.
- Proposed fix: "For counter-clockwise, reverse each row first and then transpose, or transpose and then flip the grid upside down (reverse the order of the rows)."
- Status: open

### F8 (primary C3; Minor) Legend swatches do not match the cells they name
- Where: `model.ts` legends; `src/lessons/TraceLesson.tsx` `LEGEND_CLASS`; `src/styles/styles.css` `.legend i`; `src/components/visuals/Grid.css`; `explain.ts` `watch.notice`.
- Lesson says: legend "Already swapped", "Already read", "Zeroed" (kind `range`), "Marker or original zero" (kind `seen`); notice: "Cells in the Already swapped, Already read or Zeroed colour are finished ... in set zeroes the Marker or original zero cells show the notes."
- Problem: kind `range` maps to the empty class, so the swatch is a white square (`.legend i { background: var(--surface) }`), but the cells it names are `grid-kit__cell--visited` (solid blue, white text). "Marker or original zero" is a blue-soft circle with blue border (`round soft`), but the cells are `grid-kit__cell--frontier` (`border-color: var(--orange); background: var(--orange-soft)`), which is orange-tinted and sits next to the orange "Checking" cell the notice calls "in play". "Swapping now / Reading now / Checking" (orange) and the outlines (blue 3px, `grid-kit__outline`) do match. In set zeroes an original zero in the interior (preset 0, m[1][1]) is plain until it is zeroed, although the legend says "original zero".
- Evidence: CSS lines quoted above; same defect as in the bit-manipulation ledger (F5).
- Proposed fix: give `range` a blue swatch (`.legend i.range`) or reuse kinds `answer` for solid blue, add an orange-soft kind for "Marker or original zero", and word it "Zero in the first row or column (marker or original)".
- Status: open

### F9 (primary C3; Minor) Spiral guard messages say a row or column "remains" when its range is empty
- Where: `model.ts` `spiralFor`, messages at lines 209-211 and 218-220.
- Lesson says: "left (0) <= right (2): a distinct left column remains." (1 x 4 preset, step 10) and "top (1) <= bot (3): a distinct bottom row remains." (4 x 1 preset, step 8).
- Problem: in both steps the next step says the range is empty and nothing is read ("The range for the left edge is empty (bot 0 is above top 1)", "The range for the bottom edge is empty (right -1 is left of left 0)"). The decision step's `answer` is `read` even though no cell is read, so the predict options "Read the bottom/left edge / Skip it" are answered "read" for an edge that does not exist. Also, on these presets the `left`/`bot` bound still moves (`bot` becomes 2, `left` becomes 1) although nothing was read, which the how-step "moving one bound inward after each" hides.
- Evidence: `dump.txt` spiral 2 steps 9-12 and spiral 3 steps 8-10 (quoted above). Panel output still equals the reference on both presets.
- Proposed fix: say "the guard only compares the bounds; here the range is empty, so nothing is read" or compute the guard message from the remaining cell count.
- Status: open

### F10 (primary C3, also C5; Minor) No preset exercises both margin flags, a zero at (0,0) or a negative-free "all zero" edge
- Where: `model.ts` `ZERO_INPUTS`, `zeroesPresets`.
- Lesson says: presets "Zero inside", "Zero in the first row", "Zeros in column 0 and inside", "No zeros"; pitfall 4 and how-step 6 hinge on `row0` and `col0`.
- Problem: `row0 = True` and `col0 = True` together (a zero at m[0][0] or one in each margin) never occurs in a preset, though that is the case where the order "interior, then row, then column" and the flags matter most. Preset 2 is named "Zeros in column 0 and inside" but has a single zero in column 0.
- Evidence: `dump.txt` zeroes 0..3: flags (False, False), (True, False), (False, True), (False, False). Panel on `[[0,1],[1,1]]` returns `[[0, 0], [0, 1]]` (correct).
- Proposed fix: add preset `[[0, 2, 3], [4, 5, 6], [7, 0, 9]]` ("Zero in the corner") and rename preset 2 to "Zero in column 0 and inside".
- Status: open

### F11 (primary C4; Minor) Row order does not rise from easy to hard
- Where: `curriculum.ts` problems for math-matrix.
- Lesson says: the order 48 Med, 54 Med, 73 Med, 202 Easy, 50 Med, 43 Med, 66 Easy, 67 Easy, 149 Hard, 204 Med, 172 Med.
- Problem: Easy rows (202, 66, 67) sit among the Mediums, and 149 (Hard) comes before two Mediums. An Easy row exists, so the topic is not missing an Easy, but the order does not teach progressively. The rows are grouped by technique instead (matrix, then math).
- Evidence: `curriculum.ts` lines 2350-2432; `lc-snapshot.json` difficulties.
- Proposed fix: order 66, 67, 202, 48, 54, 73, 50, 172, 204, 43, 149 (and put the matrix rows first only if the math rows are removed).
- Status: open

### F12 (primary C4; Minor) Thin or weak notes: 50 (negative n), 149 (why gcd), 202 (fit and duplicate)
- Where: `curriculum.ts` rows 50, 149, 202.
- Lesson says: 50: "Exponentiation by squaring."; 149: "For each point, hash slopes as reduced fractions (gcd)."; 202: "Cycle detection on the digit-square map."
- Problem: row 50 is the only place squaring appears and says nothing about the negative exponent (the statement allows `-2^31 <= n <= 2^31-1`, so `n < 0` is tested) or why it is O(log n); row 149 does not say why reduced integers rather than floats, or how `dx = 0` and signs are handled; row 202 is a cycle-detection problem (tags: Hash Table, Math, Two Pointers, Floyd's Cycle Finding Algorithm) that is also listed in `fast-slow-pointers`; there it is justified, here its link to math, matrix or geometry is only the digit-square function, so fit is weak. Rows 43, 66, 67 (string and carry arithmetic) fit "Math" by tag only and have no lesson content behind them.
- Evidence: tags from `lc-snapshot.json`: 50 `['Math','Recursion']`; 149 `['Array','Hash Table','Math','Geometry','Euclidean Algorithm','Greatest Common Divisor']`; 202 as above. GraphQL: 50 "-2^31 <= n <= 2^31 - 1 ... Either x is not zero or n > 0". Reference solutions I ran for all rows pass (F1 evidence). Fast-slow ledger line: "202 is also in math-matrix".
- Proposed fix: notes: 50 "Halve n each step, square x, multiply into the result when n is odd; for n < 0 invert x and negate n"; 149 "Divide dy and dx by their gcd and fix the sign so the same line gives the same key; floats can merge different slopes"; 202 "Optional here: it is a cycle problem, kept for the digit-square simulation; see fast-slow-pointers".
- Status: open

### F13 (primary C5; Minor) Analogy covers two of the three tabs and its first element does not map physically
- Where: `explain.ts` `analogy`.
- Lesson says: "Hold a printed photo. Flip it over a diagonal line, like folding a corner to the opposite corner. Then mirror every row left to right."
- Problem: mapping: photo = matrix; pixel = cell; diagonal flip = transpose loop; row mirroring = second loop; onion layer = spiral bounds. Nothing maps to set zeroes (markers in the first row and column). Physically flipping a print over a diagonal axis turns it onto its back, so the picture does not make the transposed grid; the text is true only as a 2-D reflection. The two-reflections claim itself is right (transpose then reverse rows equals the clockwise rotation on all random n x n tests above).
- Evidence: `py.py` 3000 random n x n: panel equals `zip(*m[::-1])`.
- Proposed fix: "Imagine reflecting the picture in a mirror laid along the diagonal, then in a vertical mirror: two reflections make a quarter turn." Add a one-line analogy for markers (sticky notes left on the first row and column margins).
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "swap `m[i][j]` with `m[j][i]` for `j > i` ... transpose" | Wikipedia Transpose: "can be obtained by reflecting the elements along its main diagonal. Repeating the process on the transposed matrix returns the elements to their original position" | ok |
| "Swapping every pair swaps each one twice and gives the original grid back" | `chk2.py`: full-range transpose returns the input | ok |
| Transpose then reverse every row is a clockwise quarter turn | `chk2.py` on 3 x 3 = `[[7,4,1],[8,5,2],[9,6,3]]`; model `verify` against `out[i][j] = in[n-1-j][i]` | ok |
| "A 4 x 4 rotate does 6 swaps ... and 8 ... 14 in all" | dump: stats `SWAPS NEEDED = 14`, 14 swap steps; 6 = 4*3/2, 8 = 4*(4//2) | ok |
| By-hand table: swaps 0, 3, 6 and the three grids | `rotateFor` dump preset 0 (3 swap steps in the transpose, 3 in the reversal, final `[[7,4,1],[8,5,2],[9,6,3]]`) | ok, no difference |
| Rotate panel (9 lines) | ran exactly as shown (no imports needed): 3000 random n x n, values -5..5, vs `zip(*m[::-1])`; also n = 1, 2 | 0 mismatches |
| Spiral panel | ran as shown: 3000 random R x C (1..7) with negatives vs a pop-and-rotate reference; `[]` raises IndexError, `[[]]` returns `[]` | 0 mismatches; empty input outside LC constraints (1 <= m, n) |
| Set-zeroes panel | ran as shown: 3000 random matrices vs row/column-set reference; `[[0]]`, `[[1,0,3]]`, `[[1],[0],[3]]` correct | 0 mismatches |
| Negative / zero inputs under `signal.alarm(2)` | all panels are bounded loops over `range`, no hangs; negative entries only compared to 0 | ok |
| All 12 preset traces and custom sizes 1..6 | model `verify.ok` true for all; 2000 random matrices per variant through `rotateFor`, `spiralFor`, `zeroesFor` | 0 failures |
| Step-to-line mapping (rotate lines 1,2,4,5,7,8; spiral 2,3,4-18; zeroes 1-18) | compared `step.line` to each panel's 0-based text | every step points at the matching line |
| "Reading ahead is safe because only the first row and column are written" | the scan starts at (1,1); markers go to column 0 and row 0 | ok |
| "In set zeroes, save `row0` and `col0` before writing markers" | `chk2.py` no-flags version differs on 1674 of 3000 | ok |
| Spiral guards required | `chk2.py` (F6) | ok |
| LC 48, 54, 73 tab labels | statements: 48 n x n in place, 54 returns a flat list of m x n, 73 in place m x n; panels match output shape and guarantees | ok |
| LeetCode rows 43, 50, 66, 149, 172, 202, 204 standard solutions | `chk2.py` reference runs (F1, F2 evidence) | all pass |

## Features checked
- Tabs: rotate (LC 48), spiral (LC 54), set zeroes (LC 73): exist. Custom size input for rotate and spiral (1..6): exists and clamps; set zeroes has presets only (label "MATRIX", no free text; the label implies a choice, it matches the preset control).
- Predict options on spiral ("Read the bottom/left edge" / "Skip it") and set zeroes ("Make it zero" / "Keep it"): exist; spiral options misleading on empty ranges (F9).
- Stats tiles (swaps so far / needed, extra memory, cells read, bounds, markers, cells zeroed): exist, values consistent with the model.
- Round table (ROW/SWAP, READ/SHRINK, CHECK/WRITE): exists.
- `watch.notice` words "Swapping now, Reading now, Checking, Already swapped, Already read, Zeroed, Row being reversed, Unread bounds, Marker or original zero": all present in legends; colour mismatch in F8. Curriculum `visualization` promises "highlighted rotation cycles": not shown (the lesson swaps pairs, not 4-cycles).
- Math and geometry content promised by the title: absent (F1, F2).

## Data hygiene (fields the learner does not see)
- `template`: `"def pw(x, n):\n    if n "` is truncated and describes fast power, which the lesson never teaches.
- `when`: "simulating rotations or spirals, number theory, fast power, counting formulas" and `core`: "... exponentiation by squaring, gcd, modular arithmetic" name items with no tab. `visualization`: "matrix with highlighted rotation cycles" (the lesson shows swaps of pairs).

## C3 by-hand table recomputation
The by-hand example is the 3 x 3 rotate and shares preset 0 (`3 x 3`). I compared with the model dump:

| Stage | Lesson | Model / recomputed |
|---|---|---|
| Start | 0 swaps, `[[1,2,3],[4,5,6],[7,8,9]]` | same |
| After the transpose | 3 swaps, `[[1,4,7],[2,5,8],[3,6,9]]` | steps 2, 3, 5 are the three swaps; counter 3; grid same |
| After reversing each row | 6 swaps, `[[7,4,1],[8,5,2],[9,6,3]]` | steps 8, 10, 12; counter 6; final `[[7,4,1],[8,5,2],[9,6,3]]` |

No row differs. The outro "The old top row 1, 2, 3 is now the right column, read downward" is true (column 2 is 1, 2, 3). The table needs this technique (transpose + reverse). Spiral and set zeroes have no by-hand table; their presets (3 x 4, 4 x 4, 1 x 4, 4 x 1; four zero layouts) all verify.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 48 | Rotate Image | good | Tags Array, Math, Matrix; standard in-place solution is transpose + reverse (ran it). Medium. |
| 54 | Spiral Matrix | good | Tags Array, Matrix, Simulation; shrinking bounds is the standard solution. Medium. |
| 73 | Set Matrix Zeroes | good | Follow-up asks for constant space; first row/column markers is the standard answer. Medium. |
| 202 | Happy Number | weak | Standard solutions are a seen-set or Floyd; not a math, matrix or geometry technique; also in `fast-slow-pointers` (justified there). Easy. |
| 50 | Pow(x, n) | good | Squaring is the intended solution; note omits negative n (F12). Medium. |
| 43 | Multiply Strings | good (by tag) | Index `i+j`, `i+j+1` verified; no lesson content behind it. Medium. |
| 66 | Plus One | good (by tag) | Carry from the last digit verified. Easy. |
| 67 | Add Binary | good (by tag) | Carry simulation; tags include Bit Manipulation (not in `bit-manipulation` rows; no duplicate). Easy. |
| 149 | Max Points on a Line | good | Gcd-reduced slope key verified against cross-product brute force; tags Geometry, Euclidean Algorithm, GCD. Hard. |
| 204 | Count Primes | good | Sieve verified; tag Number Theory. Medium. |
| 172 | Factorial Trailing Zeroes | good | Sum of n // 5^k verified. Medium. |

Duplicates inside the topic: none. 202 is also in `fast-slow-pointers` (count 2 in `curriculum.ts`); all other slugs appear once. Premium rows: none (all `premium: false`, `lc-snapshot.json` shows no paid-only flag). Ordering: not easy-to-hard (F11). Variants covered by rows: matrix (3), power (50), gcd (149), sieve (204), counting formula (172), digit arithmetic (43, 66, 67), cycle (202). Missing for a math-and-geometry topic: a pure gcd problem, a modular-arithmetic problem, a cross-product or area problem. LC numbers quoted in lesson text or labels (48, 54, 73) are correct.

## C5 consistency notes
Analogy mapping: photo -> matrix; pixel -> cell; diagonal flip -> transpose loop; row mirroring -> second loop; onion peeling -> spiral bounds shrinking; set zeroes -> nothing (F13). Idea: defines "bounds" and "markers" and "transpose" (all used consistently later); the idea intro says "Each one has a small trick" for rotate, spiral and zeroes only.
How-steps to code: 1 -> rotate lines 2-4; 2 -> lines 5-7; 3 -> spiral lines 4-17; 4 -> lines 3, 10, 14; 5 -> zeroes lines 2-3 and 4-7; 6 -> lines 8-17. Run by hand on the example they give the same three rows as the table. A newcomer can predict the first two rows (3 swaps in the transpose, grid after each). when, limits, idea, how, why and pitfalls do not contradict each other except the small wording issues F5-F7. Indexing: `m[row][col]` is used the same way in the text, the code and the grid (rows down, headers on both axes). "Reverse every row" in how-step 2 means reverse the cells within each row; pitfall 2 uses "reverse the rows" ambiguously (F7).

## Unverified claims
- "Two reflections compose into a quarter turn" (`why`): verified numerically only (transpose then reverse each row equals the clockwise rotation for 3000 random matrices); I found no fetched sentence on the composition of two reflections (Wikipedia Rotation matrix and Reflection pages loaded but I did not locate the sentence).
- Premium statements: none to check.

## Resolution
- F1: fixed (retitled "Matrix Manipulation (Rotate, Spiral, Set Zeroes)"; chip, `when`, `core`, `template`, `visualization` rewritten; math rows removed; math tab in TODO).
- F2: fixed by retitle (geometry removed from the title; row 149 removed; geometry tab in TODO).
- F3: fixed (chip now "O(m * n) time and O(1) extra space beyond the output ... rotate is n x n, so O(n^2)"; `extra` defines m x n).
- F4: fixed (`limits` and pitfall 2 say rotate needs a square grid).
- F5: fixed (pitfall 4 reworded: the interior turns zero).
- F6: fixed (`limits` names both guards).
- F7: fixed (pitfall 2 states the direction: reverse each row then transpose, or transpose then reverse the order of the rows).
- F8: fixed (legend swatches: `answer` blue for finished cells, `warm` orange-soft for "Zero in the first row or column").
- F9: fixed (guard messages say the loop runs but the range is empty, nothing is read, when that is the case).
- F10: fixed (added preset "Zero in the corner" with row0 and col0 both true, test added; preset 2 renamed "Zero in column 0 and inside").
- F11: fixed (rows ordered Easy then Medium).
- F12: fixed for kept rows (notes rewritten); rows 50, 149, 202 removed to the TODO file.
- F13: fixed (analogy reworded to mirror reflections, plus a sticky-note clause for set zeroes; `why` states the quarter-turn claim as a fact with the 2 x 2 example).
