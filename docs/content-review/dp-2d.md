# dp-2d: DP — 2D Grid & Two-String

Reviewed: 2026-11-29 · Commit: fa11f5f · Sources used: Wikipedia LCS https://en.wikipedia.org/wiki/Longest_common_subsequence ; Wikipedia Levenshtein distance https://en.wikipedia.org/wiki/Levenshtein_distance ; Wikipedia Wagner-Fischer https://en.wikipedia.org/wiki/Wagner%E2%80%93Fischer_algorithm ; Wikipedia Hirschberg https://en.wikipedia.org/wiki/Hirschberg%27s_algorithm ; USACO Guide "Paths on Grids" https://usaco.guide/gold/paths-grids ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/dp2d/chk.py`). The Bullinaria PDF does not cover DP. MIT OCW 6.006 lecture 15 loaded (https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec15/) but the page is a video wrapper with no usable text, so it is not cited for any claim. Not read: LeetCode editorials.

## Scope contract
Concepts the title, subtitle, `when` and `core` name: 2D grid DP (paths), two-string DP (LCS, edit distance), "matching with wildcards", counted routes ("cheapest, longest or counted route" in `explain.ts` `when`), dp over "prefixes of both inputs (or cell coordinates)", neighbours (i-1,j), (i,j-1), (i-1,j-1), backtracking to rebuild the answer, space reducible to O(min(m,n)) (curriculum `complexity`).
Taught: LCS (idea, analogy, by-hand table, code, backtrack), edit distance (fill only, no backtrack), min path sum on a right/down grid (fill and route), prefix-length indexing with the extra row/column, base rows, fill order, O(mn) time.
Missing or only touched: wildcard/regex matching (only in LC rows 10/44), counting paths (62/63 are rows, no counting variant, no obstacles), interleaving (97) and counting subsequences (115) (rows only), grid DP whose cell is not a path (221), reverse-direction grid DP (174), space optimisation (never mentioned in the lesson), O(mn) space never stated, the "edit distance walk back".

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 1 | 4 |
| C2 Matches title | fail | 0 | 1 | 2 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 2 |
| C5 Idea and how make sense | warn | 0 | 0 | 3 |

(A finding is counted under the check that raised it; F-numbers below.)

## Findings

### F1 (C2, Major) `when`/`core` promise wildcard matching, counted routes and space reduction; the lesson teaches none of them and does not scope them out
- Where: `src/data/curriculum.ts` `dp-2d.when` ("two sequences (edit distance, LCS), grid paths, matching with wildcards."), `complexity` ("space reducible to O(min(m, n))"); `explain.ts` `when.body` ("cheapest, longest or counted route").
- Lesson says: "matching with wildcards" and "counted route"; no variant, preset, how-step or pitfall covers either. The three variants are `lcs`, `edit`, `path` (min sum only) in `index.ts`.
- Problem: Under the README's scope contract (`when` and `core` count), "matching with wildcards" is neither taught nor explicitly scoped out. Counting (sum instead of min) is claimed in `when` but no model shows it, although LC 62/63 are the first two rows. The space-reduction claim in the topic card is unexplained anywhere in the lesson.
- Evidence: `index.ts` variants list; `grep` of `explain.ts`/`copy.tsx` for "wildcard", "regex", "pattern", "space", "O(": no hits other than "memory" in `limits`. Wikipedia LCS "Reduce the required space": "If only the length of the LCS is required, the matrix can be reduced to a 2 × min(n, m) matrix ... Hirschberg's algorithm allows the construction of the optimal sequence itself in the same quadratic time and linear space bounds." USACO https://usaco.guide/gold/paths-grids: "The problem may ask you to count the number of paths that satisfy some property, or it may ask you to find the max/min of some quantity over all paths."
- Proposed fix: either add one sentence to `explain.ts` `limits`/`extra` scoping out ("Pattern matching with wildcards (LC 10, 44) and counting paths (LC 62, 63) use the same table with a different cell rule; this lesson animates LCS, edit distance and minimum path sum") and a space sentence ("If you only need the number, keep two rows: O(min(m,n)) space; rebuilding the answer needs the full table or Hirschberg's algorithm"), or add a counting grid preset. Alternatively edit `when` to drop wildcards.
- Status: open

### F2 (C1, Major) Grid code panel uses `inf` without defining it; running the shown Python raises NameError
- Where: `model.ts` `PATH_CODE` lines 7-8 (`up = dp[i-1][j] if i > 0 else inf`).
- Lesson says: `up = dp[i-1][j] if i > 0 else inf`, `left = dp[i][j-1] if j > 0 else inf`; no `from math import inf`.
- Problem: the `else inf` branch is evaluated on the first row, so the code fails for every grid with more than one cell.
- Evidence: ran the panel verbatim with `python3 -I`: grid `[[1,3,1],[1,5,1],[4,2,1]]` -> `NameError("name 'inf' is not defined")`; `[[2,4,1,3]]` -> same; `[[5]]` -> `5` (only because the loop body never reaches the branch). With `from math import inf`, results are 7, 5, 10, 6 for the four presets, equal to brute force.
- Proposed fix: add `'from math import inf'` as the first line of `PATH_CODE` (and shift the hard-coded line numbers in the model by one), or use `float('inf')`.
- Status: open

### F3 (C1, Minor) `watch.notice` describes the walk-back and legend wording the tabs do not all have
- Where: `explain.ts` `watch.notice`; `model.ts` legends.
- Lesson says: "After the answer, the cells on the walk back are marked 'on the answer path'." and "the cell being computed is marked as the current one".
- Problem: the walk-back exists only in the LCS and grid tabs. The edit-distance model ends with `path: [[m, n]]` (a single answer cell) and its legend is "Cell being computed / Computed from / Answer", with no "On the answer path". The grid legend says "Route", not "On the answer path". The legend label is "Cell being computed", not "the current one". "The other tabs show edit distance and a grid, where each cell holds the cheapest total so far" blurs two different tables: only the grid has that meaning (edit cells hold fewest edits).
- Evidence: `model.ts` `LEGEND` (LCS), `editFor` return (`LEGEND.slice(0, 2).concat({ label: 'Answer' ...})`), `pathFor` legend `[... 'Route']`; `editFor` has no backtrack loop.
- Proposed fix: "The cell being computed is highlighted (Cell being computed) ... In the LCS tab the walk back is marked 'On the answer path'; the grid tab shows the 'Route'; the edit-distance tab marks only the answer cell. Edit-distance cells hold the fewest edits; grid cells hold the cheapest total so far."
- Status: open

### F4 (C1, Minor) The three edit operations are never named in the explainer text, and the edit-distance backtrack is implied but not shown
- Where: `explain.ts` `how.steps[0]` and `[4]`.
- Lesson says: "edit distance (the fewest single-letter changes that turn one word into the other)" and "To get the actual answer (the letters, or the route) ... walk back from that cell".
- Problem: "single-letter changes" is undefined (insert, delete, replace); the map "above = delete, left = insert, diagonal = replace" appears only in step messages and curriculum LC 72 row. Step 5 suggests a walk-back for every tab but the edit tab has none. Also in the model the narration "(cheapest predecessor is a replace)" picks 'replace' first on ties between diagonal and up/left, which can mislabel the operation.
- Evidence: Wikipedia Levenshtein: "the minimum number of single-symbol edits - insertions, deletions, or substitutions - required to transform one string into the other." `model.ts`: `const how = best === diag ? 'replace' : best === up ? 'delete' : 'insert'`.
- Proposed fix: write "(insert, delete or replace one letter)" in step 1; in step 5 say "(for LCS and the grid)"; order the tie-break narration by whichever is chosen or say "a cheapest predecessor".
- Status: open

### F5 (C1, Minor) Preconditions for the grid case are missing from `how` and `limits`
- Where: `explain.ts` `how.steps[0]`, `limits.body`.
- Lesson says: "Make a table with one extra row and column." and "A cell can be computed from cells that are already filled".
- Problem: the grid tab has no extra row/column (`blank(m, n, ...)`, `dp[0][0] = grid[0][0]`, edges use `inf`); step 4 only half-covers this. `limits` does not state that the grid DP needs moves restricted to right/down (an acyclic order); that is only in `when` and the problem line.
- Evidence: `model.ts` `pathFor` (`blank(m, n, () => null)`); USACO paths-grids: "movement is restricted to one direction on the x-axis and one direction on the y-axis (for example, you may only be able to move down or to the right)."
- Proposed fix: step 1 add "(the grid tab needs no extra row: the start cell is its own base, and the top row and left column have only one neighbour)"; `limits` add "On a grid the moves must only go right and down, otherwise a cell would depend on cells not filled yet."
- Status: open

### F6 (C1, Minor) Space cost never stated; "20 cells" counts only the interior
- Where: `explain.ts` `extra.body`.
- Lesson says: "Two words of 5 and 4 letters need 20 cells."
- Problem: the table has 6 x 5 = 30 cells (the preset shows `0 / 30`), 20 is the number computed in the loop. Time and space are not separated; only `limits` mentions memory informally ("a million cells").
- Evidence: `stringStats`: `${count(s.table)} / ${s.table.length * s.table[0].length}`. Wikipedia Wagner-Fischer: "use less space, O(m) instead of O(mn)".
- Proposed fix: "A table of m rows and n columns takes O(mn) time and O(mn) space (20 cells to fill for words of 5 and 4 letters, 30 with the base row and column)."
- Status: open

### F7 (C2, Minor) Variant order and weighting do not follow the title
- Where: `index.ts` variants order; `explain.ts` example/analogy.
- Problem: title leads with "2D Grid", the lesson leads with and explains (idea, analogy, by-hand table) only the two-string case; grid is the third tab and gets one how-step sentence. Acceptable but the grid half of the title is the weakest-taught.
- Evidence: `index.ts` order `lcs, edit, path`.
- Proposed fix: add a sentence in `idea` that the two-string tables are the main worked example and the grid is the third tab, or add a grid by-hand mini table.
- Status: open

### F8 (C4, Minor) Row notes are accurate but some are too thin to teach the recurrence; no easy-level entry
- Where: `curriculum.ts` rows 115 ("Count ways: use or skip the matching char."), 174 ("Reverse DP from the bottom-right (minimum HP needed)."), list difficulty.
- Problem: 115 does not say that on mismatch dp[i][j] = dp[i-1][j] and on match it is dp[i-1][j] + dp[i-1][j-1] (counts add, not max); 174's dp meaning (minimum health needed when standing at (i,j)) is not given and the fill direction differs from the lesson (bottom-right to top-left). The list starts at Medium (all Med except 115, 10, 44, 174 Hard), which is normal for this topic.
- Evidence: `curriculum.ts` lines 1717-1803.
- Proposed fix: 115 how: "dp[i][j] = ways to form t[:j] from s[:i]: skip s[i-1] (dp[i-1][j]), plus use it when it equals t[j-1] (dp[i-1][j-1])." 174 how: "dp[i][j] = least health needed on entering (i,j) to reach the end; fill from the bottom-right, max(1, min(down, right) - cell)."
- Status: open

### F9 (C5, Minor) The analogy covers only LCS
- Where: `explain.ts` `analogy`.
- Lesson says: "Think of comparing two playlists ... the longest list of songs you both have".
- Problem: elements map to LCS only (row i = first i songs of yours, column j = friend's, square = best answer, diag +1 on same song, max of above/left otherwise, bottom-right = answer). Nothing maps to edit distance (costs, 3 predecessors, base row i/j) or to the grid tab (cell cost, right/down moves). A newcomer cannot predict `dp[1][2]` for edit distance from the analogy. The analogy says "the longest list of songs you both have" yet the idea intro opens with "how to turn one into the other" and "cheapest route".
- Evidence: reading `analogy.body[0..1]` against `how.steps`.
- Proposed fix: add one sentence to the analogy body: "For edit distance, each square instead counts the fewest edits: moving from a neighbouring square costs one, unless the songs match" or state explicitly that the analogy is for the LCS tab only.
- Status: open

### F10 (C5, Minor) `idea` uses "prefix" and "DP" correctly but `why` claims more than the grid tab shows
- Where: `copy.tsx` `why`.
- Lesson says: "the last letters (or the last move into a cell) are the only thing that can differ between an answer and the answer one step smaller."
- Problem: for edit distance the last-letter choice on a mismatch is among three options, not just "letters differ"; "last move into a cell" is the right/down move for the grid. The sentence is correct but terse; `pitfalls[2]` says LCS on mismatch takes "never the diagonal". True (max(up,left) >= diag, so the diagonal is dominated: ran `diag-on-mismatch` giving 1 vs 2 for AAB/ABA, 1 vs 2 for ABC/AC when the diagonal alone is used), but "never" is better phrased as "the diagonal alone undercounts".
- Evidence: `chk.py` output `diag-on-mismatch 1 2 1 2` (columns: diag-only for AAB/ABA, correct, diag-only for ABC/AC, correct).
- Proposed fix: "On a mismatch, LCS takes max(up, left); copying only the diagonal undercounts (for ABC and AC it gives 1, the answer is 2)."
- Status: open

### F11 (C3, Minor) Preset `sun / sat` and `AAB / ABA` are not tied to LeetCode examples but labels say "LC"
- Where: `index.ts` labels "Two strings, LC 1143", "Edit distance, LC 72", "Grid path, LC 64".
- Problem: all three LC numbers are correct (1143 LCS, 72 Edit Distance, 64 Minimum Path Sum; LC identity verified by the snapshot) and `horse / ros` and the 3x3 grid `[[1,3,1],[1,5,1],[4,2,1]]` are LC 72 and LC 64 sample inputs. `ABCBD / BDCB` and `sun / sat` are not LC samples; fine, only noting the labels refer to the problem, not the data. No change needed beyond optional wording.
- Evidence: model presets in `model.ts` (`LCS_PAIRS`, `EDIT_PAIRS`, `GRIDS`).
- Proposed fix: none required.
- Status: open (informational)

## C3 by-hand table recomputation
Command: `python3 -I /tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/dp2d/chk.py` (contains the lesson's code panels verbatim, plus an independent memoised-recursion implementation and brute-force path enumeration).

By-hand example (`a` = "ABC", `b` = "AC"), lesson table vs run:
| cell | lesson | recomputed |
|---|---|---|
| dp[1][1] | 1 | 1 |
| dp[1][2] | 1 | 1 |
| dp[2][1] | 1 | 1 |
| dp[2][2] | 1 | 1 |
| dp[3][1] | 1 | 1 |
| dp[3][2] | 2 ("AC") | 2, `rebuild` returns 'AC' |
Full dp = `[[0,0,0],[0,1,1],[0,1,1],[0,1,2]]`. The "above/left/diagonal" values quoted in the RULE column all match. The walk back described ("C then A") matches `rebuild` ((3,2) match C, (2,1) tie-break up, (1,1) match A). No row differs. The table needs this technique (two-prefix table, last row is the answer, same as the model for the same input).

Presets (lesson code panel vs independent):
- LCS `ABCBD/BDCB` -> 3 (independent 3), rebuilt 'BCB' (the only LCS of length 3 by enumeration); `AAB/ABA` -> 2 'AA' (independent 2); `ABC/XYZ` -> 0 ''; `''/ABC` -> 0 ''.
- Edit `horse/ros` -> 3, `sun/sat` -> 2, `abc/abc` -> 0, `''/abc` -> 3; all equal to the independent recursion.
- Path `[[1,3,1],[1,5,1],[4,2,1]]` -> 7, `[[5]]` -> 5, `[[2,4,1,3]]` -> 10, `[[0,2,0,3],[2,0,2,0],[0,2,0,2]]` -> 6; equal to enumeration of all right/down paths. Traced route for the 3x3 grid (0,0),(0,1),(0,2),(1,2),(2,2) costs 7.
- Also 300 random pairs over {A,B,C} up to length 6: LCS length, rebuilt length and edit distance all equal the independent implementation ("random ok").
- Caveat found: grid code raises NameError without `from math import inf` (F2).
Watch.notice vs legend: "computed from" present, "CELLS FILLED" present, "on the answer path" present only in the LCS legend, "the current one" is worded "Cell being computed" (F3).
Code panel line mapping: model `line` indices checked against `LCS_CODE`, `EDIT_CODE`, `PATH_CODE` (0-based) all point to the intended statement (e.g. LCS 5 = `if a[i-1] == b[j-1]`, 6 = match assignment, 8 = max, 17 = `i -= 1`, 19 = `j -= 1`; edit 7/8/10/11; path 3/7/9/10/14/17/19/21).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 62 | Unique Paths | good | Standard solution is exactly dp[i][j] = dp[i-1][j] + dp[i][j-1] (also has a combinatorial closed form). Counting variant, but the lesson only animates min-sum (F1). |
| 63 | Unique Paths II | good | Obstacle zeroing is the standard DP tweak. |
| 64 | Minimum Path Sum | good | Same as the lesson's grid tab; sample grid is LC 64's example (answer 7). |
| 221 | Maximal Square | good | Grid DP with side length at bottom-right; recurrence in the row is right; not a path problem but a "cell neighbours" DP, fits the `core` text. |
| 1143 | Longest Common Subsequence | good | The lesson's first variant; recurrence in the row matches. |
| 72 | Edit Distance | good | Row mapping (insert=left, delete=up, replace=diagonal + 1) agrees with the code. |
| 97 | Interleaving String | good | Two-string prefix DP, "first i of s1 and j of s2 form s3[:i+j]" is the standard state. |
| 115 | Distinct Subsequences | good | Standard 2D prefix DP (counting); note is vague (F8). |
| 10 | Regular Expression Matching | good | Standard 2D DP over prefixes of text and pattern; "skip 2 in the pattern" is accurate. Hard. |
| 44 | Wildcard Matching | good | Standard 2D DP (greedy two-pointer also exists, DP is the common one). |
| 174 | Dungeon Game | good | Grid DP, but reverse direction and different dp meaning; the lesson only shows forward fill (F8). |
Duplicates: none in this topic; no `no` from this list appears in another topic (grep on `"no": "<n>"` gave one hit each). Ordering rises easy-to-hard within the Medium band and the three Hard rows come last (115 is placed before the two matching rows, fine). Premium: none, all `premium: false`. LC numbers in the lesson text/variant labels (1143, 72, 64) are correct. Coverage of variants: counting paths, obstacles, min path, square, LCS, edit, interleaving, counting subsequences, pattern matching, reverse grid. Not listed but common: 931 Minimum Falling Path Sum, 583 Delete Operation for Two Strings, 1035 Uncrossed Lines (optional; not required).

## C5 consistency notes
Analogy mapping (playlists), LCS only:
| Analogy element | Concept element |
|---|---|
| your playlist / friend's playlist | strings a, b |
| first i songs / first j songs | prefixes a[:i], b[:j] |
| a square | dp[i][j] |
| same song: diagonal + 1 | match: dp[i-1][j-1] + 1 |
| different: copy better of above/left | mismatch: max(dp[i-1][j], dp[i][j-1]) |
| bottom-right square | dp[m][n] |
| Not mapped: edit-distance base values i, j; cost of 1 per edit; three predecessors; the grid tab (cell cost, right/down moves); the walk back to recover the answer. |

Step-to-code mapping (LCS): how-step 1 -> code lines 2-3 (`m, n`, `dp = ...`); step 2 -> lines 4-5 (loops); step 3 -> lines 6-9 (`if/else`); step 4 -> `dp[i][j] = ...`; step 5 -> `return dp[m][n]` and `rebuild`. In order. For edit distance, how-step 1 "i and j" -> lines `dp[i][0] = i`, `dp[0][j] = j`; ok. For the grid tab, how-step 4 matches the code (cost plus min of up/left, `inf` on edges) but how-steps 1 and 3 do not apply (F5).
Running the how-steps on the by-hand example reproduces the same six cells in the same order. Idea, when, limits, why and pitfalls do not contradict each other; terms "prefix", "DP" are defined in idea, "longest common subsequence" and "edit distance" are defined in how-step 1, after the analogy has already used the idea informally (minor ordering, noted). A newcomer could predict `dp[1][1]` and `dp[1][2]` for LCS after idea, analogy and how; for edit distance or the grid, not from the analogy alone (F9).
Complexity: time O(mn) correct for all three tabs; space O(mn) is implied only; the curriculum claim "space reducible to O(min(m,n))" is correct only for the length (Wikipedia LCS) and the lesson's backtracking needs the full table, so the two statements are not reconciled anywhere (F1).

## Unverified claims
- "The plain try-everything recursion for edit distance branches three ways at every letter, which grows far faster." Ran no timing; structurally true (the brute force in `editBrute` has three recursive calls), but I did not cite a source for the exponential bound. Wikipedia Levenshtein page fetched but I did not locate a sentence on naive recursion cost.
- LC problem statements/editorials were not fetched; the fit judgements for rows 62, 63, 97, 115, 10, 44, 174, 221 rest on the standard recurrences (my knowledge plus the lesson's own notes) and on the Wikipedia/USACO pages for the grid and LCS ones. No source was fetched for 97, 115, 10, 44, 174, 221 specifically.
- MIT OCW 6.006: the URL loaded, but the page is a video-lecture wrapper; no claim in this review depends on it.
- USACO Guide `/gold/dp-grid` returned 404 (the correct page is `/gold/paths-grids`, which I used). Wikipedia "Maximal_square" returned 404 and is not cited.

## Resolution
- F1: fixed. `when`, `core`, complexity chip (now O(mn) time and space) and `explain.ts` `when` name only what is taught; wildcard, counting and space reduction are in the TODO file; rows 62, 63, 10, 44, 174 removed.
- F2: fixed. Grid panel has `preamble` `from math import inf`; run against all four presets (7, 5, 10, 6).
- F3: fixed. `watch.notice` now states per tab what is marked (walk back, Route, Answer only) and what cells hold.
- F4: fixed. Step 1 names insert, delete, replace; step 5 scoped to the LCS and grid tabs; tie narration says "a cheapest predecessor is a delete/an insert/a replace" with the choice order up, left, diagonal.
- F5: fixed. Step 1 says the grid needs no extra row; `limits` states the right/down precondition.
- F6: fixed. `extra` states O(mn) time and space, 20 cells filled and 30 in the table.
- F7: todo (grid by-hand table); not an issue otherwise.
- F8: fixed. 115 note strengthened; 174 removed to the TODO file; 221 and 97 notes sharpened.
- F9: fixed. One clause in the analogy for edit distance and grid; fuller analogy in TODO.
- F10: fixed. Pitfall now says copying only the diagonal undercounts, with the ABC/AC example.
- F11: not an issue (informational).
- Rows ordered Easy, Med, Hard; no Easy row added (no verified fitting Easy problem).
