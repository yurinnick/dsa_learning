# trie: Trie (Prefix Tree)

Reviewed: 2026-11-29 · Commit: 5594ad0 · Sources used (cited): Princeton algs4 https://algs4.cs.princeton.edu/52trie/ ; Wikipedia Trie https://en.wikipedia.org/wiki/Trie ; `docs/content-review/lc-snapshot.json` (identity, premium, tags) ; LeetCode GraphQL statement for LC 211 (constraints) ; code I ran: `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/trie/chk.py` (panels verbatim in a fresh namespace, brute force), `.../trie/lc.py` (LC 14, 212, 421, 1268 reference solutions vs brute force), and a throwaway vitest run of the real model (dump in `.../trie/dump.json`, test file deleted, `git status` clean). Fetched, not cited: Bullinaria PDF (does not cover tries, not opened). Not read: LeetCode editorials; premium statements (none in this topic).

## Scope contract
Concepts the title names: Trie, Prefix Tree (no subtitle). Curriculum `when` (undisplayed): prefix search, dictionary of words, autocomplete, word search over many words. `core`: each node a character, paths are prefixes, flag nodes that end words, shared prefixes share nodes. Chip: "O(L) per op; O(total chars) space."
Taught: node/edge/root, insert (create or reuse edge, set end flag), `walk`, `search` vs `startsWith` (end flag), O(L) independent of word count, shared prefixes (node count vs letters), wildcard `.` search as DFS (tab + pitfall 2, LC 211), duplicate and empty word edge cases (presets).
Missing or only touched: delete (one pitfall sentence, no code or visual), space cost (chip only, "total chars" never explained; array vs dict children never distinguished), comparison with a hash set or sorted list (not made), Word Search II (LC 212) and Search Suggestions (LC 1268) (table rows only), binary trie for LC 421 (table row only), how-steps for the wildcard tab.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 2 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | pass | 0 | 0 | 0 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | fail | 0 | 1 | 2 |

Tier 0 lint (`tier0-code-panels.md`): one hit, `trie [wild]`: `root` defined outside the panel. Confirmed (F7). The `build` panel has no hit and runs verbatim in an empty namespace.

## Findings

### F1 (primary C5, also C3; Major) The Empty word preset says "was already a prefix of another word" on a trie that holds no other word
- Where: `model.ts` `trieTrace` line-9 message (`created === 0` branch); preset "Empty word" (`insert("")` is its first operation).
- Lesson says (step 3 of that preset, panel line 9): "Flag this node as a word end. No node was added: "" was already a prefix of another word."
- Problem: the trie is empty at that point (stats WORDS STORED 0, NODES 1). No other word exists, so the sentence is false and contradicts the picture. The branch assumes `created === 0` means "the word is a prefix of something already stored", which is only true when the trie is non-empty (or for a repeated word, which is handled by the earlier branch). The same text would also be wrong for any first insert that creates no node, which only the empty word can do.
- Evidence: `dump.json`, preset "Empty word", step 2: `2 9 Flag this node as a word end. No node was added: "" was already a prefix of another word. ["1","1","0"]`, preceded by stats `["0","1","0"]` at step 0 (no word stored).
- Proposed fix: add a branch: when `created === 0` and no word was stored before (`tally.words === 0` before this insert) say "The empty word has no letters, so no node is added: the flag goes on the root itself." Keep the current text only when another word exists.
- Status: open

### F2 (primary C2, also C1; Minor) Delete is mentioned as a pitfall, but there is no delete code, step or preset, and the rule is incomplete
- Where: `copy.tsx` `pitfalls[3]`; curriculum LC 212 row ("delete found leaves").
- Lesson says: "When removing a word, only delete nodes that have no children and are not another word's end. Cutting a shared node erases words that merely share its prefix."
- Problem: the statement is correct but it is the only trace of removal. It omits the first step (clear the word's own end flag; if the word is a prefix of another word, that is all there is to do) and the direction (prune upward from the word's last node until a node with another child or its own flag). Nothing in the panel or visualization lets the learner try it. Not named in the title, so Minor.
- Evidence: Wikipedia Trie, Deletion: "involves finding the node corresponding to the key, setting its value to null, and recursively removing nodes that have no children". (Cited as the standard algorithm; the lesson's rule is consistent with it.)
- Proposed fix: extend the pitfall: "Remove a word by clearing its end flag first. Then, walking back up, delete a node only while it has no children and is not another word's end. For `car` and `card`, removing `car` only clears one flag." Or state in `limits` that deletion is not shown.
- Status: open

### F3 (primary C2, also C1/C5; Minor) The displayed space claim "O(total chars)" is never explained, and the NODES stat is on a different basis from LETTERS IF SEPARATE
- Where: curriculum `complexity` chip (displayed); `explain.ts` `limits.body`, `extra.body`; `model.ts` stats.
- Lesson says: chip "O(L) per op; O(total chars) space." limits: "Each node holds its own table of children, so a trie can take a lot of memory when the words share little."
- Problem: (a) "total chars" appears only in the chip and is never defined (sum of all word lengths); the learner is not told that nodes <= total letters + 1, that sharing only reduces the count, or that the bound is in nodes, not bytes. (b) The lesson's dict children are what makes "a lot of memory" a constant-factor remark; with array children each node costs O(alphabet size) (26 slots for lowercase), which is the other usual statement of the space cost and is not mentioned, so the chip and the limits sentence do not obviously agree. (c) The stats compare NODES (includes the root: 6 for car, card, cat) with LETTERS IF SEPARATE (10, no root): at no sharing NODES = letters + 1 (preset "Empty word" shows NODES 2 against LETTERS 1), which a learner reading the two counters as "same thing counted two ways" will find odd. The by-hand outro handles the root correctly ("5 nodes besides the root"), the stat label does not.
- Evidence: Wikipedia Trie: "Each node contains as many links as the number of characters in the applicable alphabet" (array children) and the infobox space "O(n)" average, "O(wn)" worst. `dump.json` stats: Empty word step 7 `["2","2","1"]`; car, card, cat last step `["3","6","10"]`.
- Proposed fix: add one sentence to `extra.body`: "Space: at most one node per stored letter (plus the root), so O(total letters). Sharing prefixes only shrinks that; with an array of 26 children per node each node is bigger." Rename the stat to "NODES (with root)" or add a note in `watch`.
- Status: open

### F4 (primary C1, also C2; Minor) The motivation and cost section never compare with a hash set (or sorted list), and "O(L)" hides the assumption of O(1) child lookup
- Where: `explain.ts` `idea.intro`, `extra.body`.
- Lesson says: idea: "Checking every word one by one gets slower as the dictionary grows. A trie avoids that." extra: "Finding `car` takes 3 steps whether the trie holds 10 words or 10 million, because it never compares against other words ... O(L)".
- Problem: both statements are true, but the only alternative shown is a linear scan. A hash set also answers "is this exact word stored" in O(L) expected time (hashing the string reads every character), so the trie's real advantage is prefix queries (`startsWith`, autocomplete, wildcard) and sorted order, not exact lookup speed. A learner can leave thinking tries beat hashing at lookup. Also "one step per letter" assumes the child lookup is O(1): true for a dict or an array, not for a sorted or linked list of children.
- Evidence: Wikipedia Trie, "Replacement for hash tables": "Searching for a node with an associated key of size m has the complexity of O(m), whereas an imperfect hash function may have numerous colliding keys" and "Tries do not need a hash function"; search "takes O(m) time ... In a balanced binary search tree ... O(m log n)". Lesson claim itself checked by brute force (see Verified OK).
- Proposed fix: add to `extra.body`: "A hash set also finds an exact word in about O(L) time. What it cannot do cheaply is answer `startsWith`, because it would have to look at every stored word. A trie answers that in O(L) as well, and lists words in alphabetical order."
- Status: open

### F5 (primary C1; Minor) Pitfall 2 and limits overstate the wildcard cost for LC 211 and use "DFS" without defining it
- Where: `copy.tsx` `pitfalls[1]`; `explain.ts` `limits.body`.
- Lesson says: "A wildcard turns the walk into a DFS. A pattern of only dots can visit every node at that depth, so the O(L) bound no longer holds". limits: "A `.` that matches any letter forces you to try every child".
- Problem: true in general, and the "...." preset shows it (11 DFS calls on a 4-word trie). But (a) LC 211 promises at most 2 dots per query, so for the labelled problem the cost is bounded by about 26 x 26 x L, a point that is worth stating; (b) "forces you to try every child" is the worst case: the panel's `any()` stops at the first child that succeeds (the ".ad" and "b.t" presets do exactly that, message "The remaining children are not visited"); (c) DFS is not defined anywhere in the lesson.
- Evidence: LC 211 statement (GraphQL, `design-add-and-search-words-data-structure`): "There will be at most 2 dots in word for search queries." `dump.json`: ".ad" step 17 "any() stops here. The remaining children are not visited."; "...." stats end at DFS CALLS 11, DEAD ENDS 11.
- Proposed fix: pitfall 2: "A wildcard turns the walk into a depth-first search (try one child, backtrack if it fails). In the worst case, such as all dots, it visits every node up to that depth, so the O(L) bound no longer holds. LC 211 allows at most 2 dots, which keeps it small." limits: "may have to try every child".
- Status: open

### F6 (primary C5, also C1; Minor) The empty word is taught with the wrong subject and an undefined edge case
- Where: `copy.tsx` `pitfalls[2]`; preset "Empty word".
- Lesson says: "Insert and search both need the end flag on the root if empty strings are allowed; forgetting it makes `insert("")` vanish."
- Problem: only `insert` sets the flag; `search` reads it (the panel's `n.end` on whatever walk returns). "need the end flag" is loose. The empty word is also outside LC 208 (1 <= word.length), the lesson does not say so, and the lesson fixes a convention it never states: `startsWith("")` returns True even on an empty trie (panel and model), whereas "does any stored word start with this" would be False there (`any(x.startswith('') for x in [])` is False). The presets never test an empty trie with `startsWith("")`.
- Evidence: `chk.py`: `startsWith("")` on a fresh trie -> `True`; `any(x.startswith('') for x in [])` -> `False`; `model.ts` `bruteQueries` hard-codes `w === ''` as always matching.
- Proposed fix: "If you allow the empty word, `insert("")` must set the flag on the root itself, and `search("")` then reads it. In this lesson `startsWith("")` is always True, because the root is reached." Optional: note LC 208 never sends an empty word.
- Status: open

### F7 (primary C5; Minor) The wildcard panel cannot run alone and the tab has no how-steps; the build panel is not the LC 208 class API
- Where: `model.ts` `WILD_CODE`, `BUILD_CODE`; `explain.ts` `how` (insert/search/startsWith steps only).
- Lesson says: wildcard panel first line `def search(word):  # root holds the dictionary`.
- Problem: (a) Tier 0 lead confirmed: running the wildcard panel verbatim in an empty namespace and calling `search('a')` raises `NameError: name 'root' is not defined`. The comment points at the build tab's `root`, but the build tab's `Node` and `insert` are not on this panel, and LC 211 also needs `addWord`. (b) The numbered how-steps describe insert, `walk`, `search`, `startsWith` only; the wildcard recursion (base case `i == len(word)`, `.` tries all children via `any`, plain letter follows one edge) is explained only by step messages and one pitfall, so a learner on the second tab has nothing to read first. Not in the title, so Minor. (c) The build panel uses module-level `root` and functions, not `class Trie` with `insert`, `search`, `startsWith` methods as LC 208 asks; correct logic, different shape (the undisplayed `template` is the class form).
- Evidence: `chk.py` output `wild panel alone: NameError name 'root' is not defined`. With the build panel's `Node`/`insert` building `root` first, the wildcard panel matched brute force on 100,000 random queries (0 mismatches).
- Proposed fix: add a comment `# uses Node and insert from the first tab` (or include `Node` and `insert` as two lines), and add a short how for the wildcard tab: "Walk letter by letter; on a `.` try every child and stop at the first that returns True; at the end of the pattern the node must be a word end."
- Status: open

### F8 (primary C4; Minor) Row order is not easy to hard, and LC 14 (Easy) is fifth
- Where: `curriculum.ts` rows for slug `trie`: 208 Med, 211 Med, 212 Hard, 1268 Med, 14 Easy, 421 Med.
- Problem: the only Easy comes after a Hard and a Medium, and the Hard (212) sits in the middle.
- Proposed fix: 208, 14, 211, 1268, 421, 212.
- Status: open

### F9 (primary C4; Minor) LC 14 is tagged Trie but the intended solution is not a trie, and the row is unexplained about that
- Where: `curriculum.ts` LC 14 row: "Walk the trie while there is a single child and no word end."
- Problem: the note is a true description of a trie solution (I ran it: 0 mismatches against a pairwise-prefix brute force on 20,000 random inputs), but the standard solution is a column scan or comparing the lexicographically smallest and largest strings, which is simpler and uses O(1) extra space; a trie costs O(total characters) space for a problem that needs none. The learner is not told the trie is optional here.
- Evidence: `lc.py` LC14 mismatches 0. Snapshot tags for 14: Array, String, Trie.
- Proposed fix: "Optional trie route: insert all strings, then walk down while a node has exactly one child and is not a word end. A column scan is simpler, so use this to practise the 'single child' idea." (fit: weak-to-good as a practice row.)
- Status: open

### F10 (primary C4, also C2; Minor) LC 212 and LC 1268 carry techniques the lesson never shows; the 1268 note is ambiguous
- Where: `curriculum.ts` LC 212 row, LC 1268 row; explainer has no grid or autocomplete content.
- Lesson says: 212 "Trie of words; one DFS over the grid prunes by trie prefix; delete found leaves."; 1268 "Trie (or sorted list plus binary search) returning the top 3 per prefix."
- Problem: both notes are correct (I ran a trie plus grid DFS with leaf deletion against a per-word search brute force on 3,000 random boards, and a trie storing the first three sorted words per node against a filter-and-sort brute force on 5,000 cases: 0 mismatches). But the trie-as-pruning-oracle idea of 212 (stop the DFS as soon as the current path is not a trie prefix) is not in the lesson, which only shows exact walks and the wildcard DFS. In 1268 "top 3" means the three lexicographically smallest products; the note does not say so.
- Evidence: `lc.py` LC212 0, LC1268 0. Tags: 212 Array, String, Backtracking, Trie, Matrix; 1268 Array, String, Binary Search, Trie, Sorting, Heap.
- Proposed fix: 1268: "...returning the three lexicographically smallest words per prefix." Add one sentence to `when`: "A trie also prunes a search over a grid: stop as soon as the letters so far are not a prefix of any word (LC 212)."
- Status: open

### F11 (Info) LC 421 is listed in trie and in bit-manipulation; justified
- `curriculum.ts` has `maximum-xor-of-two-numbers-in-an-array` in this topic and in the bit topic ("Binary trie (see §13)"). The technique is a trie over bits (alphabet {0,1}, depth 31, MSB first): insert every number, then for each number walk preferring the opposite bit. I ran it against the O(n squared) maximum of `x ^ y` on 5,000 random arrays: 0 mismatches. Both placements are right, the cross-reference is correct (trie is topic 13). The trie lesson never says a trie can be over bits, so the row has no concept to lean on; a half-sentence in `when` ("keys can be bits, not just letters (LC 421)") would close that.

### F12 (Info) Phone-menu analogy
- Mapping: menu start = root; button press = letter / edge; menu landed on = node (prefix so far); person on the line = word-end flag; shared first stretch = shared prefix. Everything maps. Not mapped: a phone menu is a fixed designed tree with about ten choices, a trie is built by insertion and grows; a missing button (no edge) has no counterpart in the text. Neither misleads.

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| "`search` is True only if the walk arrives and `n.end` is True. `startsWith` is True if the walk arrives at all." | `chk.py`: build panel verbatim in a fresh namespace, 20,000 random op sequences over `abc` (65,259 queries) vs `w in set` / `any(startswith)` | 0 mismatches (empty trie + `startsWith("")` excluded, see F6) |
| Node counts: "the trie needs only 5 nodes besides the root"; rows 4, 5, 6 | `chk.py` node count = number of distinct prefixes incl. the empty one, 20,000 random sets; vitest model dump car, card, cat last stats `["3","6","10"]`; rows after car/card/cat are 4, 5, 6 | OK |
| By-hand rows: `search("ca")` False, `startsWith("ca")` True | model results `[True, False, True]` for preset 0 and panel run | OK |
| "3 letters + 1 + 1 = 10 letters in total" | 3+4+3 = 10; model `LETTERS IF SEPARATE` 10 | OK |
| Four build presets: car/card/cat; Missing letter; Duplicate word; Empty word | `chk.py` panel results `[T,F,T]`, `[F,F,F]`, `[T,F]`, `[T,F,T]` equal model results; model `verify.ok` True for all | OK |
| Duplicate insert changes nothing | model: WORDS STORED stays 1, NODES 3 after second `insert("to")` | OK |
| Wildcard presets `.ad` True, `b.t` True, `pad` False, `ba` False, `....` False | panel (with build's `root`) and model; brute force letter-by-letter on 100,000 random (dictionary, pattern) pairs | 0 mismatches |
| "A node you reach is not necessarily a word: only the end flag says so." | search("ca") False vs startsWith("ca") True on the same node | OK |
| "Cutting a shared node erases words that merely share its prefix." | Wikipedia Trie, Deletion: remove nodes only "that have no children" | OK (see F2 for what is missing) |
| Cost: one step per letter, independent of word count; O(L) | Wikipedia Trie: "The search operation takes O(m) time, where m is the size of the string parameter key." Princeton algs4 page: one node per distinct prefix, "There is a unique node in the TST for each distinct string prefix in the set." | OK for dict or array children |
| "Nodes ... shaded", "current node highlighted", "double ring marks a stored word", "dimmed nodes are dead ends", "cell marked `next`" | `Tree.css`: `.tree-node--path` blue-soft with thick blue border; `--current` orange fill; `--terminal` box-shadow ring (bg gap plus ink ring around the node border); `--pruned` grey dashed with `--dim` fill; `Visual.tsx` pointer name `next` on the hot cell; `--answer` blue for the match | OK, no colour is named in the text that the CSS contradicts |
| Step-to-line mapping, both panels | `dump.json`: build lines 4-9 (insert), 11-16 (walk), 18-19 (search), 21 (startsWith); wild lines 2-10; every message lands on the intended source line; min/max lines inside the panels (build 4..21 of 22, wild 2..10 of 11) | OK, no out-of-range line |
| LC labels: "LC 208", "LC 211" | snapshot: 208 Implement Trie (Prefix Tree), 211 Design Add and Search Words Data Structure; build tab implements insert/search/startsWith, wild tab implements search with `.` | OK (shape differences in F7) |
| Complexity chip "O(L) per op" | Wikipedia Trie, search O(m); same for insert (one walk) | OK; space half of the chip is F3 |

## Features checked
- Variants: "Insert and search, LC 208" (4 presets) and "Wildcard search, LC 211" (5 presets). Both exist.
- `inputLabel` shows "WORDS" and "PATTERN"; there is no text field on either tab (only preset buttons, no `custom`). The labels suggest typing; presets only (Info). The wildcard dictionary is fixed to bad, bat, dad, mad.
- Predict prompts on the edge-check steps exist (options follow/create/stop and follow/stop). Stats exist: WORDS STORED, NODES, LETTERS IF SEPARATE (build); DFS CALLS, DEPTH, DEAD ENDS (wild). Legend: On the path, Current node, Match, plus Dead end on the wild tab. `verify` panel exists and passes on every preset.
- The explainer asks the learner to compare no counters. The word `next` in the notice exists in the letter strip. "Dead ends" in the notice exists in the wild legend as "Dead end".
- Not present: delete, any text input, `addWord` as a separate op on the wild tab, a bit-level (LC 421) trie, a grid (LC 212).

## Data hygiene (fields the learner does not see)
- `template` shows only the constructor and `insert`; `search` and `startsWith` are missing, so it cannot answer the two questions the lesson is about. It also calls `Trie()` in `setdefault` on every letter, allocating a throwaway node even when the edge exists (correct, but not what the panel does). Minor.
- `when` names "word search over many words" (LC 212) with no support in the displayed lesson (F10). `visualization` ("growing tree as words are typed; highlight the path") matches the build tab.

## C3 by-hand table recomputation
Ran `chk.py` (build panel verbatim in a fresh namespace, then the four presets) and the model dump. Lesson table vs recomputed:

| Operation | Lesson NEW NODES / NODES / ANSWER | Recomputed (model and panel) |
|---|---|---|
| `insert("car")` | 3 / 4 / flag on r | 3 / 4 (stats after step 10: NODES 4, WORDS 1, LETTERS 3) |
| `insert("card")` | 1 / 5 / flag on d | 1 / 5 |
| `insert("cat")` | 1 / 6 / flag on t | 1 / 6, LETTERS 10 |
| `search("ca")` | 0 / 6 / False | False (flag off) |
| `startsWith("ca")` | 0 / 6 / True | True |

No row differs. The example shares preset 0 (which also runs `search("car")` = True, not in the table; Info). The last row is the answer for the input. The table needs a trie: it shows shared-prefix node counts and the flag vs reach distinction. Words in `watch.notice` (`next`, shaded path, highlighted current node, double ring, dimmed dead ends, highlighted match) all exist in the model and CSS.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 208 | Implement Trie (Prefix Tree) | good | Direct. Tags Hash Table, String, Design, Trie. Easy-to-hard: first row, correct. |
| 211 | Design Add and Search Words Data Structure | good | Standard solution is trie plus DFS on `.` (ran: matches brute force). At most 2 dots (F5). |
| 212 | Word Search II | good | Intended: trie plus grid backtracking, prune by prefix. Technique not taught (F10). Hard in the middle of the list (F8). |
| 1268 | Search Suggestions System | good | Trie or sorted list plus binary search both standard (tags include Binary Search and Trie). "top 3" ambiguous (F10). |
| 14 | Longest Common Prefix | weak | Tagged Trie, but not the intended solution (F9). Easy listed fifth (F8). |
| 421 | Maximum XOR of Two Numbers in an Array | good | Binary trie, also in bit-manipulation (F11): justified. |

No premium rows. No duplicates inside the topic. 421 is the only problem shared with another topic (bit-manipulation).

## C5 consistency notes
- Step-to-code mapping (build panel): how[0] "start `n` at the root ... check whether the current node has an edge" = lines 4-6; how[1] create or reuse = lines 6-7; how[2] move down and set `n.end` = lines 8-9; how[3] `walk` = lines 10-16 (11-16); how[4] `search` / `startsWith` = lines 17-21. All in order; each step of the example rows is reproduced by the panel. Wildcard panel has no how-steps (F7).
- Idea, how, when, limits, why, pitfalls use the same terms (prefix, node, edge, word-end flag, walk). `limits` ("try every child") vs the `any()` short-circuit shown on the tab: F5. `extra` ("O(L)") vs chip "O(total chars) space": F3.
- A newcomer can predict the first two example rows after reading idea, analogy and how: insert `car` makes three nodes, `card` adds one.
- Contradiction found: F1 (step message vs visualization).

## Unverified claims
- None among the lesson's own claims. Not independently re-fetched: Princeton algs4 `52trie` loaded (HTTP 200) but states complexities only for R-way tries and TSTs in the book, not on the page, so Wikipedia is the cost source; Wikipedia infobox space bound read as O(n) average and O(wn) worst case, interpreted as a bound on the number of stored characters (not independently confirmed to the symbol definitions).

## Resolution
- F1: fixed. The first insert of "" now says no node is added because the root already exists and the flag goes on the root.
- F2: fixed (rule). Pitfall 4 now clears the word's own flag first, then prunes upward, with the car/card example. Delete tab is todo.
- F3: fixed. Chip and `extra` define O(total letters) as the sum of word lengths; array children noted in `limits`; stats renamed NODES (WITH ROOT) and LETTERS IF SEPARATE (NO ROOT).
- F4: fixed. `extra` compares with a hash set and states the O(1) child lookup assumption.
- F5: fixed. Pitfall 2 defines DFS and notes the 2-dot limit; `limits` says "may have to try every child".
- F6: fixed. Pitfall 3 states the empty-word and startsWith("") convention and that LC 208 has no empty word.
- F7: fixed (self-contained panel via preamble; `extra` says the code is module functions, not LC 208's class). Wildcard how-steps are todo.
- F8: fixed. Rows ordered 208, 14, 211, 1268, 421.
- F9: fixed. LC 14 note says the trie route is optional.
- F10: fixed. 212 removed (todo), 1268 note says 3 lexicographically smallest.
- F11: fixed. `when` mentions bit keys (LC 421). Also completed `template` with search and startsWith.
- F12: not an issue (info).
