# Lesson content review: rubric, sources and ledger format

See `docs/content-review-plan.md` for the plan. This file is what a reviewer needs to do one lesson.

## What a reviewer produces

One file per lesson: `docs/content-review/<slug>.md`, using the template at the end. Reviewers **do not edit lesson source files**; they record findings and proposed fixes. Fixes are applied separately.

## Where a lesson's content lives

| Content | File |
|---|---|
| Title, topic facts (`when`, `core`, `complexity`, `visualization`), template, LeetCode rows with "How the concept applies" | `src/data/curriculum.ts` (find the category by `slug`) |
| Explainer: idea, analogy, how, when, limits, extra, by-hand example, watch | `src/lessons/<slug>/explain.ts` |
| Why it works, where people slip | `src/lessons/<slug>/copy.tsx` |
| Variants, presets, problem line, legend, stats | `src/lessons/<slug>/index.ts` and `model.ts` |
| Code panel (Python shown on screen) | `model.ts` (`code`) |
| What the learner sees | https://dsa.yurinnick.dev/topics/<slug> |

LeetCode identity (number, official title, slug, difficulty, premium flag) is already verified for every row against `docs/content-review/lc-snapshot.json` (see `scripts/check-leetcode.mjs`). Reviewers judge **fit**, not identity.

## The five checks

Every finding has a severity: **Blocker** (factually wrong; wrong LeetCode problem for the topic; the example contradicts the algorithm), **Major** (title/content mismatch; example from another topic; misleading claim; missing precondition), **Minor** (wording, ordering, clarity, small omission).

1. **C1 Correct.** Split each text block (idea, analogy, how, when, limits, extra, why, pitfalls, watch, complexity chips, code panel comments) into atomic claims. Verify each claim. Classify it: mechanism or invariant, precondition, cost (time/space with the right variable), terminology, example arithmetic, analogy mapping.
2. **C2 Matches the title.** Take the title and subtitle (the words in parentheses), plus `when` and `core` from curriculum.ts, as the scope contract. Make a coverage table: every concept the title names is either taught or explicitly scoped out in the lesson.
3. **C3 Example matches the topic.** For the by-hand table: recompute every row with the lesson's own algorithm (run code, do not eyeball). The last row must be the answer and agree with the model for the same input. Also check: the table needs this technique (not another one), the variant labels and preset names refer to problems of this topic, and the words in `watch.notice` exist in the model legend.
4. **C4 LeetCode fit.** For each row: is the intended or standard solution this topic's technique (not merely tagged with it)? Is "How the concept applies" true and specific? Does the list rise from easy to hard and cover the topic's variants? Any duplicates within the topic? Is a problem listed in 2+ topics justified here? Premium rows marked? Also check every `LC <n>` or `LeetCode <n>` that appears in the lesson's text or variant labels.
5. **C5 Idea and how it works make sense for the title.** Consistency matrix: idea is a claim and defines new terms; the numbered how-steps reproduce the algorithm (run them on the by-hand example and confirm the same rows); the steps map to code-panel lines in order; each analogy element maps to exactly one concept element (list anything that does not map); when, limits, idea, how, why and pitfalls do not contradict each other and use terms the same way; a newcomer could predict the first two example rows after reading idea, analogy and how.

## Evidence rules (what makes a verdict valid)

- No verdict without **a quoted line from the lesson** and **a named source**.
- A source is one of: code you ran (paste the command and output), a page you fetched (URL plus the quoted sentence or formula), or the Bullinaria PDF (chapter, section, page, quote). A claim being plausible, or agreeing with the lesson, is not a source.
- Prefer two independent sources for cost claims and for anything surprising.
- If you cannot find a source, mark the claim **Unverified** and say what you tried. Do not guess.
- Do not paste long passages from copyrighted books; quote one sentence at most and give the section.

## Sources

**Primary reference (local):** John Bullinaria, *Lecture Notes for Data Structures and Algorithms* (University of Birmingham, 2019). Text: `/tmp/claude-1000/-home-yurinnick-Documents-dsa-learn/7eef7c94-e787-43b6-a0ef-e72bdbc8b95d/scratchpad/refs/dsa.txt` (search it with grep; page numbers in the table below are printed page numbers). Original: https://johnbullinaria.github.io/DSA/dsa.pdf

| Lesson slug | PDF coverage |
|---|---|
| arrays-hashing | Ch 2 Arrays, invariants (p9-11); Ch 10 Hash tables (p85-97). Counting, anagram grouping and two-sum patterns are not in the PDF. |
| binary-search | Ch 4 Searching (p21-24); 2.3 Invariants (p10); Ch 5 complexity (p25-30). Searching on the answer is not in the PDF. |
| sorting | Ch 9 (p63-84): quicksort 9.12 (p75), mergesort 9.13 (p79), counting, bucket and radix sorts 9.15-9.16 (p81-84), stability 9.8 (p71). Quickselect is not in the PDF. |
| linked-lists | Ch 3.1 (p12-15), 3.5 doubly linked lists (p18). |
| stack-monotonic | 3.3 Stacks, 3.4 Queues (p16-18). Monotonic stack and deque are not in the PDF. |
| trees | Ch 6 (p31-39); 3.2 Recursion (p15). |
| binary-search-trees | Ch 7 (p40-50). |
| heap | Ch 8 (p51-62). |
| graph-traversal | 11.1-11.5 (p98-105). Grid BFS and DFS are not in the PDF. |
| shortest-paths | 11.6 Dijkstra (p105-110), 11.7 Floyd (p111-112). Bellman-Ford and 0-1 BFS are not in the PDF. |
| minimum-spanning-tree | 11.8 (p113-117): Prim and Kruskal. |
| design | LRU and similar combine linked lists (3.5) and hash tables (Ch 10). |
| all lessons | Ch 5 Efficiency and Complexity (p25-30) for every cost statement; Appendix A formulae. |
| everything else | Not covered by the PDF: use external sources. |

**External sources (fetch and cite; every URL you cite must have loaded successfully):**
- cp-algorithms.com (for example `https://cp-algorithms.com/string/prefix-function.html`, `.../string/z-function.html`, `.../string/manacher.html`, `.../data_structures/disjoint_set_union.html`, `.../data_structures/fenwick.html`, `.../data_structures/segment_tree.html`, `.../graph/dijkstra.html`, `.../graph/bellman_ford.html`, `.../graph/01_bfs.html`, `.../graph/topological-sort.html`, `.../graph/bridge-searching.html`, `.../graph/strongly-connected-components.html`, `.../graph/euler_path.html`, `.../game_theory/sprague-grundy-nim.html`; use the site search or its index for others)
- Princeton *Algorithms*, 4th ed. companion site: https://algs4.cs.princeton.edu/
- MIT OCW 6.006: https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/
- USACO Guide: https://usaco.guide/
- Wikipedia articles for definitions and complexity tables (cross-check with a second source)
- Python documentation for any library behaviour: https://docs.python.org/3/
- LeetCode problem statements and official editorials where available (the problem pages return 403 to scripts; LeetCode's GraphQL endpoint works for statements, see `scripts/check-leetcode.mjs`; discuss and editorial pages may not load)
- CLRS: cite section numbers only (not freely readable)

Fetching tips: use `curl -sSL -A "Mozilla/5.0" <url>` and strip tags (`python3 -c` with `html.parser`, or `sed 's/<[^>]*>//g'`). If a site blocks you, say so and try another source.

## Ledger template (`docs/content-review/<slug>.md`)

```markdown
# <slug>: <title>

Reviewed: <date> · Commit: <git rev-parse --short HEAD> · Sources used: <list with URLs / PDF pages>

## Scope contract
Concepts the title and subtitle name: <list>. Taught: <list>. Missing or only touched: <list>.

## Summary
| Check | Status | Blockers | Majors | Minors |
|---|---|---|---|---|
| C1 Correct | pass / warn / fail | n | n | n |
| C2 Matches title | ... |
| C3 Example matches topic | ... |
| C4 LeetCode fit | ... |
| C5 Idea and how make sense | ... |

Status rule: **fail** if any Blocker or Major; **warn** if only Minors or Unverified claims; **pass** otherwise.

## Findings
### F1 (C1, Major) <one-line claim>
- Where: `explain.ts` field `how.steps[2]`
- Lesson says: "<quote>"
- Problem: <what is wrong or unsupported>
- Evidence: <source: URL + quote, PDF p.N + quote, or command + output>
- Proposed fix: <exact replacement wording or change>
- Status: open

## C3 by-hand table recomputation
<the code or commands you ran and the recomputed table next to the lesson's table; list any row that differs>

## C4 LeetCode table
| LC | Title | Fit (good / weak / wrong) | Note |
|---|---|---|---|

## C5 consistency notes
<analogy mapping table; step-to-code-line mapping; contradictions found>

## Unverified claims
<claims you could not verify, with what you tried>
```
