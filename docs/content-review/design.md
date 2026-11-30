# design: Design Data Structures & Randomized Algorithms

Reviewed: 2026-11-29 · Commit: 84c23ed · Sources used (cited): Bullinaria, *Lecture Notes for Data Structures and Algorithms* (printed page numbers from the footers): 3.5 Doubly Linked Lists p18-19, 10.11 Complexity of hash tables p96; Wikipedia Reservoir sampling https://en.wikipedia.org/wiki/Reservoir_sampling ; Wikipedia Fisher-Yates shuffle https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle ; code I ran (scratch under `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/design/`: `t.py`, `t2.py`, `dump.json`, `msgs.txt`); `lc-snapshot.json` tags. · Fetched, not cited: Wikipedia Cache replacement policies https://en.wikipedia.org/wiki/Cache_replacement_policies (200; the LRU facts I needed are covered by running the code); Python docs collections https://docs.python.org/3/library/collections.html (200; I compared against a hand-written OrderedDict-style reference instead, and used `collections.OrderedDict` in `t.py`). LeetCode statements not fetched (fit judged from tags and the standard solutions).
`tier0-code-panels.md` row `design [randset]`: missing import (`import random`); confirmed below (F4).

## Scope contract
Concepts the title, subtitle, curriculum `when`/`core`/`complexity` name: design data structures (hash map + doubly linked list = LRU; hash map + frequency lists = LFU; hash map + array with swap-remove), randomized algorithms (reservoir sampling "each of n items with probability k/n", `getRandom` uniform), O(1) per operation, O(1) memory for reservoir, sampling from streams, caches.
Taught: LRU (map + list, get/put, eviction at `tail.prev`, update counts as use, sentinels), min stack (pairs), random set (array + index map, swap-remove, uniform pick 1/n).
Missing or only touched: reservoir sampling (absent from explainer, copy and tabs; only in `core`, `template`, chip, rows 398/382), Fisher-Yates shuffle (absent; only a row), weighted random pick (row only), LFU (named in `core`, row only), the words "doubly linked" (never written in the displayed text; the visual draws `doubly`), O(1) average vs amortised vs worst case (never stated).

Per-technique coverage (C2):
| Technique | Definition | Mechanism | Update/query | Cost | Analogy | Edge cases |
|---|---|---|---|---|---|---|
| LRU cache (map + list) | yes (idea) | yes (how 1-5) | get, put, evict | O(1) asserted, unqualified | coat check | miss, update-as-use, capacity 1, empty (presets) |
| Min stack (pairs) | `extra` only | `extra` + tab | push/pop/top/getMin | O(1) asserted | none | duplicate minimum (pitfall + preset) |
| Random set (array + map) | `extra` only | `extra` + tab + pitfall 3 | insert/remove/getRandom | O(1) asserted | none | remove last (preset), remove only element |
| Reservoir sampling | **absent** | absent | absent | chip only | none | none |
| Fisher-Yates shuffle | **absent** | absent | absent | absent | none | none |
| Hash map with frequency lists (LFU) | `core` only | absent | absent | absent | none | none |

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 1 |
| C2 Matches title | fail | 0 | 1 | 0 |
| C3 Example matches topic | warn | 0 | 0 | 1 |
| C4 LeetCode fit | warn | 0 | 0 | 1 |
| C5 Idea and how make sense | warn | 0 | 0 | 4 |

## Findings

### F1 (primary C2, also C4; Major) "Randomized Algorithms" is in the title but no randomized algorithm is taught
- Where: title (curriculum `title`), `explain.ts` (all fields), `copy.tsx`, variants in `index.ts`; chip in `curriculum.ts` `complexity`.
- Lesson says: title "Design Data Structures & Randomized Algorithms"; chip "O(1) per operation for the designs; O(1) memory for reservoir."; the only random content is `get_random` in the Random-set tab ("Each of the 3 elements has probability 1/3 because the array has no holes").
- Problem: `grep -ri "reservoir\|fisher\|shuffle\|sampl" src/lessons/design/` returns nothing. Reservoir sampling (the chip names it), Fisher-Yates shuffle and weighted picking appear only as LeetCode rows (398, 382, 384, 528) with one-line notes, so the learner never sees why `randrange(n) == 0` keeps each item with probability 1/n, what the shuffle loop bounds are, or that a uniform pick from a dense array is itself a (trivial) randomized algorithm. The chip also advertises a cost ("O(1) memory") for a topic with no tab.
- Evidence: grep above (no hits). Wikipedia Reservoir sampling: "a family of randomized online algorithms for choosing a simple random sample, without replacement, of k items from a population of unknown size n in a single pass". I ran the curriculum `template` (k = 1) 100000 times on a stream of 5: counts 0:19888, 1:20085, 2:19893, 3:20207, 4:19927 (expected 20000 each, 1/n per item holds), so the template is right but nothing on screen teaches it.
- Proposed fix: add a fourth tab "Reservoir sampling (k = 1)" (stream, `n += 1; if random.randrange(n) == 0: pick = x`, message "item n replaces the pick with probability 1/n, and an earlier pick survives item n with probability (n-1)/n, so after n items each has 1/n") and a short Fisher-Yates paragraph (for i from n-1 down to 1, swap `a[i]` with `a[randint(0, i)]`; Wikipedia: "produces an unbiased permutation: every permutation is equally likely"); or scope them out in `extra` ("reservoir sampling and shuffling are practice rows below, not demonstrated") and drop "O(1) memory for reservoir" from the chip.
- Status: open

### F2 (primary C1; Minor) "constant time" is never qualified as expected/amortised
- Where: `explain.ts` `when.body`, `limits.body`; `copy.tsx` `why`; curriculum chip `complexity`.
- Lesson says: "demands every operation in constant time, meaning the cost does not grow with the amount of data"; "every operation must be a direct jump, never a search"; "stays O(1)"; chip "O(1) per operation for the designs".
- Problem: the map lookups are O(1) on average only, and `list.append` in the random set is amortised O(1); a hash map's worst case is O(n) (all keys colliding). The lesson says "almost instantly" once for a hash map but then states hard "constant time". The linked-list moves and the min-stack operations are true worst-case O(1), so the three tabs differ and the page treats them as one claim.
- Evidence: Bullinaria 10.11 p96: "insert, search and delete all have O(1) time complexity if the load factor of the hash table is kept reasonably low, e.g. below 0.5, but having higher load factors can considerably slow down the operations." The same page states the figures are "the average number of location checks".
- Proposed fix: append to `limits.body` or `why`: "O(1) for the map calls means expected time with a reasonable hash function (Bullinaria 10.11), and the array append is amortised O(1). The pointer moves and the min-stack operations are O(1) in the worst case."
- Status: open

### F3 (primary C5; Minor) "doubly linked" and why a singly linked list or an array would not do are never stated
- Where: `explain.ts` `idea.intro`, `how.steps[2]`, `limits.body`; `copy.tsx` `why`.
- Lesson says: "A **linked list** (a chain of nodes, each pointing to its neighbours)"; "Unlink that node from where it sits, which takes one step because it knows both neighbours."
- Problem: the word "doubly" never appears in displayed text (the visual and the panel use `prev`/`next`). The reason the list must be doubly linked (a singly linked node cannot reach its predecessor, so unlinking from a held reference would need an O(n) walk from `head`) and why an array fails (move-to-front or evicting from the front shifts O(n) elements) is implied, not said. `why` only says "a list or array has order but needs a search". Sentinels are explained only in a code comment and the first step message, not in the how-steps (step 1 calls them "markers"); the empty-list reason is given in the first message only.
- Evidence: Bullinaria 3.5 p18: "the doubly linked list also has an easy way to get the previous element, as well as to the next element." I checked tail/head consistency: how-step 1 (head side newest, `tail.prev` oldest), panel (`_push_front` after `head`, evict `self.tail.prev`), model (`chain` head first, `chain.pop()` evicts) and visual (`ids = ['h', ...chain, 't']`) all agree; 20000 random op sequences matched an OrderedDict reference (below).
- Proposed fix: in `how.steps[0]` write "a **doubly linked** list (each node has `prev` and `next`) with `head` and `tail` sentinel nodes (dummy ends that are never evicted, so the list is never 'empty' at its edges)"; add to `why`: "The list is doubly linked because the node you hold must be able to reach its previous neighbour; with a singly linked list you would have to walk from `head` to find it."
- Status: open

### F4 (primary C5, also C1; Minor) Random-set panel never imports `random`, and the trace picks are seeded, not random
- Where: `model.ts`/`randomSet.ts` code panel line `return self.vals[random.randrange(len(self.vals))]`; trace uses `seededPicker(7)`.
- Lesson says: panel line above; message "Pick a random index in 0..2: index 0, so 4."
- Problem: run exactly as shown (fresh interpreter), `RandomizedSet().get_random()` raises `NameError: name 'random' is not defined` (confirms `tier0-code-panels.md`). The trace does not use `random` but a fixed MINSTD generator, so every replay picks the same index; the page never says so. Message grammar for a single element: "Each of the 1 elements has probability 1/1".
- Evidence: `t2.py`: `NameError random is not defined`. The other two panels exec cleanly with no imports.
- Proposed fix: add `import random` as the first panel line (shifting `step.line`), and add to the tab note or legend: "The trace uses a fixed pseudo-random sequence so it replays the same way." Optionally pluralise the message ("Each of the n elements" with n = 1 handled).
- Status: open

### F5 (primary C5; Minor) Analogy: collecting a coat removes it, a cache `get` does not; sentinels, capacity and value have no mapping
- Where: `explain.ts` `analogy.body[0]`.
- Lesson says: "Whenever someone collects a coat, you hang it back at the front."
- Problem: in a coat check a collected coat leaves; here the coat is "hung back", which only works if the person returns it, so the mapping "get = collect" reads oddly. The two `head`/`tail` sentinels, capacity (a full rack) and the stored value have no analogue; only key/ticket, hook/node, rack/list, ticket book/map, eviction at the back are mapped. The analogy covers LRU only, not the other two tabs.
- Evidence: reading of the text against the how-steps and panel.
- Proposed fix: say "Whenever someone peeks at a coat (a `get` or an update), you move it to the front; the coat stays in the rack", and name the two empty hooks at each end of the rack as the sentinels.
- Status: open

### F6 (primary C4; Minor) LeetCode table: order, no Easy row, untaught rows, two weak fits, a tab with no row
- Where: `curriculum.ts` design `problems`.
- Problem: order is Med, Hard, Med, Hard, Hard, Med, Med, Med, Med, Hard (460/381/432 before the easier 398/382/384/528); there is no Easy row (design-tagged Easy problems such as 705 Design HashSet, 706 Design HashMap, 622 Design Circular Queue are not in the table; I could not check them against `lc-snapshot.json`, which holds only referenced rows, so this is from my own knowledge: Unverified). Rows 460, 432, 398, 382, 384, 528 have no tab or explainer text (see F1). 528 Random Pick with Weight is a randomized problem but its technique is prefix sums plus binary search (tags: Prefix Sum, Binary Search, Randomized): weak fit as a design/random technique. 295 Find Median from Data Stream is "Design"-tagged but its standard solution is two heaps (tags include Heap); it also appears in the `heap` lesson, and "(see §12)" is the only link: weak here, justified in `heap`. The min-stack tab is labelled "LC 155" but 155 is not a row here (it is in `stack-monotonic`). 146 also appears in `linked-lists` with a different note ("O(1) lookup and O(1) move-to-front or evict"): justified in both (the linked-lists row is the list half, this row the pairing); keep, it is the home row here.
- Proposed fix: reorder 146, 380, 398, 382, 384, 528, 381, 460, 432, 295 (or 295 removed); add an Easy such as 706; add 155 as a row or change the tab label to "min stack (LC 155 is in the stack lesson)".
- Status: open

### F7 (primary C5; Minor) Panels use snake_case method names that do not match LeetCode's Python signatures, under an "LC" label
- Where: `minStack.ts` panel (`get_min`), `randomSet.ts` panel (`get_random`), problem lines `LC 155 (extra classic pairing)` and `LC 380`.
- Problem: LeetCode's Python3 templates call `getMin()` and `getRandom()` (the lesson's own preset labels and messages say `getMin()`/`getRandom()`), so the shown class does not pass the judge as pasted. LC 146 (`LRUCache(capacity)`, `get`, `put`) and LC 380's `insert`/`remove` match; LC 380's `remove` returns bool as in the panel; LC 155 `push/pop/top` match.
- Evidence: the panel text vs preset names (`getMin()` in `dump.json`).
- Proposed fix: rename to `getMin`/`getRandom` in the panels, or add a comment "LeetCode names these getMin/getRandom".
- Status: open

### F8 (primary C3; Minor) Legend does not match the drawn nodes
- Where: `lru.ts` legend `{label:'Held / being dropped', kind:'dim'}`, `Visual.tsx` `tone: 'detached'` / `'dummy'`, `explain.ts` `watch.notice`.
- Problem: the `dim` swatch is a filled grey square (`.legend i.dim { background: var(--dim) }`), but the held node is drawn with a dashed border on the page background (`.linkedlist-node--detached { border-style: dashed; background: var(--bg) }`), and the `head`/`tail` sentinels are drawn the same dashed way but are not in the legend. `watch.notice` says "Now step through the three designs" but describes only the LRU tab; the min-stack and random-set legends ("Stored pair", "Array slot") are not described.
- Evidence: CSS above; `src/styles/styles.css` lines 306-308, `LinkedList.css` lines 13-14.
- Proposed fix: legend entries `Held / being dropped (dashed)` and `head / tail sentinel (dashed grey)`; add one sentence to `watch.notice` for the other two tabs.
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| Example table: put(1,1) -> 1; put(2,2) -> 2,1; get(1) -> 1 and list 1,2; put(3,3) evicts 2 -> 3,1 keys 1,3; get(2) -> -1; get(3) -> 3 | `t2.py` running the LRU panel as shown | all six rows identical (list, keys, result) |
| LRU: map + list, both get and put refresh, miss does not | 20000 random sequences (cap 1-5, 40 ops, keys 0-7) of the panel vs `collections.OrderedDict` reference (`move_to_end`, `popitem(last=False)`), also comparing the linked-list order and map keys after every sequence | `lru bad 0` |
| Same for the trace model (`buildLru`), 2000 random sequences: return values parsed from step messages, final chain order and values vs a list reference, plus `verify.ok` | scratch vitest | 0 mismatches |
| Min stack pairs; duplicate minimum | 20000 random op sequences of the panel vs `min(list)`; model 2000 sequences | 0 mismatches |
| Pitfall 4 "push the old minimum onto a second stack whenever the new value is <= the current minimum (use <=, not <)" | `t2.py` second-stack version with `<=` vs `<` | `<=`: 0 errors; `<`: 37167 wrong minimums over 5000 sequences |
| Random set: array + value-to-index map, invariant `pos[vals[i]] == i`, dense array | 20000 random sequences with `import random` supplied, asserting the invariant after every op and results vs a `set`; model 3000 sequences (no getRandom on an empty set) | 0 mismatches, 0 invariant failures |
| "getRandom uniform because the array is dense" | 100000 draws from a set built by inserting 0-9 and removing 3, 9, 0 (7 left) | counts 1:14220 2:14367 4:14321 5:14234 6:14345 7:14233 8:14280 (expected 14286); chi-square 1.48 on 6 df (critical 12.6 at 5%): uniform |
| Pitfall 3: write the moved element's index before deleting the removed value, else removing the last element re-adds it | `t.py`: panel order on `[1,2]` remove 2 -> `vals [1], pos {1:0}`. Opposite order (delete first, then `pos[last] = i`): `vals [1], pos {1: 0, 2: 1}` (stale entry for 2), and with a single element `remove(1)` leaves `pos {1: 0}` and the next `insert(1)` returns False | claim true, and the opposite order really breaks (stale key rather than a duplicate array slot; wording "re-added" is right for the map) |
| Eviction side: head side newest, `tail.prev` oldest | how-step 1, panel `putLru`, model `chain.pop()`, visual `ids` order | consistent in text, code and visual |
| "`put` on an existing key updates the value and also counts as a use" | panel `putOld` unlinks the old node then pushes a fresh one at the front; preset "Update refreshes" | true (`t.py`: `put(1,1); put(1,5); get(1) == 5`) |
| Single `put` over an existing key at capacity does not evict | panel uses `if/elif` so the full check is skipped | true (capacity 1 case in `t.py`) |
| Reservoir template (k = 1) keeps each of n items with probability 1/n | 100000 runs, n = 5 (see F1) | uniform |
| Every preset's `verify.ok` (12 presets) | scratch vitest dump | all True |
| LRU panel and min-stack panel run with no imports | `exec` in a fresh namespace | defined, correct |

## Features checked
Variants: LRU cache (map + linked list), Min stack (pairs), Random set (map + array); each has 4 presets, a problem line, legend, stat tiles (LRU: SIZE, GET HITS, GET MISSES, EVICTIONS; min: SIZE, MIN, TOP; random set: SIZE, RELOCATED, REJECTED), round bar, step messages and a code panel; all exist. "node in hand" label exists (`Visual.tsx`). "chain of nodes ... between the head and tail markers ... sits above the map table": true (LinkedList then HashTable). No toggle or predict feature is promised.
Out-of-contract inputs (no preset reaches them, no custom input): `getRandom` on an empty set prints "0..-1: index 0, so undefined"; `getMin`/`top` on an empty stack throws `Cannot read properties of undefined (reading 'low')` in the model; `LRUCache(0).put` raises `AttributeError`. LeetCode constraints exclude all three (capacity >= 1, calls only on non-empty): Info.
Python note: modern dicts keep insertion order, so "a hash map has no order" means no recency order; a Python `OrderedDict.move_to_end` solves LRU directly, which the lesson never mentions (Info; row 460's note names ordered-dict).

## Data hygiene (fields the learner does not see)
- `core` names "hash map plus frequency lists (LFU)" and "reservoir sampling ... probability k/n" (true per Wikipedia) but neither is taught; the `template` is the k = 1 case only (works, tested) while `core` says k/n.
- `visualization`: "map and list connected with pointers; animate moving a node to the head on access." matches the LRU tab.

## C3 by-hand table recomputation
The example (capacity 2, `put(1,1), put(2,2), get(1), put(3,3), get(2), get(3)`) is the same sequence as the preset "LC example". I ran the LRU panel as shown (`t2.py`) and printed result, list newest-first and sorted map keys after each call:
`put(1,1) None [1] [1]`; `put(2,2) None [2,1] [1,2]`; `get(1) 1 [1,2] [1,2]`; `put(3,3) None [3,1] [1,3]`; `get(2) -1 [3,1] [1,3]`; `get(3) 3 [3,1] [1,3]`.
The lesson's table matches on every row, and the last row is `get(3) = 3`. The trace model's final chain for that preset matches too. Needs the LRU technique (the list order is what makes key 2 the victim): yes. Variant labels: "LRU cache: map + linked list", "Min stack: pairs", "Random set: map + array" each match their panel. Problem lines: LC 146 (panel solves it: constructor `capacity`, `get`, `put`), LC 380 (see F7), "LC 155 (extra classic pairing)" (see F7). Words in `watch.notice` ("node in hand", `head`, `tail`, stat tiles of hits, misses, evictions) exist in the model; only the legend swatch nuance is off (F8).

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 146 | LRU Cache | good | Tags Hash Table, Linked List, Design, Doubly-Linked List; the tab solves it; also listed in `linked-lists` (justified there as the list half). |
| 460 | LFU Cache | good | Standard: key to freq plus freq to ordered list, track minFreq; named in `core`, not demonstrated. Hard before Medium rows. |
| 380 | Insert Delete GetRandom O(1) | good | The random-set tab; note "Array plus index map; remove by swapping with the last" is true and specific. |
| 381 | ... Duplicates allowed | good | Standard: value to set of indices plus array; note correct but thin ("Map value to a set of indices"): omit the swap-with-last detail. |
| 432 | All O`one Data Structure | good | Doubly linked list of count buckets plus a map; true; not taught. |
| 398 | Random Pick Index | good | Reservoir sampling (tag Reservoir Sampling); the reservoir idea is untaught (F1); note is one phrase. |
| 382 | Linked List Random Node | good | Reservoir k = 1; same remark. |
| 384 | Shuffle an Array | good | Fisher-Yates; no explainer text. |
| 528 | Random Pick with Weight | weak | Standard solution is prefix sums plus binary search; belongs to binary-search/prefix sums, the random draw is the only link here. |
| 295 | Find Median from Data Stream | weak | Standard solution is two heaps; also in `heap`; "(see §12)" is the only reference. |

Missing: 155 (a tab), an Easy row (705/706/622 are my suggestions, Unverified against the snapshot), no premium rows (all `premium: false`, consistent with the snapshot `paid: false`).

## C5 consistency notes
Analogy mapping: ticket book = hash map; rack = linked list; coat = node; front/back of the rack = head side/tail side; ticket = key; "tear its ticket out" = `del map[lru.key]`; unmapped: sentinels, capacity, value, the effect of a `get` that does not remove the coat (F5).
How-step to code-line mapping (LRU panel): step 1 = `__init__` (`self.cap, self.map`, `head, tail`, link line); step 2 = `getMiss` and `getNode`; step 3 = `_unlink` then `_push_front` (`getUnlink`, `getPush`); step 4 = `putLru`, `putEvict`, `putDel` (`tail.prev`); step 5 = `putNew`, `putPush`, with `put` on an existing key via `putHas`/`putOld`. In order, one to one. Random-set and min-stack tabs have no numbered how-steps (only `extra` prose), so the map from text to panel lines is by message only: acceptable but thin.
Contradictions: none between idea, when, limits, why and pitfalls; term usage consistent (newest/oldest, head/tail). A newcomer reading idea + analogy + how can predict the first two example rows (put(1,1) -> list 1; put(2,2) -> list 2,1) but cannot tell why the list is doubly linked (F3).
Hash costs: map claims "O(1)" unqualified (F2).

## Unverified claims
- LeetCode statements, constraints and Easy-row suggestions (705, 706, 622, 981) not fetched; fit judged from snapshot tags and the standard solutions.
- Wikipedia Cache replacement policies loaded but no sentence was needed; the LRU definition was checked by running the code.

## Resolution
- F1 fixed (retitled "Design Data Structures (LRU, Min Stack, Random Set)"; chip, `when`, `core`, `template`, `visualization` rewritten; reservoir, Fisher-Yates, weighted pick moved to `fixes/design.todo.md`; rows 398, 382, 384, 528 removed).
- F2 fixed: `limits` and the chip now say expected O(1) for map calls, amortised for `append`, worst case for pointer and min-stack operations.
- F3 fixed: how-step 1 says doubly linked and defines sentinels; one sentence on why a singly linked list or array is not enough (how-step 3 and `why`).
- F4 fixed: `preamble: ['import random']` for the random-set panel; pick message handles n = 1 and mentions the fixed seeded picker (also in `watch.notice`).
- F5 fixed: analogy says a looked-at coat moves to the front and stays; capacity, value and sentinels mapped. Analogy for the other two tabs: todo.
- F6 fixed: rows reordered Easy, Med, Hard; added 706 Design HashMap (Easy) and 155 Min Stack (verified via GraphQL); 295 removed (in `heap`); randomized rows to todo. 460 and 432 kept.
- F7 fixed: `getMin` and `getRandom` in panels; problem line now "LC 155".
- F8 fixed: legend has dashed entries for the held node and the sentinels; `watch.notice` covers all three tabs.
