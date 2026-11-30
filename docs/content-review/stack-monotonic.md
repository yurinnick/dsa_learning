# stack-monotonic: Stack & Monotonic Stack / Deque

Reviewed: 2026-11-29 · Commit: d760258 · Sources used (cited): Bullinaria DSA notes 3.3 Stacks p16 (`scratchpad/refs/dsa.txt`); cp-algorithms https://cp-algorithms.com/data_structures/stack_queue_modification.html ; Wikipedia All nearest smaller values https://en.wikipedia.org/wiki/All_nearest_smaller_values ; Wikipedia Stack https://en.wikipedia.org/wiki/Stack_(abstract_data_type) ; Wikipedia Double-ended queue https://en.wikipedia.org/wiki/Double-ended_queue ; Python docs https://docs.python.org/3/library/collections.html ; `docs/content-review/lc-snapshot.json` (identity, premium, tags) ; code I ran (`/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/sm/chk.py`, and a throwaway vitest run of the real model, dump in `.../sm/dump.txt`, test file deleted). Fetched, not cited: none. Not read: Bullinaria 3.4 Queues p17-18 for a claim (the lesson makes no queue claim; the absence is finding F4); LeetCode statements and editorials; USACO Guide (not needed).

## Scope contract
Concepts the title names: Stack (plain LIFO), Monotonic Stack, Deque (monotonic deque). Subtitle: none. Curriculum `when` (undisplayed): matching and nesting, next greater or smaller element, histogram areas, expression evaluation, window max. `core`: monotonic stack, pop resolves "next greater". Chip: "O(n) amortized."

Per-technique coverage table:
| Aspect | Plain stack (Valid Parentheses tab) | Monotonic stack (Daily Temperatures tab) | Monotonic deque (Sliding Window Max tab) |
|---|---|---|---|
| Definition | idea.intro: "a pile where you only add to the top and only remove from the top"; the term LIFO never appears; no contrast with a queue (FIFO) | idea.intro, how[0..3]; "monotonic" is never defined in text (code comment "values never rise toward the top", status invariant) | extra.body only: "a deque, a stack you can also remove from the front"; never called a double-ended queue |
| Build / process | tab and code only; no how-steps; `when`: "matching brackets where the newest opener must close first" | how[0..3], code, example | tab, code, step messages, pitfall 3; no how-steps, no example, no analogy |
| Query / recover | `return not st` (pitfall 4) | pop sets `res[j] = i - j` (how[2]) | front is the max, emitted once `i >= k - 1` (step messages only; `when`: "largest value in every sliding window") |
| Update rule / strictness | closer must equal `pairs[ch]` of the top | `<` strict, ties stay (limits, pitfall 2, Ties preset) | `<=`, newer equal outlasts older (pitfall 2); expire front when `dq[0] <= i - k` (pitfall 3) |
| Leftovers at the end | non-empty stack means invalid (pitfall 4, step message) | keep 0 (how[4], limits) | n/a (front is read, not drained) |
| Cost | not stated (no O(1) push/pop anywhere) | extra.body: each day pushed once and popped at most once, "at most 2,000 stack moves" for 1,000 days; why: "never exceed 2n" | covered only by the sentence "same pile" in extra; no separate statement |
| Analogy | none | bench of people waiting for a warmer day | none |
| Edge cases | empty stack on a closer, leftovers, `"(("` (pitfall 4, ')(' and '((())' presets) | falling input, ties, single day (presets) | k = 1, ties, falling (presets); custom k 1..8 |
Taught: all three have a tab, panel and presets; the explainer prose (idea, analogy, how, example, limits) is written for the temperatures tab only. Missing or only touched: LIFO term and queue (FIFO) contrast, O(1) push/pop, the word "monotonic" defined, what a deque is and why both ends are needed, next *smaller* and nearest-left versions (named in idea and `when`, never shown), expression evaluation and histogram areas (curriculum text and LC rows only).

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | warn | 0 | 0 | 1 |
| C2 Matches title | partial | 0 | 0 | 2 |
| C3 Example matches topic | fail | 0 | 1 | 0 |
| C4 LeetCode fit | warn | 0 | 0 | 3 |
| C5 Idea and how make sense | fail | 0 | 1 | 1 |

Tier 0 lint (`tier0-code-panels.md`) has no row for stack-monotonic. I confirmed by running all three panels verbatim in a fresh `python3 -I` namespace (`exec(src, {})`): no errors, no undefined names (the deque panel carries its own import).

## Findings

### F1 (primary C3, also C5; Major) The stats the watch note tells the learner to compare show the stack doing MORE work than rescanning on the default presets
- Where: `explain.ts` `watch.notice`; `model.ts` `tempsModel.stats` and `windowModel.stats`; `explain.ts` `extra.body`.
- Lesson says: watch: "Compare PUSHES + POPS with RESCANNING WOULD TAKE in the stats." extra: "instead of up to half a million comparisons from rescanning".
- Problem: on the first preset of the tab the learner is sent to (Mixed, `[73, 74, 75, 71, 69, 72, 76]`) the final stats read PUSHES + POPS 13 against RESCANNING WOULD TAKE 10 compares, so the "one pass" approach looks slower. Same on the Ties preset (8 vs 7). Sliding Window Max k = 1 preset: 9 vs 5. Falling preset is 5 vs 10 and window Mixed is 15 vs 18. The two counters are also different units and the rescan counter stops at the first warmer day (not the worst case), so the displayed comparison does not show the claimed 2n versus n squared contrast at n = 7. A learner can conclude the technique costs more.
- Evidence: real model, `dump.txt` lines 113, 160, 210, 260, 368 (`"PUSHES + POPS","value":"13"}, {"label":"RESCANNING WOULD TAKE","value":"10 compares"`). `chk.py`: pushes + pops <= 2n always (3000 random inputs); the rescan loop has no 2n bound. cp-algorithms: "constant time on average" per operation, "the complexity of the whole algorithm will be O(n)", an asymptotic claim, not a small-n claim.
- Proposed fix: change the watch sentence to "PUSHES + POPS never goes above 2 times the number of days; RESCANNING WOULD TAKE grows like n squared on long, falling or flat inputs. On short inputs the two can be close; try the Falling preset." Optionally rename the stat "NAIVE RESCAN (compares)" and add a long falling preset (for example 30 values) where the gap is visible.
- Status: open

### F2 (primary C5, also C2; Major) The explainer's idea, how, limits and example describe only the Daily Temperatures tab; the deque and the bracket tabs have no how-steps, example or analogy, and parts of idea and limits do not fit them
- Where: `explain.ts` `idea.intro`, `how.steps[0..4]`, `limits.body`, `example`, `analogy`; `extra.body` last sentence.
- Lesson says: idea: "When a new item arrives, it answers every waiting item it is bigger than, and those leave the pile." and "a pile where you only add to the top and only remove from the top". how[2]: "While the top day is colder than `x`, pop it". limits: "Here only a strictly warmer day counts".
- Problem: on the Sliding Window Max tab the algorithm has four phases (pop dominated back on `<=`, push, expire front on `dq[0] <= i - k`, emit when `i >= k - 1`) and removes from the front, which contradicts "only remove from the top"; the rule is `<=` where limits says strict. The only prose that explains it is pitfalls 2 and 3 and the step messages, and "deque" is defined in half a sentence at the end of `extra`. The Valid Parentheses tab has no how-steps either (push opener, closer must equal top, empty stack on closer fails, leftovers fail), only pitfall 4. The title names Deque, so a learner who reads the explainer top to bottom meets it last and without cost, definition or an example, although the tab and code do teach it (so this is not "not taught", hence Major not a missing-concept Blocker).
- Evidence: per-technique coverage table above; `explain.ts` has `how` with five temperatures-only steps; `dump.txt` shows the deque phases only as messages (lines 211-260). Wikipedia Double-ended queue: "a queue that 'allows insertions and deletions at both ends'"; Python docs: "Deques are a generalization of stacks and queues ... short for 'double-ended queue'".
- Proposed fix: add one short paragraph (or per-tab `how`) for the deque: "A deque is a double-ended queue: you may add and remove at both ends in O(1). Keep indices whose values decrease from front to back. For each new value: pop the back while it is `<=` the new value (it can never be the max again), push the new index, pop the front if its index is `<= i - k`, and once `i >= k - 1` the front is the window max." Add one sentence for brackets: "Push every opener; a closer must equal the top; an empty stack on a closer fails; a non-empty stack at the end fails." Reword the last idea sentence to "answers every waiting item it is bigger than (for next greater)" and limits to "In Daily Temperatures only a strictly warmer day counts; in the window max tab an equal value also pops."
- Status: open

### F3 (primary C1; Minor) "Store indices, not values" is stated as a universal rule, but the lesson's own bracket panel stores characters and LC 496 stores values
- Where: `copy.tsx` `pitfalls[0]`; `model.ts` `parensModel.code` (`st.append(ch)`); `curriculum.ts` LC 496 row ("value-to-next-greater map").
- Lesson says: "Store indices, not values. Wait times need `i - j`, and the deque needs the index to tell when the front has left the window; the value is always `a[i]` away."
- Problem: true for Daily Temperatures and the deque (distance, expiry). The Valid Parentheses panel pushes `ch`, and the visual lane shows `#index` for the same entries (panel and picture hold different things). LC 496 stores values because elements are distinct. A learner may think values are always wrong.
- Evidence: panel line `st.append(ch)         # an opener`; `Visual.tsx` `laneItems` uses `j` for parens (`#${j}`).
- Proposed fix: "Store indices when you need a distance or an expiry (wait times, the window deque); for brackets the character itself is enough." Optionally make the parens lane show the characters only.
- Status: open

### F4 (primary C2; Minor) The plain stack is taught only by example: the term LIFO, the contrast with a queue (FIFO) and the O(1) push/pop cost are never stated
- Where: `explain.ts` `idea.intro`, `extra.body`; curriculum chip "O(n) amortized."
- Lesson says: "a pile where you only add to the top and only remove from the top". Chip: "O(n) amortized." (term "amortized" never explained in text).
- Problem: the title starts with "Stack", the lesson never says Last-In-First-Out, never says push and pop are O(1) (the 2n argument is made but it rests on that), and gives no queue contrast although a deque is introduced as "a stack you can also remove from the front". Amortized is shown (each index pushed once, popped at most once) but not named.
- Evidence: Bullinaria 3.3 Stacks p16: "the ideal data structure to model a First-In-Last-Out (FILO), or Last-In-First-Out (LIFO), strategy"; Wikipedia Stack: "last in, first out, referred to by the acronym LIFO". `grep LIFO explain.ts copy.tsx` has no hit. cp-algorithms: "constant time on average" for the deque operations.
- Proposed fix: idea.intro: "...a **stack** (last in, first out: you add and remove only at the top, each in constant time)." extra.body: after the 2,000 moves sentence add "That is what amortized O(n) means: single pops can be long, but the total is at most 2n."
- Status: open

### F5 (primary C2; Minor) "next smaller" and "nearest one to the left" are promised, never shown; the monotonic condition is never named
- Where: `explain.ts` `idea.intro` ("bigger (or smaller)"), `when.body` ("next greater or next smaller ... or the nearest one to the left").
- Problem: only next greater (strict) is demonstrated. Next smaller is the mirror (flip the comparison, stack increases), previous smaller falls out of the top after popping (that is the Wikipedia ANSV algorithm), but a newcomer has no line to see it. The word "monotonic" appears only in the title and chip.
- Evidence: Wikipedia ANSV pseudocode: "while S is nonempty and the top element of S is greater than or equal to x do pop S; if S is empty then x has no preceding smaller value else the nearest ... is the top". Note it uses `>=` for strictly-smaller, the mirror of this lesson's choice, which confirms the strictness decision is per problem (limits already says so).
- Proposed fix: add to limits: "For next smaller, flip the comparison. The stack then rises from bottom to top. After popping, the item left on top is the nearest earlier item that does not pop, which gives the nearest-left answer." Define "monotonic" once: "monotonic means the stack values only go one way (here never rise toward the top)."
- Status: open

### F6 (primary C5; Minor) `why` merges two different arguments
- Where: `copy.tsx` `why`.
- Lesson says: "A popped entry is never needed again as an answer. Whatever it could still have waited for, the element that popped it is later and at least as good".
- Problem: in Daily Temperatures a popped day has just been answered, it is not waiting for anything; the "later and at least as good" argument is the deque argument (a dominated candidate). A learner reading it on the temperatures tab cannot map "could still have waited for" to anything.
- Evidence: `dump.txt` temps messages: "Pop day 2. It is resolved now and never needs to be looked at again."; deque message: "It is older and no larger, so it leaves the window first and can never be the max again."
- Proposed fix: "In the stack, a popped entry has found its answer, so nothing more is needed from it. In the deque, a popped entry is older and no larger than the new one, so it can never be a window max again. Either way every index is pushed once and popped at most once, so the total work is at most 2n."
- Status: open

### F7 (primary C4; Minor) Row order is not easy to hard, and 496 (Easy) comes after 739 (Medium)
- Where: `curriculum.ts` rows: 20 E, 155 M, 150 M, 739 M, 496 E, 503 M, 84 H, 85 H, 239 H, 227 M, 394 M.
- Problem: an Easy after Mediums, then three Hards in the middle of the list followed by Mediums. 496 is the natural bridge between 739 and 503; 227 and 394 are plain-stack problems.
- Proposed fix: 20, 155, 150, 496, 739, 503, 227, 394, 84, 239, 85 (85 last, because it reuses 84).
- Status: open

### F8 (primary C4; Minor) 84 and 85 are listed but the lesson never teaches the increasing stack or the sentinel; LC 84 note is off by one
- Where: `curriculum.ts` LC 84 row "on pop, width is the distance between the new top and the current index"; lesson has no histogram content (`when` in curriculum mentions it, undisplayed).
- Problem: the pop-time width is `i - new_top - 1` (or `i` when the stack is empty), not the plain distance; a learner coding "distance" gets widths one too large. The lesson only builds a non-increasing stack for next greater; the increasing stack and "compute on pop" are shown nowhere.
- Evidence: standard solution, stack of indices increasing in height, on pop `h = a[popped]; w = i if not st else i - st[-1] - 1`. Tags in snapshot: 84 Stack, Monotonic Stack; 85 Dynamic Programming, Stack, Matrix, Monotonic Stack.
- Proposed fix: row note "Increasing stack of indices; on pop the width is `i - new_top - 1` (or `i` if the stack is empty). A sentinel 0 at the end flushes the leftovers." Optionally add a one-line pointer in limits that the leftovers at the end need a sentinel when they still have answers (here they have none).
- Status: open

### F9 (Info) LC 239 is also listed in sliding-window
- `curriculum.ts` has `sliding-window-maximum` in both categories. Justified: here it is the monotonic deque, there the window pattern. Both rows should say which technique is the point; this row does ("Monotonic deque: front is the current max; drop out-of-window indices").

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|
| `{[()]}`, `([)]`, `((())`, `)(` give valid, invalid, invalid, invalid | `chk.py` plus real model `dump.txt` | OK; verify flag true for all |
| Valid Parentheses panel equals brute force deletion of `()`, `[]`, `{}` | `chk.py`: all 2,015,539 strings over `()[]{}` of length 0..8 | OK, no mismatch |
| "test `not st` before reading `st[-1]`, and return `not st` at the end: `"(("` never fails inside the loop" | `chk.py`: `is_valid('((')`=False, `is_valid(')(')`=False | OK |
| Daily Temperatures panel equals the nested-loop brute force | `chk.py`, 20,000 random arrays incl. negatives and ties | OK |
| "Here only a strictly warmer day counts, so an equal temperature stays on the stack" and "equal temperatures must stay on the stack (`<`)" | `chk.py`: with `<=` on `[5,5,5,6,4]` result `[1,1,1,0,0]`, correct `[3,2,1,0,0]` | OK (and the Ties preset shows exactly this) |
| Sliding Window Max panel equals `max(a[i:i+k])` brute force | `chk.py`, 20,000 random (array, k) | OK |
| "a newer equal value outlasts the older one, so the back may be dropped on `<=`" | `chk.py`: strict `<` also correct (0 mismatches in 5,000 tie-heavy cases), `<=` correct | OK ("may" is accurate; both work, `<=` keeps the deque smaller) |
| "each day is pushed once and popped at most once ... at most 2,000 stack moves ... half a million comparisons" | `chk.py`: pushes + pops <= 2n for 3,000 random inputs; 1000*999/2 = 499,500 | OK |
| cost "O(n) amortized" | cp-algorithms: "the complexity of the whole algorithm will be O(n)"; ANSV page: "linear time ... using a stack-based algorithm" | OK |
| "Only the front can expire, because indices in the deque increase" | deque is pushed in index order; dump shows front-only expiry | OK |
| "items still on the stack at the end ... keep their zero" | `chk.py` by-hand run; model message "left on the stack never meet a warmer day" | OK |
| Step-to-line mapping (all three panels) | `dump.txt`: no `LINE-OOR`; parens lines 2,3,5,6,7,9,10; temps 2-8; window 2-11 each land on the intended source line | OK |
| Panel comments "values never rise toward the top/back" | non-increasing for temps (`<`); for the deque the pop on `<=` makes it strictly decreasing, so "never rise" is true, just weaker than the status line "decrease front to back" | OK (Info) |
| Presets and variant labels: LC 20, 739, 239 | `lc-snapshot.json`: 20 Valid Parentheses, 739 Daily Temperatures, 239 Sliding Window Maximum | OK |
| Legend/notice words: "Stack lane", "res: days to wait", "PUSHES + POPS", "RESCANNING WOULD TAKE", "Deque", max at front | `Visual.tsx`, `model.ts` stats; lane `leftEnd='front (max)'` | OK; the notice makes no colour claim |

## Features checked
- Variants: Valid Parentheses (LC 20), Daily Temperatures (LC 739), Sliding Window Max (LC 239): all exist. Presets: 4, 4, 4; custom `k` (1 to 8) exists only on the window tab and applies to the first array (`[1,3,-1,-3,5,3,6,7]`); k above 8 is rejected with an on-screen message. Parens tab has `inputLabel: 'STRING'` but no text field (presets only); the label suggests an input, minor (Info).
- Predict prompts on read/check steps exist. "Deque" label and "front (max)" / "back" ends exist on the window tab. "bars" mode only on the temps tab.
- The notice claims "each pop fills one cell of the `res` row": true (the `set` step; on the window tab the output row fills on emit).
- Not present: any text input for brackets, any next-smaller or previous-greater variant, any histogram variant.

## Data hygiene (fields the learner does not see)
- `curriculum.ts` `template` is truncated mid-line: `while st and a[st[-1]] ` (no comparison, no body, no push). Minor.
- `visualization` claims "popped bars flash and draw an arrow to the element that resolved them". `Visual.tsx` draws no arrow; it marks `i` and `j` pointers and a "popped" ghost chip. Minor.
- `when` lists "histogram areas" and "expression evaluation"; neither is taught (rows only).

## C3 by-hand table recomputation
The by-hand input `[73, 71, 69, 72, 76]` is not a preset (the Mixed preset is `[73, 74, 75, 71, 69, 72, 76]`), so I recomputed it independently with the panel logic (`chk.py`, last block):
| Day | Pops (j, wait) | Stack after | res | Lesson row |
|---|---|---|---|---|
| 0: 73 | none | [0] | [0,0,0,0,0] | same |
| 1: 71 | none | [0,1] | [0,0,0,0,0] | same |
| 2: 69 | none | [0,1,2] | [0,0,0,0,0] | same |
| 3: 72 | (2,1), (1,2) | [0,3] | [0,2,1,0,0] | same |
| 4: 76 | (3,1), (0,4) | [4] | [4,2,1,1,0] | same, and the last row is the answer; panel returns `[4,2,1,1,0]` |
No row differs. Outro "Every other day was popped exactly once" is true. The example needs the stack (a rescan would work but is slower). It shows no tie and no left-over beyond day 4; both are covered by presets. Variant labels and preset names refer to the topic's problems.

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|
| 20 | Valid Parentheses | good | Easy, plain stack, tags String, Stack, Bracket Sequences; note true; taught on tab 1 |
| 155 | Min Stack | good | Design, plain stack with a parallel minima stack (not monotonic); note true |
| 150 | Evaluate Reverse Polish Notation | good | operands on a stack, operator pops two; note true; not taught in lesson text |
| 739 | Daily Temperatures | good | tags include Monotonic Stack; exactly the lesson's algorithm |
| 496 | Next Greater Element I | good | Easy, order Minor (F7); note true since values are distinct, which is why a value map is safe |
| 503 | Next Greater Element II | good | circular via index mod n (double pass) is the standard idea; note true |
| 84 | Largest Rectangle in Histogram | good | Hard, tags Stack, Monotonic Stack; note off by one (F8); increasing stack not taught |
| 85 | Maximal Rectangle | good | tags include DP, Stack, Monotonic Stack, Matrix; "reuse #84" true; depends on 84 |
| 239 | Sliding Window Maximum | good | tags Monotonic Queue, Sliding Window, Heap; the only deque row; also in sliding-window (F9) |
| 227 | Basic Calculator II | good | stack of terms is the standard approach (O(1) space variant exists); note true |
| 394 | Decode String | good | stack of (count, string) is standard; note true |
No premium rows (all `paid` false in the snapshot). No duplicates within the topic. The deque is covered by one row, queue-based rows (for example 232 Implement Queue using Stacks) are absent; the title does not need them. Histogram rows 84/85 are present but untaught (F8). LC numbers quoted in the lesson text and variant labels (20, 739, 239) are correct.

## C5 consistency notes
Analogy mapping (bench of people waiting for a warmer day): day = person; end of bench = top of stack; people on the bench = days still waiting; newcomer warmer than the person at the end = pop condition; "note how many days ago they sat down" = `i - j`; sits down = push; leaves = pop. Everything in the analogy maps. Unmapped concept elements: the deque's front and expiry, bracket matching, and the strict-versus-tie rule (a "not colder" person stays seated is implied only).
How-steps to code (temps panel): how[0] = line 2 (`res, st = [0] * n, []`), how[1] = lines 3-4, how[2] = lines 4-6, how[3] = line 7, how[4] = line 8 (leftovers need no code). In order, and reproduce the by-hand rows. The deque and bracket panels have no how-steps (F2).
Contradictions: idea "only remove from the top" vs the deque front removal (F2); limits "strictly warmer" vs window `<=` (F2); pitfall 1 "indices not values" vs parens panel (F3); watch compare vs stats (F1). Newcomer prediction of the first two example rows: yes, after how[1] and how[3] the first two rows (nothing pops, push) can be predicted.

## Unverified claims
- None unverified. LeetCode statements were not fetched; fit for the 11 rows rests on `topicTags` from the snapshot and the standard solutions I can state. The opposing claim "a stack of terms is the standard approach for 227" is common but I did not run a solution.

## Resolution
- F1: fixed. Stats now read "PUSHES + POPS (MAX 2n)" as `x of 2n`, and "RESCAN WORST CASE" (n(n-1)/2) on the temps tab, "RESCAN, EVERY WINDOW" (k per window) on the window tab; the watch notice states the real claim (at most 2n versus n squared growth, gap shows on long inputs only).
- F2: fixed (prose made true per tab), full per-tab how-steps, example and analogy are todo. Idea, limits, how title and analogy title are scoped to Daily Temperatures; limits states `<` versus `<=` per tab; extra describes the deque and the plain stack in one paragraph.
- F3: fixed. Pitfall 1 scoped: indices for distance or expiry, characters suffice for brackets. Lane text change is todo (optional).
- F4: fixed. LIFO, queue/FIFO contrast, constant-time push and pop, and "amortized" explained.
- F5: "monotonic" defined (fixed); next-smaller and nearest-left variants todo.
- F6: fixed. `why` separates the stack and deque arguments.
- F7: fixed. Rows ordered Easy, Medium, Hard.
- F8: todo. Rows 84 and 85 removed; the width note (`i - new_top - 1`) is recorded in the todo file.
- F9: not an issue (Info, justified duplicate).
- Hygiene: template completed and `visualization` rewritten (curriculum JSON).
