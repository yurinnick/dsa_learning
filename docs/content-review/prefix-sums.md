# prefix-sums: Prefix Sums & Difference Arrays

Reviewed: 2026-11-29 · Commit: e72dc48 · Sources used (cited): Wikipedia Prefix sum https://en.wikipedia.org/wiki/Prefix_sum ; Wikipedia Summed-area table https://en.wikipedia.org/wiki/Summed-area_table ; cp-algorithms Fenwick tree https://cp-algorithms.com/data_structures/fenwick.html ; USACO Guide https://usaco.guide/silver/prefix-sums (only for the definition and the R minus L-1 range formula) ; `docs/content-review/lc-snapshot.json` (identity, premium) ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/ps/chk.py`, plus a throwaway vitest run of the real model, since deleted). Fetched, not cited: none. The Bullinaria PDF does not cover this topic and is not used (Ch 5 only for the notation O(n), O(1)). Not read: LeetCode statements and editorials; the USACO page covered neither difference arrays, 2D prefix sums nor the hash-map count (the fetch said so), so no claim about those rests on it.

## Scope contract
Concepts the title, subtitle, `when` and `core` name: prefix sums; difference arrays; many range-sum queries; "subarray sum equals K" (hash map of earlier prefix values); range updates applied offline (difference array turns a range-add into two point updates); `prefix[j] - prefix[i]` = sum of i..j-1; complexity "O(n) build, O(1) query".
Taught: prefix array with leading 0, range sum `prefix[r+1] - prefix[l]`, hash-map counting with `{0: 1}` and record-after-lookup, difference array for LC 1094 (add at start, subtract at exclusive end, one running sum recovers the per-stop load), preconditions "array must stay fixed".

Coverage table for the two named things:
| Aspect | Prefix sums | Difference arrays |
|---|---|---|
| Definition | idea.intro, how[0] ("prefix[i] is the sum of the first i numbers") | how[4] gives a use-description only ("marks where a value starts ... stops"); no definition `diff[i] = a[i] - a[i-1]` anywhere in the learner-visible text (only `core` hints "range-add into two point updates") |
| Build | how[0], range tab | how[4], diff tab (two point updates per trip) |
| Query / recover | `prefix[r+1] - prefix[l]` | one running sum rebuilds the values (how[4], why, invariant) |
| Range update | n/a (array must be fixed, limits) | two point updates, exclusive end (pitfall 4); only on an all-zero start; adding to an array with existing values is not shown |
| Cost | chip "O(n) build, O(1) query"; extra.body gives the numbers | not stated anywhere (O(1) per range update, O(n) once to read values back); chip is silent |
| Update cost of the other side | "stale" (limits) with no cost; no pointer to Fenwick | read-only-after-all-updates (offline) precondition not stated in limits |
| Counting extension | hash map, `{0: 1}`, negatives (preset) | n/a |
| 2D | not taught (only LC 304 row) | not taught |
| Analogy | odometer covers prefix and counting | nothing maps to difference arrays |
| Overflow | not mentioned | not mentioned |
Missing or only touched: 2D prefix sums, update cost of a prefix array (Fenwick), overflow in fixed-width languages, why the hash-map count is valid for negatives, general (non-zero start) range-add.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 4 |
| C2 Matches title | partial | 0 | 0 | 3 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | fail | 0 | 1 | 2 |

(A finding is counted under its primary check.) Tier 0 lint (`tier0-code-panels.md`) has no row for prefix-sums; I confirmed by running all three panels verbatim in a fresh `python3 -I` interpreter: no errors, no undefined names.

## Findings

### F1 (primary C5, also C1; Major) The range-sum code panel rebuilds the prefix array on every call, contradicting "build once, then O(1) per query"
- Where: `model.ts` `rangeModel` `code` lines 0-4; `explain.ts` `how.steps[0]` and `extra.body[0]`.
- Lesson says: how[0] "Build the list `prefix` once." extra: "you pay about 1,000 additions once to build it, and then every question costs one subtraction"; stat tile "QUERY COST: 1 subtraction". Panel: `def range_sum(nums, l, r): prefix = [0]; for x in nums: prefix.append(...); return prefix[r + 1] - prefix[l]`.
- Problem: as written, every call to `range_sum` runs the O(n) loop, so 10,000 calls cost 10,000 builds, which is the naive cost the lesson says it removes. The panel shows one query's whole lifecycle, but the learner copying it gets O(n) per query. The displayed text (build once, query O(1)) contradicts the displayed code.
- Evidence: ran the panel verbatim: `range_sum(nums,1,4)` = 11 and equals `sum(nums[1:5])`, result correct, but the `for` loop sits inside the function (code read, `chk.py`). Wikipedia Prefix sum describes the prefix array as a precomputed structure; cp-algorithms Fenwick: "prefix sums give constant-time range queries" only when precomputed.
- Proposed fix: show the build separately, e.g. lines `prefix = [0]`, `for x in nums: prefix.append(prefix[-1] + x)`, then `def range_sum(l, r): return prefix[r + 1] - prefix[l]` (shift the hard-coded `line` indices 1, 3, 4 accordingly), or add a comment `# build once; each later query is only the last line`.
- Status: open

### F2 (C1, Minor) Difference-array costs, the offline precondition and the cost of updating a prefix array are never stated
- Where: `curriculum.ts` `complexity` ("O(n) build, O(1) query." displayed as a chip); `explain.ts` `limits.body`.
- Lesson says: "Prefix sums need the array to stay fixed. If values change between queries, the stored totals go stale."
- Problem: true but incomplete. No cost for a change (O(n) to rebuild; Fenwick tree gives O(log n)), no cost for the difference side (O(1) per range update, O(n) once to read all values), and no statement that difference arrays must finish all updates before any value is read (the mirror of "array must stay fixed"). Space O(n) is also never stated.
- Evidence: cp-algorithms Fenwick: "updates are slow" for plain prefix sums; Fenwick "updates the value of an element of A in O(log N) time"; and for range update "two point update operations ... add(l, x) and add(r+1, -x)", read by taking a prefix sum. Wikipedia Prefix sum: Fenwick tree supports "modification of any array value in logarithmic time per operation".
- Proposed fix: chip "O(n) build, O(1) query; O(1) per range update with a difference array"; limits add: "Changing one value means rebuilding in O(n), or use a Fenwick tree for O(log n). A difference array is read only after all updates are marked."
- Status: open

### F3 (C1, Minor) "a number is never paired with itself" and "counts the empty subarray" describe the record-after-lookup rule imprecisely
- Where: `explain.ts` `how.steps[3]`; `copy.tsx` `pitfalls[1]`.
- Lesson says: "Record `pre` in `freq` only after the lookup, so a number is never paired with itself." and "recording first counts the empty subarray when k is 0".
- Problem: what would be paired with itself is the current prefix; the effect is an empty subarray, once per element, not "a number". The how-step and the pitfall use different wording for one fact. Running record-first on `[1, -1, 0]`, k = 0 returns 6, not 3: three extra, one per element.
- Evidence: `chk.py` output `record-first k=0 [1,-1,0] 6 true 3`; no-seed on `[1,2,3,-1]`, k=3 returns 1 vs true 2.
- Proposed fix: how[3] "...only after the lookup, otherwise the current prefix would match itself and count an empty subarray at every position (when k is 0)."
- Status: open

### F4 (C1, Minor) "especially when the numbers can be negative" is never explained
- Where: `explain.ts` `when.body`; `curriculum.ts` LC 560 note is the only place ("unlike sliding window"); `why` copy.
- Problem: a learner is told negatives are the signal but not why the map works with them (it only uses equality of prefix values, never an ordering) nor why a sliding window fails (adding a number no longer monotonically increases the sum). The preset "Negatives, k = 7" exists but nothing says why it matters.
- Evidence: ran `[3,4,-7,1,3,3,1,-4]`, k = 7: panel 4, brute force 4 (`chk.py`); no lesson text states the reason.
- Proposed fix: one sentence in `why`: "The map only asks 'was this exact prefix value seen', which holds for negative numbers too; a sliding window needs the sum to grow as the window grows, which negatives break."
- Status: open

### F5 (C1, Minor) Index conventions are mixed: "position 3 to position 7", inclusive `l..r`, odometer towns, and `core` half-open `i..j-1`
- Where: `explain.ts` `idea.intro` ("from position 3 to position 7"), `analogy.body[0]` ("from the second town to the fifth"), `how.steps[1]` (inclusive `nums[l..r]`, `prefix[r+1] - prefix[l]`); `curriculum.ts` `core` ("prefix[j] − prefix[i] is the sum of i..j−1", not displayed).
- Problem: the formula itself is consistent everywhere it is used: text, code panel, step messages, variant presets and the pitfall all use `prefix[r+1] - prefix[l]` with inclusive `l..r`; `core` states the same fact in half-open form (`prefix[j] - prefix[i]` over `i..j-1`) which is equivalent but a second convention (hygiene). Checked against the preset `a[1..4]` on `[3,1,4,1,5,9,2,6]`: `prefix[5] - prefix[1]` = 14 - 3 = 11 = `sum(a[1:5])`; the wrong form `prefix[r]-prefix[l]` gives 6 (`chk.py`), so pitfall 1 is right. Reader-facing wobble: "position 3 to 7" does not say 0- or 1-based, and the odometer "town 2 to town 5" equals `prefix[5] - prefix[2]`, i.e. half-open, which does not match the inclusive `l..r` plus `+1` of how[1] without a sentence linking them. The analogy never mentions the odometer's starting reading 0 (the extra leading 0).
- Evidence: `chk.py`; USACO Guide silver/prefix-sums gives the one-based form (value at R minus value at L-1), a third convention a learner will meet.
- Proposed fix: idea.intro "from index 3 to index 7 (counting from 0)"; analogy add "the reading at the start is 0, that is the extra leading entry"; note "town 2 to 5 is `prefix[5] - prefix[2]`: the end index plus one".
- Status: open

### F6 (C2, Minor) Difference arrays are only defined by use, never as a structure, and the complexity chip and analogy ignore them
- Where: `explain.ts` `how.steps[4]`, `analogy`; chip.
- Problem: see the coverage table. The title's second half is taught through one problem (all-zero start, exclusive end), without `diff[i] = a[i] - a[i-1]`, without showing that prefix sum of `diff` recovers `a` in general (running sum adds the original values when the start is not zero: ran `[5,5,5,5]` + add 3 on [1,3) -> `[5,8,8,5]`), and with a single LC row (1094).
- Evidence: `chk.py` last block; cp-algorithms Fenwick (range update by `add(l,x)`, `add(r+1,-x)`).
- Proposed fix: add to how[4]: "In general `diff[i] = a[i] - a[i-1]`; a running sum of `diff` gives `a` back. To add x to `a[l..r]`, do `diff[l] += x` and `diff[r + 1] -= x`."
- Status: open

### F7 (C2, Minor) 2D prefix sums appear only as an LC row with no teaching
- Where: `curriculum.ts` row 304 ("2D prefix with inclusion–exclusion.").
- Problem: not in title, so not a contradiction, but the lesson has no 2D variant, formula or limit sentence. The row note does not give the formula a learner would need.
- Evidence: Wikipedia Summed-area table: rectangle sum "I(D) + I(A) − I(B) − I(C)" with "exactly four array references", build "I(x, y) = i(x, y) + I(x, y−1) + I(x−1, y) − I(x−1, y−1)".
- Proposed fix: either add a scoping sentence to `limits`/`extra` ("2D prefix sums (LC 304) use the same idea with four lookups; this lesson animates the 1D case") or extend the row note: "`P[i+1][j+1]` = sum of the top-left block; rectangle = P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]."
- Status: open

### F8 (C2, Minor) Overflow is not mentioned (Info for the Python panels, a gap for other languages)
- Where: whole lesson.
- Problem: prefix sums grow to n times the largest element; in Java, C++ or similar this needs a 64-bit type. Panels are Python (arbitrary ints), so nothing shown is wrong. LC 303/560 bounds (|nums[i]| <= 1000 or 10^4, n <= 2*10^4 or 10^5) fit in 32 bits, so the omission has no effect on the linked problems.
- Evidence: no claim to verify; Unverified against LC constraints (statements not fetched).
- Proposed fix: one `limits` sentence: "In languages with fixed-size integers, use a 64-bit type for prefix sums."
- Status: open

### F9 (C3, Minor) The by-hand example covers only the counting technique, not the range query or the difference array
- Where: `explain.ts` `example`.
- Problem: recomputed correct (see below), but of the title's two ideas the table shows neither the prefix-sum range query nor a difference-array scan; no row exercises a negative that changes the answer (the `-1` is last and produces a miss). The learner has the presets for those, but no by-hand row.
- Evidence: `chk.py` table below.
- Proposed fix: optional mini-table for `[3,1,4,1,5]` with prefix `[0,3,4,8,9,14]` and query a[1..3] = `prefix[4] - prefix[1]` = 9 - 3 = 6; or switch the example's last element to a hit using a negative.
- Status: open

### F10 (C4, Minor) LeetCode order does not follow the technique: 304 (pure 2D prefix) sits after the diff row and hash-map rows
- Where: `curriculum.ts` rows: 303, 560, 525, 974, 1094, 304 (Easy, Med x5).
- Problem: natural progression is 303, 304 (prefix only), 560, 525, 974 (prefix plus map), 1094 (difference array). Also only one difference-array row (1094); LC 1109 Corporate Flight Bookings is the textbook range-add problem (not listed; not in the snapshot, so not checked). No premium rows to mark (all `paid: false` in the snapshot).
- Evidence: snapshot: 303 Easy, 560 Medium, 525 Medium, 974 Medium, 1094 Medium, 304 Medium; none paid.
- Proposed fix: reorder to 303, 304, 560, 525, 974, 1094; optionally add 1109.
- Status: open

### F11 (C4, Minor) Row notes for 304 and 974 are thin; 974 omits the negative-remainder trap
- Where: `curriculum.ts` 974 "Hash on prefix % k; equal remainders mean a divisible subarray."; 304 as in F7.
- Problem: the 974 note is true but omits that remainders must be normalised to non-negative in languages where `%` can be negative (Python's `%` already is: `(-1) % 5 == 4`, checked) and that the map is seeded `{0: 1}` as in the lesson. Reason it works (equal remainders mean the difference of two prefixes is a multiple of k) is not stated.
- Evidence: python `(-1) % 5` -> 4 (`chk.py`).
- Proposed fix: "Count earlier prefixes with the same `prefix % k` (seed `{0: 1}`): equal remainders mean the stretch between them is a multiple of k. Normalise negative remainders in C++/Java."
- Status: open

### F12 (C4, Minor) The note for 560 claims the map works "unlike sliding window" but 525 has the same property and is placed without saying it is the max-length variant of the technique
- Where: `curriculum.ts` 525 "Map 0 to −1; longest subarray between equal prefix sums (first-index map)."
- Problem: accurate and specific, but it is the first row that stores first index rather than a count; the lesson's code panel only shows the count form, so the learner meets a new map meaning in the table with no teaching. Informational: fit is good.
- Evidence: standard solution; not run.
- Proposed fix: none required beyond an optional hint "(store the first index, not a count)", already present.
- Status: open (informational)

### F13 (C5, Minor) The analogy maps prefix sums and counting but not difference arrays; "town 2 to town 5" mixes conventions
- Where: `explain.ts` `analogy.body`.
- Problem: see F5 and F6. Mapping table below.
- Proposed fix: one sentence for the difference array: "Reading it backwards: if you only note where a leg starts adding load and where it stops, one pass of adding up the notes gives the load at every town."
- Status: open

### F14 (C5, Minor) `watch.notice` says the freq table "shows the look up value" and a Matching subarray is "bracketed"; wording and legend only roughly match
- Where: `explain.ts` `watch.notice`; `model.ts` legends.
- Problem: all named things exist (`Query range`, `Answer`, `Matching subarray`, `Current`, `Finished`; HashTable has `incoming: look up`; low row labelled `prefix[i+1]`, `pre`, `load`). Small mismatches: the range legend says "Running total" for the line while the notice calls it "a line traces the running total" (fine); the subarray legend has no "Answer" colour, it is "Finished"; "bracketed" is not a legend term. Info-level.
- Evidence: `model.ts` legends, `Visual.tsx` (`title="freq: prefix value to times seen"`, `incoming ... label: 'look up'`).
- Proposed fix: none required.
- Status: open (informational)

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "Entry `prefix[i]` is the sum of the first `i` numbers." and the extra leading 0 | `chk.py`, range panel on `[3,1,4,1,5,9,2,6]` | OK |
| "`prefix[r + 1] - prefix[l]`" (text, panel, 25 step messages, pitfall 1) | `chk.py`: 11, 31, 1, 7 equal `sum(nums[l:r+1])` for the four presets and 2000 random cases | OK, one convention everywhere |
| Wrong form `prefix[r] - prefix[l]` (pitfall 1) | `chk.py`: 6 instead of 11 | OK |
| `freq.get(pre - k, 0)` counting, `{0: 1}` | `chk.py`: presets 4, 3, 0, 1 equal brute force; custom k -9..12 all equal brute force; 2000 random arrays with negatives equal | OK |
| "Without the seed you miss subarrays that start at index 0" | `chk.py` no-seed on `[1,2,3,-1]`, k=3 returns 1, true 2 | OK |
| "In the zeros and repeats preset the prefix 0 appears three times" | prefixes `0,1,0,0`; count 3 | OK |
| "Adding 500,000 pairs for 1,000 numbers" | n(n+1)/2 = 500,500 | OK |
| Difference-array panel presets (True, False, True, True) | `chk.py`; capacity 1..12 all equal brute force | OK |
| "(the end is exclusive)", `diff[b] -= pax`, "allocate a slot for it" | `chk.py`: `diff = [0]*8` and `b = 8` raises IndexError; presets use b <= 7 | OK |
| Model `verify.ok` for all 12 presets and all custom k and capacity | throwaway vitest run of the real `getLesson('prefix-sums')` | all true |
| Step `line` indices (range 1,3,4; subarray 1,3,4,5,6; diff 1,3,4,5,7,8,9,10) | read against `code` arrays (0-based) | each points at the intended statement |
| LC numbers in variant labels (303, 560, 1094) | snapshot | correct |
| Summed-area / O(1) query claims are not made in the lesson | n/a | n/a |

## Features checked
- Three variants exist (range, subarray, diff) with 4 presets each; custom k (-9..12) and custom capacity (1..12) exist and verify; freq table and look-up probe exist; predict prompts exist for the subarray and diff tabs; the stats tiles named in the model exist.
- The brief/lesson never promises a 2D variant, a toggle for prefix-vs-diff, or a Fenwick demo; none exist.
- The custom k applies only to the default array; the custom capacity applies only to the first trip set (UI labels say so only through the field, not the text).

## Data hygiene (fields the learner does not see)
- `core`: "prefix[j] − prefix[i] is the sum of i..j−1" uses the half-open convention while the displayed lesson uses `prefix[r+1] - prefix[l]` with inclusive `l..r`. Equivalent, but a second convention (F5).
- `visualization`: "select two indices and show the subtraction of prefix values" matches the range tab; says nothing of the other two tabs. `template` is the count loop and matches the subarray panel exactly. `when` "range updates applied offline" is taught only in the diff tab.

## C3 by-hand table recomputation
Command: `python3 -I /tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/ps/chk.py` (lesson panels pasted verbatim, independent O(n^2) brute force, random tests).
By-hand input `nums = [1, 2, 3, -1]`, `k = 3` (not a preset). Lesson vs run (take, pre, pre-k, hits, count):
| Row | Lesson | Recomputed |
|---|---|---|
| 1 | pre 1, `-2` never seen, count 0 | 1, -2, 0, 0 |
| 2 | pre 3, `0` seen once, count 1 | 3, 0, 1, 1 |
| 3 | pre 6, `3` seen once, count 2 | 6, 3, 1, 2 |
| 4 | pre 5, `2` never seen, count 2 | 5, 2, 0, 2 |
| Done | 2 subarrays [1, 2] and [3] | brute force 2: [1,2], [3] |
No row differs. The table needs this technique. The outro (hit at pre=3 -> `[1, 2]`, hit at pre=6 -> `[3]`) is right. `watch.notice` terms exist in the legend (F14). Variant labels refer to LC 303, 560, 1094, all correct.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 303 | Range Sum Query - Immutable | good | Standard solution is exactly the prefix array. Easy. |
| 560 | Subarray Sum Equals K | good | Prefix counts in a map is the standard solution; "works with negatives, unlike sliding window" is true. |
| 525 | Contiguous Array | good | Standard prefix with 0 mapped to -1, first-index map; note is accurate (F12). |
| 974 | Subarray Sums Divisible by K | good | Prefix remainder counts; note is thin (F11). |
| 1094 | Car Pooling | good | Difference array (or bucket by stop) is a standard solution; the lesson's third tab. Only difference-array row (F10). |
| 304 | Range Sum Query 2D - Immutable | good | Standard 2D prefix; not taught in the lesson (F7); should come right after 303 (F10). |
No duplicates inside the topic. Each LC number appears once in `curriculum.ts` (grep, 1 hit each; 238 is in arrays-hashing, a prefix/suffix-product problem, not a duplicate). Premium: none (snapshot `paid: false`). Fit rated from the title/tags in the snapshot and the standard solution; problem statements not fetched, so fit for 525, 974, 304 is partly Unverified. Variants covered: immutable range sum, counting with map, longest with first-index map, remainder buckets, range-add via difference array, 2D. Not listed: 1109 Corporate Flight Bookings, 238 Product of Array Except Self (prefix products, appears in the patterns table for this technique).

## C5 consistency notes
Analogy mapping (odometer):
| Analogy element | Concept element |
|---|---|
| odometer reading at a town | prefix sum |
| distance of each leg | array element |
| "how far from town 2 to town 5" | range query |
| subtract the two readings | `prefix[r+1] - prefix[l]` |
| look back for an earlier reading that differs by exactly the target | `freq.get(pre - k)` |
| Not mapped: the starting reading 0 (extra leading entry, `{0: 1}`), the counting multiplicity (several earlier equal readings), difference arrays, the inclusive-to-half-open `+1`. |
Step-to-code mapping:
- Range: how[0] -> `prefix = [0]` and the loop (lines 1-3); how[1] -> line 4. In order. But the build sits inside the query function (F1).
- Subarray: how[2] -> lines 3-4 (`pre += x`, `count += freq.get(pre - k, 0)`); how[3] seed -> line 1 `freq = {0: 1}`, record-after -> line 5. Order in the text (lookup, seed, record) differs from code order only in that the seed is on line 1; fine.
- Diff: how[4] -> lines 1-4 (marks) and 5-7 (running sum); the capacity check (lines 8-10) is not in any how-step (Minor; the step messages explain it).
Running how[0..3] on the by-hand example reproduces the same four rows. Idea, when, limits, why and pitfalls do not contradict each other except the "number paired with itself" wording (F3). A newcomer can predict the first two rows (pre 1, miss; pre 3, hit `0`) from idea, analogy and how[2..3]. Complexity: build O(n), query O(1) correct for prefix sums; for the counting tab O(n) time is true (one dict lookup per element), O(n) space for the map is not stated.

## Unverified claims
- LC constraints and the claim that overflow is irrelevant for LC 303/560: statements not fetched (F8).
- Fit of 525, 974, 304: rated from the snapshot's title/tags and the standard solution; no statement fetched.
- USACO Guide silver/prefix-sums: loaded, but the fetch tool returned a summary that says difference arrays, 2D prefix sums, overflow and the hash-map count are not on that page; so those are not cited from it. I did not try other USACO pages (not on the verified list).

## Resolution
- F1 fixed: range panel now builds `prefix` once at module level (preamble defines `nums`), then `def range_sum(l, r): return prefix[r + 1] - prefix[l]`; step lines and hints shifted (0, 2, 4); verified against brute force on the presets; start and final messages say the build happens once.
- F2 fixed: complexity chip per tab; `limits` states rebuild on change and that a difference array is read after all updates; `extra` states space, the Fenwick tree (not covered) and the difference-array costs.
- F3 fixed: how[3], pitfall 2 and the record step message now say the current prefix would match itself and count an empty subarray.
- F4 fixed: `why` explains the map uses only equality of prefix values, so negatives work, and why a sliding window fails.
- F5 fixed: "index 3 to index 7 (counting from 0)", analogy mentions the starting reading 0, `core` uses `prefix[r+1] - prefix[l]` with `nums[l..r]`.
- F6 fixed: how[4] defines the difference array by its two point updates and the running sum; analogy gains a difference-array paragraph. General non-zero-start case recorded as todo.
- F7 fixed/todo: LC 304 removed from `problems`; 2D tab in the TODO file.
- F8 fixed: `limits` has the fixed-width overflow sentence.
- F9 fixed: example outro adds the range-sum clause for `[3, 1, 4, 1, 5]`.
- F10 fixed: rows reordered Easy first; verified Easy row 724 Find Pivot Index added; 304 removed (todo).
- F11 fixed: 974 note rewritten (equal remainders, seed, negative remainders); 303/560/525 notes sharpened.
- F12 not an issue (informational); the first-index hint is now explicit in the 525 note.
- F13 fixed: analogy covers the difference array.
- F14 not an issue (informational).
