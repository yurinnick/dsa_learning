# arrays-hashing: Arrays & Hashing

Reviewed: 2026-11-29 · Commit: e72dc48 · Sources used (cited): Bullinaria PDF Ch 2.1 Arrays (p9), Ch 10.4-10.5 (p87-88), 10.7 chaining (p91-92), 10.11 Complexity of hash tables (p96), Ch 5 worst vs average (p25-30); Wikipedia Hash table https://en.wikipedia.org/wiki/Hash_table ; Wikipedia Dynamic array https://en.wikipedia.org/wiki/Dynamic_array ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/ah.json` is the dump of the real model; the Python checks were run inline with `python3 -I`) · Fetched, not cited: https://docs.python.org/3/library/collections.html (loaded; Counter/defaultdict are not used by the lesson, so no claim rests on it); https://en.wikipedia.org/wiki/Two-sum_problem (404). LeetCode GraphQL `topicTags` were not fetched (the request was blocked by the sandbox), so all C4 fit verdicts are Unverified against tags and rest on the standard solutions.

## Scope contract
Concepts the title, subtitle, `when` and `core` name: arrays; hashing (hash map, hash function, buckets, collisions); O(1) lookup; counting; grouping; de-duplication; "have I seen X before?"; canonical keys; sets; trading memory for time; key choice.
Taught: hash map as key-value pairs, hash function to bucket, collision (coat-check analogy, 5-bucket toy table with chaining), Two Sum with look-up-before-insert, Group Anagrams by sorted key, Longest Consecutive Sequence with a set and run starts, de-duplication (set collapse in LC 128 step 1), the key-choice idea, O(n) memory cost.
Missing or only touched: **arrays as a data structure** (index access O(1), size, insertion or deletion shifting O(n), contiguous memory) is not taught anywhere; the array is only the input strip. Counting (frequency map or Counter) is promised in `when` ("count how many") but no variant or LC row animates a count. Average vs worst-case cost, load factor and resizing are not mentioned (collisions are). Hashable/immutable keys and the count-tuple key are not taught (the count tuple appears only in an LC row note). "Contains duplicate" (LC 217) and "Product of Array Except Self" (LC 238) and Valid Sudoku (LC 36) are rows only.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | fail | 0 | 3 | 4 |
| C2 Matches title | fail | 0 | 1 | 1 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 2 |

(A finding is counted under its primary check.)

## Findings

### F1 (primary C2, Major) The title names "Arrays" but the lesson teaches no array facts
- Where: title; `explain.ts` (all fields); `curriculum.ts` `arrays-hashing` rows (238).
- Lesson says: nothing about arrays. `idea` starts with "Many problems ask 'have I met this before?'"; the array appears only as the picture ("The array is on top and the hash table is below it").
- Problem: no statement that index access is O(1), that the array has a fixed order and size, that inserting or deleting in the middle shifts the following items (O(n)), or why an unsorted array forces an O(n) search (which is the whole motivation for the map). LC 238 (prefix/suffix products) is the only array-technique row and nothing in the lesson prepares it.
- Evidence: Bullinaria Ch 2.1 p9: "one can move sequentially through the array by incrementing or decrementing that index, or jump straight to a particular item given its index value." Wikipedia Dynamic array: "Getting or setting the value at a particular index (constant time) ... Inserting or deleting an element in the middle of the array (linear time)". Grep of `explain.ts` and `copy.tsx` for "index" shows only "An index is a position, counting from 0" in the example intro.
- Proposed fix: add a short `extra` or `idea` paragraph: "An array stores items in order, so reading `nums[i]` is O(1). Finding a value by content in an unsorted array means scanning all n items, and inserting in the middle shifts everything after it (O(n)). A hash map answers 'is this value here?' in about one step, which is why every tab pairs an array with a table." Optionally rename the title or scope out ("this lesson uses the array only as the input; prefix/suffix tricks such as LC 238 come later").
- Status: open

### F2 (primary C1, Major) Hash lookups are presented as plain "one step" with no average-case qualifier, and the O(n) chip hides it
- Where: `explain.ts` `idea.intro` ("so a lookup takes about one step"); `how.steps[2]` ("This is one lookup, not a scan"); `model.ts` step messages ("later elements can look x up in O(1)", "Membership tests now cost O(1)"); curriculum `complexity` chip "O(n) time, O(n) space."
- Lesson says: "then looks only in that bucket, so a lookup takes about one step."
- Problem: the lesson teaches collisions (analogy, watch) but never says that a bucket can hold many keys, so the cost is O(1) on average only while the load factor stays low and the table is resized, and O(n) in the worst case (all keys in one bucket). A learner will conclude O(1) is guaranteed. The shown toy table has 5 buckets and holds up to 5 (Two Sum) or 6 (LC 128 preset "Negatives, duplicates": 6 distinct values) entries, i.e. load factor at or above 1, and never resizes. Nothing says real tables keep the load factor low. "about one step" is the only hedge.
- Evidence: Wikipedia Hash table infobox: "Search Θ(1) [average] O(n) [worst case]; Insert Θ(1) O(n)". Bullinaria 10.5 p88: "to minimize collisions, it is prudent to keep the load factor low. Fifty percent is an often quoted good maximum figure"; 10.11 p96: "insert, search and delete all have O(1) time complexity if the load factor of the hash table is kept reasonably low, e.g. below 0.5". Model dump: run preset 1 builds 6 entries in 5 buckets.
- Proposed fix: after `idea.intro`'s "about one step" add: "(on average: if many keys collide into one bucket the search slows toward O(n), so real tables stay mostly empty and grow when they fill up)". Change the chip to "O(n) time and space on average (O(1) per lookup, expected)". In `watch.notice` add that the 5-bucket table is a toy that never grows.
- Status: open

### F3 (primary C1, also C5; Major) On every successful lookup the step message says the matching key is a "different key"
- Where: `model.ts` `bucketNote` and the hit branch in `twoSumModel` (step line 4).
- Lesson says (preset "Pair, collisions", last lookup): "Bucket 2 holds 7, which hash to the same bucket but are different keys, and key 7 is there (index 4). 7 + 5 = 12." Same for preset "Duplicate values": "Bucket 3 holds 3, which hash to the same bucket but are different keys, and key 3 is there (index 0)."
- Problem: the sentence contradicts itself. The bucket holds exactly the key that is being looked up, not "different keys", and "which hash" is ungrammatical for one key. The false wording appears on the most important step (the hit) in two of the four presets and the custom target path. `bucketNote` lists all keys in the bucket, including the one being found.
- Evidence: ran the real model (`getLesson('arrays-hashing').variants[0].build(0,0)`), step 4 of the last element; output pasted above. Independent check: bucket of 7 is `7 % 5 = 2` and only `7` is stored there.
- Proposed fix: in `bucketNote(buckets, key)` drop `key` from the list of "other" keys; for a hit say "Bucket 2 holds 7, and key 7 is there (index 4)"; when other keys share the bucket say "Bucket 3 also holds 8, 3 (different keys with the same bucket number), and the key itself is there". Use "which hashes" or "these hash" to agree with the count.
- Status: open

### F4 (primary C1, Major) `watch.notice` says finished cells are "grey" but the strip draws them light blue, and the legend calls them "In the map"
- Where: `explain.ts` `watch.notice`; `model.ts` `twoSumModel` legend; `src/components/visuals/ArrayStrip.css`, `src/styles/styles.css`.
- Lesson says: "The orange cell is the number being handled, and the grey ones are already done."
- Problem: processed cells use state `soft`, which is `background: var(--blue-soft)` (#E6ECFB, light blue) with a blue border; grey (`dim`) exists only for the "Skipped start" cells in the LC 128 tab. In the Two Sum tab the legend names the same colour "In the map", and in the anagram tab "Placed (key under word)". The description of the colours does not match the screen or the legend, and "done" differs from "In the map".
- Evidence: `ArrayStrip.css` line 15 `.array-strip__cell--soft { border-color: var(--blue); background: var(--blue-soft); }`, line 13 `--dim`; `styles.css` line 15 `--blue-soft: #E6ECFB`; model legends `{ label: 'In the map', kind: 'range' }`, `{ label: 'Placed (key under word)', kind: 'range' }`.
- Proposed fix: "The orange cell is the number being handled, and the light blue ones were handled earlier (in Two Sum they are the ones already stored in the map)."
- Status: open

### F5 (primary C1, Minor) What makes a valid key (hashable, immutable) is never stated; "26-count tuple" is unexplained
- Where: `explain.ts` `limits.body`, `idea.intro`; curriculum LC 49 row "Canonical key (sorted string or 26-count tuple)".
- Lesson says: "The real skill is choosing what to use as the key." and "The key must be exactly what makes two items 'the same'."
- Problem: the user-facing requirement is incomplete. Keys must be hashable, i.e. effectively immutable (strings, numbers, tuples; not lists or sets), and equal items must produce equal keys. The lesson's code uses a string (`''.join(sorted(w))`); the alternative in the LC table is a tuple of counts, which is the other standard choice and avoids the O(k log k) sort, but a learner who tries `sorted(w)` (a list) as the key gets a TypeError.
- Evidence: ran `{[1,2]:1}` in Python: `TypeError: cannot use 'list' as a dict key (unhashable type: 'list')`; `''.join(sorted('eat'))` and `tuple(sorted(Counter(w).items()))` both group the four presets identically (checked, below).
- Proposed fix: add to `limits`: "A key must be immutable: use a string or tuple, not a list. 'eat' can be keyed by the string 'aet' or by the tuple of its 26 letter counts; both give anagrams the same key."
- Status: open

### F6 (primary C2, Minor) "Count how many" and counter/set/map semantics are promised but only partly shown
- Where: `explain.ts` `when.body` ("count how many", "a **set** (a map that keeps only keys)"); curriculum `when` ("counting, grouping, de-duplication").
- Problem: nothing counts. Two Sum stores value to index (map), LC 128 stores membership (set), Group Anagrams stores key to list (a map of lists). A frequency map (key to count, `Counter`, `d[x] = d.get(x, 0) + 1`) is not animated, and no LC row (such as 242 Valid Anagram, 347 Top K Frequent) is a pure counting problem. Set vs map is defined in one clause. "De-duplication" is touched only by LC 128's "duplicates collapse" message and LC 217 as a row.
- Evidence: grep `explain.ts`/`model.ts` for "count" shows only a stat name ("LOOKUPS") and "How many" in `when`; the code panels contain no counter.
- Proposed fix: one sentence in `extra`: "Counting is the same trick with a number as the value: `counts[x] = counts.get(x, 0) + 1`." Optionally add LC 242 or 347 as rows.
- Status: open

### F7 (primary C1, Minor) "In Two Sum the key is the number you need" misnames the stored key
- Where: `explain.ts` `extra.body`.
- Lesson says: "In Two Sum the key is the number you need."
- Problem: the map stores `seen[x] = i`, so the stored key is x (the value seen); `need = target - x` is the key looked up. The sentence reads as if the stored key were the need. `how.steps[0]` says "remember each number and the index" (correct), so the two blocks disagree on terms.
- Evidence: code panel lines `if need in seen` and `seen[x] = i`.
- Proposed fix: "In Two Sum you store each value and ask about the value you need (target minus the current one)."
- Status: open

### F8 (primary C1, Minor) Complexity chip "O(n) time, O(n) space" is only the Two Sum / set case
- Where: curriculum `complexity` (displayed chip).
- Problem: it is the expected cost, assuming O(1) hashing (F2). For Group Anagrams with sorted keys the time is O(n k log k) for n words of length k. LC 238, a row of this topic, is O(1) extra space. Minor because the chip is the headline case and the claim is true for Two Sum, LC 217, LC 128.
- Evidence: the anagram code line `''.join(sorted(w))` sorts each word; Wikipedia Hash table infobox (average vs worst).
- Proposed fix: "O(n) expected time and O(n) space for Two Sum and sets; anagram grouping by sorted key costs O(n k log k) for words of length k."
- Status: open

### F9 (primary C1, Minor) Stat "PAIRS BRUTE FORCE WOULD TRY" undercounts and disagrees with the by-hand text
- Where: `model.ts` `twoSumModel` `push` stats; `explain.ts` `example.intro` ("up to 15 comparisons").
- Lesson says: stat tile `PAIRS BRUTE FORCE WOULD TRY`; at the hit on the by-hand input it shows 10, while the example intro says "Checking every pair could take up to 15 comparisons."
- Problem: the formula `i*(i-1)/2` counts only pairs among elements before index i, not the pairs that include i. At the hit (i = 5) it shows 10, and at the first lookup it is always 0 although brute force would already be testing a pair. The label does not say "among earlier elements". Only at the end of the no-solution preset (i = n) does it equal n(n-1)/2.
- Evidence: model dump: preset 0 stats on the last steps `10`; `C(6,2) = 15`.
- Proposed fix: use `i*(i+1)/2` ("pairs a nested loop would have tried by now, ending at index i"), or rename to "PAIRS AMONG EARLIER ELEMENTS".
- Status: open

### F10 (primary C3, Minor) The duplicate-value pitfall is never demonstrated, and a message prints "12 - -6"
- Where: `model.ts` presets and step message line 3; `copy.tsx` `pitfalls[1]`.
- Lesson says: pitfall: "a repeated value overwrites the earlier index. That is safe ..." and step message "x needs a partner of 12 - -6 = 18".
- Problem: the pitfall's claim is correct (verified below: `[3,4,3]` target 7 and `[2,2,2,5]` target 7 return valid pairs), but preset "Duplicate values" `[3, 3, 4, 9, 1]` target 6 ends at index 1, before any overwrite happens, so the pitfall about overwriting cannot be watched. The message "12 - -6" is hard to read (the by-hand table correctly writes "12 - (-6)").
- Evidence: `ts([3,3,4,9,1],6) -> [0,1]`; model dump step text for preset 0.
- Proposed fix: make the preset `[3, 4, 3, 9, 1]` with target 7 or `[2, 2, 5]` target 7 (a duplicate that is stored twice, then used); format negatives in the message as `(-6)`.
- Status: open

### F11 (primary C4, Minor) Row order and coverage
- Where: `curriculum.ts` `arrays-hashing.problems`.
- Problem: 1 E, 217 E, 49 M, 128 M, 238 M, 36 M. Valid Sudoku (36) is a plain set-per-group exercise and easier than 128 and 238; the order is not strictly easy to hard. No pure counting row (242, 347) although `when` says "counting"; only 238 is an array-technique row and it is not a hashing problem (its note is correct: "Prefix-product pass then suffix-product pass; no division"). 128 also appears in union-find with the note "Alternative: union x with x+1 and track component size", which is justified (a different technique, labelled as an alternative).
- Evidence: `curriculum.ts` lines 50-98; no duplicates of 1, 217, 49, 238, 36 in other topics (grep `"no": "<n>"`); `lc-snapshot.json` gives the right number, title, difficulty, `paid: false` for all six.
- Proposed fix: order 1, 217, 36, 49, 238, 128 (or 1, 217, 36, 49, 128, 238); consider adding 242 Valid Anagram (counts) and 347 Top K Frequent Elements as the counting rows.
- Status: open

### F12 (primary C5, Minor) The coat-check analogy has unmapped elements and misleads on a miss
- Where: `explain.ts` `analogy`.
- Lesson says: "The key is your ticket, the hash function is the rule that turns a ticket into a hook number, the bucket is the hook, and the stored value is the coat."
- Problem: mapped: ticket = key, rule = hash function, hook = bucket, coat = value, two tickets on one hook = collision. Not mapped: a lookup that finds nothing (Two Sum asks about a `need` that is usually not there; in a coat check you always hold a ticket you were given), insertion order (you are given the ticket, you do not choose it), load factor and growing the room, or the "set" case (a hook with no coat). The first two Two Sum rows (both lookups miss) cannot be predicted from the analogy.
- Evidence: reading `analogy.body` against `how.steps` and the by-hand rows 1-5 ("No").
- Proposed fix: add: "Asking about a ticket nobody has turned in is also fast: the attendant goes to that hook, finds nothing, and says no." Mention that a busier room is slower, so real tables are built larger than needed.
- Status: open

### F13 (primary C5, Minor) `how` covers only Two Sum; the LC 128 tab shows set order that the code does not have
- Where: `explain.ts` `how.title` "How it works (Two Sum)"; `model.ts` `runModel` (`arrayLabel: 'distinct numbers in first-seen order'`) vs code `for x in s`.
- Problem: the numbered steps cover only the first tab. The anagram and run tabs are explained by `extra` and step messages only (every code line has a matching step message, so reproducibility is fine: step-to-line map checked). The run tab iterates the distinct values in first-seen order, while the shown Python iterates the set `s`, whose order for ints is hash order (for `[100,4,200,1,3,2]`, `list(set(...))` gives `[1, 2, 3, 100, 4, 200]`, checked with `python3 -I`, while the trace visits 100, 4, 200, 1, 3, 2); the answer is identical but the trace order is not what the code would do.
- Evidence: `longest_consecutive` run in a fresh interpreter equals the independent result on all 4 presets and 2000 random cases; model `order = [...new Set(nums)]`.
- Proposed fix: say in `arrayLabel` or `watch.notice` "numbers are shown in first-seen order; Python visits a set in its own order, which does not change the answer". Optionally add a short "How it works" line for tabs 2 and 3.
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "1,000 items could mean about a million checks" | n^2 = 10^6; unique pairs n(n-1)/2 = 499,500 | OK as an order of magnitude |
| "A hash map stores pairs of a key ... and a value ... called a dictionary in Python" | `{}` in the code panels | OK |
| "set (a map that keeps only keys)" | Python `set(nums)` in LC 128 code | OK |
| "Two tickets can point to the same hook. That is a collision, and the attendant simply checks the full ticket" | Bullinaria 10.4 p87 and 10.7 chaining p91 (lists in a bucket are searched) | OK |
| "8 and 3 both land in bucket 3" with 5 buckets, key modulo 5 | `8 % 5 = 3`, `3 % 5 = 3`; model dump "Remember seen[8] = 0 in bucket 3 ... seen[3] = 1 in bucket 3" | OK |
| "look up before you insert, or a number can pair with itself" | `bad([5],10)` (insert first) returned `[0, 0]`; shown code returns `[]`; `bad([3,2,4],6)` returned `[0, 0]`, shown code `[1, 2]` | OK |
| "if 2*x equals the target, the pair is found at the second occurrence before any overwrite" | `two_sum([3,3],6) = [0,1]`, `two_sum([2,2,2,5],7) = [2,3]`, `two_sum([3,4,3],7) = [0,1]` | OK |
| "Group anagrams by the sorted letters ... the empty string is a valid key" | preset `['', 'a', '', 'a', 'ba', 'ab']` gives `[['',''],['a','a'],['ba','ab']]` | OK |
| Pitfall: without the `x - 1` check a sorted run of n numbers costs O(n^2) | each of n starts walks n-i items: n(n+1)/2 | OK |
| "Checking every pair could take up to 15 comparisons" (6 numbers) | C(6,2) = 15 | OK |
| "One pass and six lookups found the pair 7 + 5" | by-hand loop below: 6 lookups, hit at i=5; model stat LOOKUPS 6 | OK |
| LC numbers in variant labels: "LC 1", "LC 49", "LC 128" | `lc-snapshot.json`: 1 Two Sum, 49 Group Anagrams, 128 Longest Consecutive Sequence | OK |
| LC rows 1, 217, 49, 128, 238, 36: number, title, difficulty, premium flag | `lc-snapshot.json` (all `paid: false`) | OK, no premium rows |
| Code panels run exactly as shown, fresh interpreter, no imports needed | `python3 -I`; no names beyond builtins (`enumerate`, `sorted`, `set`, `max`) | OK; Tier 0 listed no hits for this lesson |

## Features checked
- Variants: Seen map (LC 1), Canonical key (LC 49), Set and run starts (LC 128): all exist, labels match the problems.
- Custom target input for the Two Sum tab ("or type a target (first input)", range -10..30): exists; it always uses the first preset's list. With target 12 it reproduces preset 0.
- "The label 'look up' or 'insert' marks the bucket being used": exists on Two Sum and LC 128 (`look up`); the anagram tab uses the label `key`, because its buckets are the sorted keys, not hashed numbers. The "5 buckets, key modulo 5" statement applies to the Two Sum and LC 128 tabs only; the anagram table has one row per key and no hashing, which `watch.notice` ("Switch tabs to see the other two keys") does not say.
- "Orange cell" = Current (hot): matches. "Grey ones already done": see F4.
- Counter/frequency map: not present (F6). Load factor and resizing: not present (F2). Hashable keys: not present (F5).

## Data hygiene (fields the learner does not see)
- `template`: `seen = {}` ... `seen[x] = i` is the same as the code panel; runs correctly when wrapped in a function. OK.
- `when`: "O(1) lookup" is average-case (F2); "counting" is untaught (F6). `core`: "Store seen values, counts or canonical keys in a hash map or set so repeated scans become O(1) lookups." correct as a summary, "counts" again untaught.
- `visualization`: "highlight collision and lookup hits": the lookup hit highlight exists ('hit' state); collisions are shown only through the bucket chain and the F3 message.

## C3 by-hand table recomputation
The by-hand example (`[8, 3, 14, -6, 7, 5]`, target 12) shares preset "Pair, collisions" with the model. Independent loop (`python3 -I`, not the code panel):

| TAKE x | NEED | NEED IN seen? | seen after | lesson | recomputed |
|---|---|---|---|---|---|
| 8 at 0 | 4 | No | {8: 0} | same | same |
| 3 at 1 | 9 | No | {8: 0, 3: 1} | same | same |
| 14 at 2 | -2 | No | {8: 0, 3: 1, 14: 2} | same | same |
| -6 at 3 | 18 | No | {8: 0, 3: 1, 14: 2, -6: 3} | same | same |
| 7 at 4 | 5 | No | {.., 7: 4} | same | same |
| 5 at 5 | 7 | Yes, index 4 | Return [4, 5] | same | `ret [4, 5]` |

No row differs; the last row is the answer; the model's message sequence for this preset produces the same rows (dump `two-sum#0`). The table needs a map (the alternative is the 15-pair scan). Preset answers vs independent implementations (shown code panel run fresh vs brute force or `Counter`-keyed grouping or a sorted-set walk):
- Two Sum: `[4,5]` vs `[(4,5)]`; `[0,1]` vs `[(0,1)]`; `[]` vs none; `[]` vs none. Custom target 12 same as preset 0.
- Group Anagrams: all four presets equal the independent grouping (3 groups, 1 group, 4 groups, 3 groups with `['','']`).
- Longest Consecutive: 4, 4, 1, 1 equal the independent walk.
- 2000 random inputs: `longest_consecutive` equals the independent value; `two_sum` returns valid distinct-index pairs exactly when brute force finds one; `group_anagrams` equals the count-tuple grouping ("random ok").
- Model `verify` results: all "Matches brute force" on every preset.
Watch.notice vs legend: "look up", "insert", "orange" exist; "grey" does not for the done cells (F4).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 1 | Two Sum | good | Standard solution is the value-to-index map; note "One pass replaces O(n²) pair search" is true. Unverified against tags (GraphQL blocked). |
| 217 | Contains Duplicate | good | Set membership; the only de-duplication row; note is correct. |
| 49 | Group Anagrams | good | Canonical key; note is correct but the "26-count tuple" is never explained (F5). |
| 128 | Longest Consecutive Sequence | good | The O(n) set solution is the standard one; note correct. Also in union-find as an alternative (justified). Hash-set fit is exact, not merely tagged. |
| 238 | Product of Array Except Self | weak (for hashing) / good (for arrays) | Not a hash problem; the standard solution is prefix and suffix passes. It fits the "Arrays" half of the title, which the lesson does not teach (F1). Related to prefix-sums topic. |
| 36 | Valid Sudoku | good | One set per row, column and box (key by `(r//3, c//3)`): hash set use. Easier than 128 and 238 (F11). |
Duplicates in the topic: none. Premium: none. LC numbers in lesson text and variant labels (1, 49, 128): correct. Order: not strictly easy-to-hard (F11). Coverage: map, set, canonical key, array pass; missing a frequency-count row.

## C5 consistency notes
Analogy mapping (coat check):
| Analogy element | Concept element |
|---|---|
| coat check | hash table |
| ticket | key |
| rule turning ticket into hook number | hash function |
| hook | bucket |
| coat | value |
| two tickets on one hook, checking the full ticket | collision, comparing the full key |
| Not mapped: a lookup that finds nothing, load factor and growth, set (no value), choosing a canonical key, the array. |

How-step to code mapping (Two Sum, 0-based code lines): step 1 -> line 1 `seen = {}`; step 2 -> lines 2-3 (`for`, `need = target - x`); step 3 -> line 4 `if need in seen`; step 4 -> line 5 `return [seen[need], i]`; step 5 -> line 6 `seen[x] = i`; final `return []` line 7 is not a how-step (step message exists). In order. Anagram and run tabs: the `step.line` values (1-7 and 1-10) each point at the intended statement (checked against `code`); no how-steps for them (F13).
Running the how-steps on the by-hand example gives the same six rows. A newcomer can predict the first two rows (both misses) after idea and how, but not from the analogy (F12).
Contradictions: idea ("about one step") vs unstated worst case (F2); extra "key is the number you need" vs how-step 1 (F7); watch "grey" vs legend (F4); hit message "different keys" vs the same step's own meaning (F3). `limits` ("look up before you insert"), `pitfalls[0]` and the how-step order agree.

## Unverified claims
- LeetCode `topicTags` and problem statements for all six rows: the GraphQL request was blocked in this environment; fit verdicts rest on the standard solutions, which I ran for 1, 49 and 128 (code above) and reasoned for 217, 238 and 36 (no run).
- "Python dict uses open addressing and resizes" (used in F2/F12 as background, not as a lesson claim): not checked against the Python docs; the lesson does not make a claim about CPython's internals.
- Python `Counter`/`collections` page loaded but was not used; nothing in the lesson depends on it.

## Resolution
- F1: fixed. Retitled "Hash Maps & Sets" (curriculum title, when, core, visualization); array fundamentals and LC 238 recorded in `fixes/arrays-hashing.todo.md`, row 238 removed.
- F2: fixed. Idea intro states average O(1) vs O(n) worst case (collisions, mostly-empty tables, growth); analogy third paragraph on crowded rooms; watch notice says the toy table never grows; chip rewritten.
- F3: fixed. `bucketNote` takes hit/miss: a hit says "holds only 7" or names the other keys, then "The key 7 being looked up is there"; a miss uses agreeing singular/plural wording.
- F4: fixed. Notice says light blue cells were handled earlier; legends use `soft` (light blue) instead of `range` (white), "Current run" corrected, "Lookup hit (table)" entry added to Two Sum and run tabs.
- F5: fixed. `limits` says keys must be immutable (string or tuple, not list); extra mentions the letter-count tuple; LC 49 note says keys must be immutable.
- F6: fixed (sentence) and todo (frequency tab). Extra explains counting and sets; LC 169 Majority Element added as an Easy counting row (verified in lc-snapshot.json; GraphQL was blocked).
- F7: fixed. Extra now says you store each value and ask about the value you need.
- F8: fixed. Chip gives per-case costs.
- F9: fixed. Stat renamed "PAIRS A NESTED LOOP WOULD HAVE TRIED" and uses i(i+1)/2 (15 at the hit on the by-hand input).
- F10: fixed. Preset "Duplicate values" is now `[2, 2, 9, 5]` target 7 (overwrite is visible, answer [1, 3]); the store message says "replacing the earlier index"; negatives print as `12 - (-6)`.
- F11: fixed. Order 1, 217, 169 (Easy), 49, 128, 36 (Medium); 238 removed to the TODO file.
- F12: fixed. Analogy covers a miss and crowding.
- F13: fixed (label) and todo (how-steps for tabs 2 and 3). Run tab array label says Python may visit a set in another order.
