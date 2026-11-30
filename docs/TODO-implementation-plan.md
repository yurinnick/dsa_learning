# Implementation plan for `docs/TODO-lesson-content.md`

The TODO list has about 150 items across 33 lessons. This plan groups them by the kind of work they need, orders them, and says how to run each batch. Item wording stays in the TODO file; this file only refers to it by lesson slug.

## What the items need (and why a plan is needed)

| Kind | What it takes | Items (approx.) |
|---|---|---|
| **T. Text only** | Numbered how-steps, an analogy mapping, a by-hand table, a note for an existing tab. Edits `explain.ts` (and maybe `copy.tsx`). | 35 |
| **V. New tab** | A new `Variant` in `index.ts`, a trace builder in `model.ts` (steps, code panel with `line` indexes, stats, legend, `verify`), possible `Visual.tsx` work, a `statement`, tests. | 55 |
| **R. LeetCode rows** | Add or restore rows in `src/data/curriculum.ts`, verify with `scripts/check-leetcode.mjs`, refresh `lc-snapshot.json`. Always rides with a T or V item. | 40 |
| **S. Shared code** | `LegendKind` swatches, explainer schema, shared components. | 5 |
| **M. Move or cross-link** | Content that belongs to another lesson (Boyer-Moore, expand-around-centre palindromes, rows 399/886/295/146). | 8 |
| **O. Optional or blocked** | "Optional", "revisit if found", "verify before adding". | 17 |

The constraint that shapes the order: **the explainer holds one `how`, one `analogy` and one `example` per lesson** (`LessonExplainer` in `src/lessons/types.ts`). About 20 items ask for per-tab how-steps, analogy or by-hand example. They cannot be done cleanly until the explainer can hold tab-scoped sections. That is Phase 0, and it blocks every T item.

## Phase 0: shared foundations (do first, one person or agent, about 1 day)

1. **Per-tab explainer sections.** Add an optional `tabs?: Record<variantKey, { how?, analogy?, example? }>` to `LessonExplainer`. `Explainer` renders them under the matching tab (or a tab switcher inside "How it works" and "By hand"). Keep the lesson-wide cards as the default so no lesson breaks. Update `explainer.test.ts` limits to cover tab sections, and `docs/lesson-authoring.md`. Decide the UI first: sections under the player that follow the selected tab are the least intrusive.
2. **Legend swatches** (TODO "Shared code"): thick/thin ring, thick-bordered base cell, dashed rectangular node. Add the `LegendKind` values, CSS in `styles.css`, and a swatch case in `TraceLesson.tsx` `LEGEND_CLASS`. Switch shortest-paths' nearest-swatch workaround to the new one.
3. **Authoring checklist as a test.** `statements.test.ts` already forces a problem statement per tab. Extend `registry.test.ts` or add `tabContent.test.ts` so that every tab key has a how-steps entry once Phase 1 lands (start as a warning list, flip to a failure at the end).
4. **Process scripts.** A `scripts/new-tab-checklist.md` is not needed; reuse `docs/lesson-authoring.md`. Make sure `npm run check:lc` exists as an alias for `scripts/check-leetcode.mjs`.

Exit: tsc, vitest, build green; no visible change on the site except the legend swatches.

## Phase 1: text-only items (T), 33 lessons in parallel

Needs Phase 0 item 1. Work per lesson, disjoint files, so agents can run in batches of 5 as before. Each agent writes the how-steps, analogy mapping and by-hand table for the tabs that have none, and adds the by-hand arithmetic as a checked test where a model can compute it (the "recomputed independently" requirement in two-pointers).

Targets by lesson (all in `explain.ts`):

- arrays-hashing: how-steps for Anagrams and Longest Consecutive.
- two-pointers: 3Sum and Most Water steps, analogy, by-hand.
- stack-monotonic: Valid Parentheses and Sliding Window Max.
- binary-search: search-on-the-answer (Koko table, bounds).
- sorting: quickselect, counting sort steps and tables.
- linked-lists: Merge and Remove-nth.
- trees: diameter how-step.
- heap: heapify, two-heap median.
- trie: wildcard steps.
- topological-sort: DFS steps.
- shortest-paths: Bellman-Ford and 0-1 BFS steps; show the `times`/grid to `adj` conversion for LC 743 and 1368.
- advanced-graphs: Euler steps.
- dp-state-machine: two-transaction tab; dp-intervals-bitmask: by-hand for bitmask and tree, per-tab steps 4 and 5; dp-2d: grid and edit-distance by-hand/analogy.
- greedy: exchange argument for Jump Game and Gas Station.
- intervals: Insert Interval walkthrough.
- bit-manipulation: shifts, `1 << i`, `out = []` step.
- segment-fenwick: Fenwick steps and "block" analogy; strings: Rabin-Karp steps and table, Period step; design: min-stack and random-set analogy and steps; game-theory: bottom-up how-steps and by-hand for tab 2.

Exit per lesson: `explainer.test.ts` passes, numbers in by-hand tables match a unit test, and the page reads correctly on phone width.

## Phase 2: new tabs, grouped by shared mechanism (V + R)

Order by value to learners and by reuse of existing code. Each new tab follows the same recipe (see "Recipe" below). Waves of 5 lessons, one agent per lesson, disjoint files.

**Wave A, reuses an existing visual (cheap, about 0.5 day each):**
- arrays-hashing frequency count (LC 242, 347); prefix-sums general difference array (1109); two-pointers same-direction (283, 75) and 3Sum Closest (16); sliding-window variable numeric window (209) and count windows; fast-slow-pointers cyclic sort (41, 442; then restore the title word).
- dp-state-machine: single, unlimited, fee, k transactions (121, 122, 714, 188). All reuse the existing table visual.
- dp-1d: counting variant (70, 91), rolling variable, memoisation blow-up; dp-knapsack-family: weight/value knapsack (474, 879), ordered sequences (377), Target Sum (494); dp-2d: counting routes (62, 63), reverse-direction grid (174).
- binary-search: first-true bounds (35, 34, 153), minimise-maximum (1011, 410).
- greedy: coin counterexample (322), ratio/deadline sort.

**Wave B, new visual needed (about 1 to 2 days each):**
- prefix-sums 2D summed-area table (304); graph-traversal grid BFS/DFS (then multi-source 994/417, border fill 130, components 200/695, optional 733). Build the grid visual once and reuse it for all five.
- shortest-paths Floyd-Warshall (1334; then retitle) plus the negative-edge Dijkstra preset and the copy-based Bellman-Ford panel (787).
- advanced-graphs SCC (Tarjan or Kosaraju; 802; then retitle) and articulation points.
- trees explicit-stack DFS (94), constraint-down demo (437 with prefix sum), height/size tab (104, 110, 543).
- binary-search-trees delete (450); heap priority-queue interface, mirror top-K (973), heapify swap contrast; trie delete, trie pruning on a grid (212), top-k autocomplete (1268), binary trie (421).
- backtracking permutations (46, 47; restore chip and O(n!) wording).
- dp-2d wildcard matching (44, 10) and two-row space optimisation; dp-intervals-bitmask digit DP (233, restore title).
- segment-fenwick lazy propagation (218, 699), coordinate compression and counting (315, 327, 493), two-Fenwick range update, Fenwick build phase.
- strings Z-function (28) and Manacher (5), then retitles; design reservoir sampling (398, 382), Fisher-Yates (384), weighted pick (528), LFU (460, 432).
- game-theory min-step minimax (375), Sprague-Grundy (292, 877), bitmask state (464, 1140), misere and cycles.
- math-matrix math tab (50, 172, 204, 43, 66, 67, 202) and geometry tab (149); retitle only when both exist.
- bit-manipulation idioms, `n & -n` (260), negatives and two's complement (371, 190).
- sorting bucket sort (164, 451), quicksort three-way (75), per-element inversions (315).
- stack-monotonic next-smaller and increasing-stack variants (84, 85, 496, 503).
- intervals min-heap rooms (253), sort-by-end greedy, heap sweep (218, 1851), calendar booking (729).
- union-find compression/rank toggle and Chain preset, DSU variants, skipped-edge example.
- linked-lists doubly linked (146 stays in design until decided), copy random pointer (138), reorder (143, 234), recursive reverse toggle.
- minimum-spanning-tree array Prim and hand-worked Prim.
- topological-sort undirected leaf peeling (310) and iterative DFS.

Each lesson's own TODO order is already by importance; the plan keeps that order inside the lesson.

## Phase 3: cross-lesson moves (M)

Do these with the lesson that receives the content, in the same commit:

- Boyer-Moore voting: new tab in arrays-hashing (LC 169 already there).
- Expand-around-centre palindromes (647, 5 baseline): new tab in two-pointers (decide: two-pointers vs a new palindromes lesson; recommend two-pointers).
- Rows 399 and 886: confirm they are listed in union-find or graph-traversal; add bipartite colouring to graph-traversal if 886 needs it.
- LC 295 is already taught in heap; delete the stale note in the design TODO item.
- LC 146 stays in design; linked-lists doubly-linked tab should cross-reference it instead of duplicating the row.

## Phase 4: Easy rows and gaps (O)

Eight topics have no Easy row. For each, search the LeetCode snapshot with GraphQL for an Easy problem whose tags match, and only add a row when the tab really teaches its technique. Likely candidates once new tabs exist: graph-traversal 733 (grid tab), sorting/bucket 451 side, dp-state-machine 121 (single-transaction tab), dp-1d 70, bit-manipulation 190/191, math-matrix 66/67. Topics where nothing fits (MST, bridges and Euler, interval/bitmask DP) stay as documented gaps; do not invent rows.

## Recipe for one new tab (V + R)

1. Read the lesson's `index.ts`, `model.ts`, `explain.ts`, and `docs/lesson-authoring.md`.
2. In `model.ts` write the builder: steps, `line` indexes into a self-contained code panel, stats, legend entries, `verify`.
3. In `index.ts` add the `Variant` with `statement`, labels, presets, custom input. Presets must include a "no answer" and an edge case.
4. Add tab-scoped how-steps, analogy and by-hand table (Phase 0 schema).
5. Add or restore the LeetCode rows in `curriculum.ts`, run `scripts/check-leetcode.mjs`, update `lc-snapshot.json`.
6. Restore any title word or chip text the TODO says comes back with the tab.
7. Tests: `model.test.ts` (answers against a brute force), `codePanels.test.ts`, `statements.test.ts`, `explainer.test.ts`; `npx tsc --noEmit`, `npx vitest run`.
8. Browser check at desktop and phone width: one PROBLEM block, no overflow, legend swatches present.
9. Tick the item in `docs/TODO-lesson-content.md`.

## How to run it

- **Batches of 5 agents, one per lesson, disjoint files**, as in the earlier review (worktrees branch from a stale base; work in the main tree). Shared files (`types.ts`, `styles.css`, `curriculum.ts`, `lc-snapshot.json`, the TODO file) are edited by one owner after the batch, to avoid conflicts. `curriculum.ts` row changes: have agents return the rows and apply them centrally, then run the LeetCode check once.
- **One commit per phase or per wave**, not per tab; push and deploy only when asked.
- **Rate limits:** agents were interrupted before. Keep a wave to 5 agents and resume by launching a fresh agent told to review the partial `git diff`.
- **Verification gate per wave:** tsc, full vitest, build, Playwright sweep over all 33 lessons (statements present, no overflow or console errors, axe with no serious issues).

## Rough size

| Phase | Work | Effort |
|---|---|---|
| 0 | Shared foundations | 1 day |
| 1 | Text for 33 lessons | 2 days (7 agents) |
| 2 Wave A | About 25 cheap tabs | 3 days |
| 2 Wave B | About 55 tabs with new visuals | 12 to 15 days |
| 3 | Moves | 1 day |
| 4 | Easy rows | 1 day |

Wave B is the bulk. If scope has to shrink, cut in this order: optional items, then Floyd-Warshall, SCC, Manacher, Z-function, lazy propagation, digit DP and Sprague-Grundy (the largest standalone builds), keeping the cheap tabs and all text work.

## Decisions needed before Phase 2

1. Per-tab explainer UI (Phase 0 item 1): tab-scoped sections under the player, or a switcher in the cards.
2. Palindromes: add to two-pointers, or a new lesson (changes the curriculum numbering and the count of 33).
3. Whether to restore the full original titles ("Cyclic Sort", "Grids", "SCC", "Floyd-Warshall", "Math, Matrix & Geometry", "& Digit", "Z", "randomized algorithms") as each tab lands. The TODO says yes; confirm.
4. Scope: all of Wave B, or only the high-value half (grid BFS, Floyd-Warshall, SCC, knapsack, k-transactions, permutations, quickselect, counting sort, Z-function).
