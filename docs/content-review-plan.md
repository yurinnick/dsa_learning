# Lesson content review and validation plan

Goal: prove, for every lesson, that what we teach is correct, is about what the title says, uses an example from that topic, points to the right LeetCode problems, and that the "idea" and "how it works" make sense for the title.

## What exists today (and what it does not cover)

| Area | Where it lives | Checked today |
|---|---|---|
| Explainer text (idea, analogy, how, when, limits, extra, by-hand example, watch) | `src/lessons/<slug>/explain.ts` (shape in `src/lessons/types.ts`, `LessonExplainer`) | Structure and length only (`src/lessons/explainer.test.ts`): sizes, balanced markup, no TODO. **Nothing checks correctness.** |
| Why it works and pitfalls | `src/lessons/<slug>/copy.tsx` | Nothing |
| Interactive trace, presets, variant labels, legend | `model.ts`, `index.ts`, `Visual.tsx` | The trace result is verified against a brute force (`models.test.ts`, per-lesson tests). The *wording* is not. |
| Code panel | `model.code` | Compared with the curriculum template only to decide whether to show the template card (`templateDiffers`) |
| Topic facts: title, when, core, complexity, visualization | `src/data/curriculum.ts` (generated from `docs/dsa-leetcode-reference.md`) | Nothing |
| LeetCode rows (286 rows, 12 premium, 19 problems used in 2+ topics) | `src/data/curriculum.ts` problems, and `src/data/patterns.ts` (20 cards) | Slug format and duplicate numbers (`curriculum.test.ts`, `patterns.test.ts`). The doc says numbers, difficulties and slugs are from memory, and 29 slugs were found broken in the audit. |

Inventory: 33 lessons, each with 1 explainer (about 10 text blocks plus a by-hand table), a why/pitfalls block, 2 or more trace variants and a code panel; about 10 LeetCode rows each.

## The five checks, made precise

Each check has a rubric, the evidence a reviewer must cite, and a pass bar. A finding is always one of: **Blocker** (factually wrong, wrong LeetCode problem, example contradicts the algorithm), **Major** (title/content mismatch, example from another topic, misleading claim), **Minor** (wording, ordering, clarity).

### C1. The explanation is correct
Scope: `idea`, `analogy`, `how`, `when`, `limits`, `extra`, `why`, `pitfalls`, `watch`, the code panel, complexity chips.
Method: split every text block into atomic claims and classify each as one of: invariant or mechanism, precondition, cost (time/space), terminology, example arithmetic, analogy mapping. Verify each claim against an authoritative source (the algorithm itself run on a small input, a standard reference such as CLRS or the documented language semantics) and record the evidence.
Pass bar: zero false claims; every cost claim stated with the right variable (for example O(E log V), not O(n log n)); every precondition the algorithm needs is named in `limits`.
Specific traps to look for:
- complexity stated for the wrong variant (Dijkstra with a heap vs array, Prim vs Kruskal, quickselect average vs worst case)
- "always works" claims that hide a precondition (sorted input, non-negative weights, DAG, positive numbers for sliding window)
- off-by-one wording (`lo <= hi` vs `<`, closed vs half-open ranges) and index conventions that disagree with the code panel
- the analogy implying something the algorithm does not do

### C2. The explanation matches the lesson title
Method: take the title (and its subtitle in parentheses) and the category's `when` and `core` from `curriculum.ts` as the **scope contract**. Build a coverage table: each concept named in the title is either taught in the explainer or explicitly scoped out in `limits`/`extra`.
Pass bar: every named concept is covered or explicitly deferred; no content teaches a different topic (for example a Sorting lesson that is really about binary search).
Highest risk, because the title names several concepts: 25 of 33 titles contain `/`, `,`, `&` or parentheses. The truly multi-part ones deserve line-by-line coverage tables:
`fast-slow-pointers` (cycle detection, cyclic sort), `sorting` (divide and conquer, quickselect, counting), `shortest-paths` (Dijkstra, Bellman-Ford, Floyd–Warshall, 0-1 BFS), `advanced-graphs` (SCC, bridges, Euler paths), `dp-intervals-bitmask` (intervals, bitmask, tree, digit), `dp-state-machine`, `math-matrix`, `strings` (KMP, Rabin-Karp, Z, Manacher), `design`, `game-theory`, `trees` (DFS, BFS, traversals), `graph-traversal` (BFS, DFS, grids), `binary-search` (including search on the answer), `stack-monotonic`, `segment-fenwick`.

### C3. The example matches the topic
Scope: the by-hand table (`example`), the interactive presets and variants, the problem line shown above the picture, and the hero card.
Method for each: (a) the example is solvable by this technique and *needs* it (a brute-force reader would see why the technique helps); (b) recompute the by-hand table independently, row by row, with the lesson's own algorithm; (c) the last row is the answer and matches the model's answer for the same input; (d) variant labels such as "Sorted array, LC 704" refer to a problem that is really in this topic; (e) values in the `watch` notice ("the orange cell", "the bracket") exist in the model legend.
Pass bar: every row of every by-hand table recomputed and matching; no example that is a different technique's textbook case.

### C4. LeetCode references are right for the topic
Two layers.
1. **Identity (automatable).** For each row verify the triple (number, title, slug), the difficulty and the premium flag against LeetCode's data. Also verify every LeetCode number mentioned in lesson text (`LC 704`, `LeetCode 875`, found in about 61 files) and every problem on the Patterns page.
2. **Fit (judgement).** For each row decide: (a) the intended solution is this topic's technique, not merely tagged with it; (b) the "How the concept applies" sentence is true and specific; (c) the list climbs easy to hard and teaches the topic's variants; (d) no duplicate within a topic; (e) each of the 19 problems used in 2+ topics is justified in both places or removed from one; (f) the 12 premium rows are marked and none is the only example of a variant.
Pass bar: 100% identity match; every row rated Fit, or flagged and replaced.

### C5. The idea and how it works make sense for the title
Method: a consistency matrix per lesson.
- Idea is a claim, defines every new term it uses, and states the problem plus the insight (as the authoring guide requires), and the insight is the one the title promises.
- How-it-works steps, in order, reproduce the algorithm: execute them by hand on the by-hand example and confirm the same rows.
- Steps map to code-panel lines in the same order (flag mismatches between the prose steps and `model.code`).
- Analogy mapping table: every element of the analogy maps to exactly one concept element; list anything that does not.
- `when` and `limits` do not contradict `idea`, `how`, `why` or `pitfalls`; terms are used the same way everywhere.
- A newcomer reading only idea then analogy then how can predict the first two rows of the example (reading test, done by a reviewer who has not read the lesson before).

## Validation pipeline

**Tier 0: automated, deterministic (build first, run in CI)**
1. `scripts/check-leetcode.mjs`: throttled lookups of each unique slug (about 255 unique non-premium slugs) through LeetCode's public GraphQL `question(titleSlug)` query. Write the result to a committed snapshot (`docs/content-review/lc-snapshot.json`: number, title, slug, difficulty, premium flag). A vitest then compares `curriculum.ts` and `patterns.ts` against the snapshot offline, so CI never calls LeetCode. Re-run the script manually or nightly. If LeetCode blocks the script, fall back to a manual pass over the failures.
2. Cross-references: every `LC <n>` / `LeetCode <n>` in lesson text and variant labels must exist in that topic's rows (or be an explicitly allowed neighbor).
3. Code vs trace: run the Python in each `model.code` against the presets and compare with the TypeScript model's answer. This proves the code shown on screen does what the picture says. Requires a small Python harness per lesson; start with the 10 simplest lessons.
4. Example recomputation where the by-hand table is derived from presets: generate the table from the model and diff it with the hand-written one (or add the input to the explainer data so a test can).
5. Terminology lint: every quoted legend word in `watch.notice` exists in `model.legend`; every `inline code` term in the explainer appears in the code panel or the glossary of that lesson (flag only, no failure).
6. Scope lint: each title keyword (split on `, / & ( )`) appears in the lesson's explainer or `limits` (flag only, for C2).

**Tier 1: structured reviewer pass (one lesson at a time)**
Use a fixed rubric prompt that outputs JSON per check: `{check, status: pass|warn|fail, severity, evidence: "<quote from the lesson>", source: "<what it was verified against>", fix}`. Rules: no verdict without a quoted evidence line and a named source; claims are verified by running code or by a cited reference, not by agreement with the lesson. Use a different reviewer pass (fresh context, fresh instructions) from the one that proposes fixes.

**Tier 2: independent second look on every fail and every Blocker/Major**
A second reviewer re-derives the claim without seeing the first verdict. Disagreements go to a human.

**Tier 3: human sign-off**
Review all disagreements, all Blockers, the 12 premium rows, a random 20% of passing lessons, and the high-risk lessons (all DP, graph-algorithm, string and segment-tree lessons) in full.

**Pilot first:** run Tiers 1 to 3 on three lessons of different shape, for example `binary-search` (single concept), `dp-2d` (table), `union-find` (data structure with two optimizations). Measure false positives and misses against a human review, then adjust the rubric before the batch run.

## Review ledger

One file per lesson, `docs/content-review/<slug>.md`, plus a summary table in `docs/content-review/README.md`:
- header: slug, title, scope contract (concepts named in the title), reviewer, date, commit reviewed
- table of the five checks with status and links to findings
- findings list with severity, evidence quote, source, proposed fix, status (open, fixed in `<commit>`, wontfix with reason)
- C4 sub-table: one line per LeetCode row with identity match and fit rating

## Execution order

1. **Day 1: Tier 0 tooling** (items 1 and 2 first, they find the most for the least effort), the ledger template and the rubric prompt.
2. **Day 2: pilot** on three lessons, calibrate.
3. **Days 3 to 5: batch review by Part** (six parts, same structure as the curriculum): Part I Foundations (8), II Linked Lists, Trees & Heaps (5), III Search & Graphs (7), IV Dynamic Programming (5), V Greedy, Intervals, Bits, Math (4), VI Advanced Structures & Strings (4). Parts can run in parallel. Each reviewer works from the current `main` (create any worktree from the current HEAD and rebase before committing).
4. **Day 6: fixes.** One commit per lesson (or per LeetCode topic fix), message names the finding IDs. Re-run Tier 0 after each batch.
5. **Day 7: human sign-off** on the Tier 3 set, final full Tier 0 run, update the ledger summary.

Rough effort: Tier 0 about a day; reviewer passes 33 lessons plus about 286 rows; human time about 15 to 20 minutes per lesson (about 10 hours total) plus 30 minutes for the premium and flagged LeetCode rows.

## Guardrails to add so it stays correct

- the LeetCode snapshot test (item 1) and cross-reference test (item 2)
- code-vs-trace and example-recomputation tests as they are built
- extend `explainer.test.ts` with the title-coverage lint as a warning list that must stay empty or be annotated
- a content checklist in `docs/lesson-authoring.md`: scope contract, by-hand example recomputed, LC rows verified against the snapshot, analogy mapping table
- PR rule: any change to a lesson's text or problem list re-runs its ledger row

## Risks and how the plan handles them

| Risk | Mitigation |
|---|---|
| The reviewer shares the author's blind spots and approves wrong claims | Every claim needs a named external source or a run of real code; second independent pass on fails; human pilot to measure the miss rate |
| LeetCode blocks scripted lookups or changes slugs | Throttle, snapshot once, test against the snapshot; manual pass for failures; premium rows checked by hand |
| Premium problems cannot be verified publicly | Mark them, verify number and title from a second source, never make a premium row the only example of a variant |
| "Matches the title" is subjective for multi-concept titles | The scope contract and coverage table turn it into a yes/no per named concept |
| Findings cause churn across 33 lessons | Severity gates: fix Blocker and Major now, batch Minor; one commit per lesson so each is reviewable |

## Exit criteria

- All 33 ledgers have the five checks marked pass, with no open Blocker or Major.
- 100% of the 286 LeetCode rows and every LC reference in lesson text and the Patterns page match the snapshot; every row has a Fit rating.
- Every by-hand example row recomputed and matching.
- The new tests run in CI and pass.

## Decisions needed

1. Allowed sources for "correct": standard references plus executing the code, or also include a named textbook? (Affects C1 evidence.)
2. How strict on multi-concept titles: cover every named concept in depth, or allow "introduced, see Patterns" for the minor ones? (Affects C2 scope and how much content gets added.)
3. May the LeetCode lookup script run from your machine (rate-limited), or should LeetCode identity be checked manually?
4. Do you want fixes applied automatically after review, or findings reported first and fixes approved per Part?
