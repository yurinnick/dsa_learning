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

### What the learner actually sees (decides severity)

On every lesson (all 33 have an explainer) the page shows: the title and subtitle, the **complexity chips** (from curriculum `complexity`), the explainer, the trace player (variants, presets, problem line, legend, stats, step messages), the code panel, "Where people slip" and the lesson's `why` copy, the binary-search growth chart, and the LeetCode table (title, difficulty, "How the concept applies").
The curriculum fields `when`, `core`, `template` and `visualization` are **not displayed** on lessons with an explainer. They still define the scope contract and should be correct, but a defect that only lives there is recorded as **Data hygiene** (Minor), unless it contradicts something the learner sees.

### Claims to verify (every one of these is a claim)
Explainer fields (idea, analogy, how, when, limits, extra, example, watch), `copy.tsx` (why, pitfalls), curriculum `complexity` (displayed), curriculum `when`, `core`, `template`, `visualization` (hygiene), variant labels and preset names, the legend, step messages, code-panel comments, LeetCode row notes.

LeetCode identity (number, official title, slug, difficulty, premium flag) is already verified for every row against `docs/content-review/lc-snapshot.json` (see `scripts/check-leetcode.mjs`). Reviewers judge **fit**, not identity.

## The five checks

Every finding has one severity, one **primary check** (a contradiction between displayed text and the code panel or visualization is **C5**; a contradiction with an outside fact is **C1**) (where the fix belongs) and optionally "also affects". Counts in the summary table use the primary check only.

- **Blocker:** a false statement a learner will believe; the wrong LeetCode problem for the topic; the example contradicts the algorithm. Example: a by-hand row that the algorithm does not produce.
- **Major:** a true-but-overstated or misleading claim that leads a learner to a wrong conclusion about when or why the technique works (for example "only works if sorted" while the same table binary-searches unsorted data); a missing precondition that leads to wrong use; a concept named in the displayed title or subtitle that is not taught; a how-step with no matching code-panel line so the result cannot be reproduced; displayed text that contradicts the code panel or visualization.
- **Minor:** imprecise wording, a term used but not defined, a missing import in the code panel, row order, a thin LeetCode note, an untaught item that only appears in an undisplayed field or in the complexity chip (the claim is true, just not taught).
- **Info:** a note or confirmation that needs no change.
- **Data hygiene:** a defect only in a field the learner never sees (for example a truncated `template`). Counted as Minor.

1. **C1 Correct.** Split each text block (idea, analogy, how, when, limits, extra, why, pitfalls, watch, complexity chips, code panel comments) into atomic claims. Verify each claim. Classify it: mechanism or invariant, precondition, cost (time/space with the right variable), terminology, example arithmetic, analogy mapping.
2. **C2 Matches the title.** When the title names two or more techniques, make a per-technique coverage table (definition, build, query or recover, update, cost, analogy, overflow or edge cases). Take the title and subtitle (the words in parentheses), plus `when` and `core` from curriculum.ts, as the scope contract. Make a coverage table: every concept the title names is either taught or explicitly scoped out in the lesson.
3. **C3 Example matches the topic.** For the by-hand table: recompute every row with the lesson's own algorithm (run code, do not eyeball). The last row must be the answer for that input. The by-hand example may use a different input from the presets; if it does, say so, and recompute independently. If it shares a preset, also compare with the model. Also check: the table needs this technique (not another one), the variant labels and preset names refer to problems of this topic, and the words in `watch.notice` exist in the model legend. **Check every colour or wording claim in `watch.notice`, the legend and step messages against the CSS** (`src/styles/styles.css`, `src/components/visuals/*.css`, `src/styles/lesson-page.css`): a legend label alone will not catch "turns green" when the cell is blue.
4. **C4 LeetCode fit.** For each row: is the intended or standard solution this topic's technique (not merely tagged with it)? Is "How the concept applies" true and specific? Does the list rise from easy to hard and cover the topic's variants? Any duplicates within the topic? Is a problem listed in 2+ topics justified here? Premium rows marked? Also check every `LC <n>` or `LeetCode <n>` that appears in the lesson's text or variant labels.
5. **C5 Idea and how it works make sense for the title.** Consistency matrix: idea is a claim and defines new terms; the numbered how-steps reproduce the algorithm (run them on the by-hand example and confirm the same rows); the steps map to code-panel lines in order, **per variant and per code panel** (one lesson can mix conventions, such as `lo <= hi` and `lo < hi`); every feature the lesson text or brief mentions (toggles, variants, counters) really exists in the UI, and its absence is a finding; each analogy element maps to exactly one concept element (list anything that does not map); when, limits, idea, how, why and pitfalls do not contradict each other and use terms the same way; a newcomer could predict the first two example rows after reading idea, analogy and how.

## Evidence rules (what makes a verdict valid)

- No verdict without **a quoted line from the lesson** and **a named source**.
- A source is one of: code you ran (paste the command and output), a page you fetched (URL plus the quoted sentence or formula), or the Bullinaria PDF (chapter, section, page, quote). A claim being plausible, or agreeing with the lesson, is not a source.
- Prefer two independent sources for cost claims and for anything surprising.
- If you cannot find a source, mark the claim **Unverified** and say what you tried. Do not guess.
- For C4 (LeetCode fit) a source is the problem statement and `topicTags` from LeetCode's GraphQL (see `scripts/check-leetcode.mjs`) plus the standard solution you can state and, where cheap, run. Editorials are not required. Premium statements are not available: rate fit from the title and tags and mark it **Unverified**.
- Run each code panel **exactly as shown, in a fresh interpreter** before adding imports or wrappers. `scripts/check-code-panels.py` has already listed undefined names per panel (`docs/content-review/tier0-code-panels.md`); triage those hits: a missing import is a Minor, a name that a how-step relies on but the panel never sets is a Major.
- In the trace model, `step.line` is a 0-based index into `model.code`; blank lines are empty strings.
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

**Running the lesson's real model (one-line recipe):** write a throwaway `src/__scratch.test.ts` that imports `getLesson` or `allLessons` from `./lessons/registry`, calls `variant.build(presetIndex, custom)` (it returns `steps`, `code`, `legend`, `problem`, `stats`, `verify`) and prints what you need, run `npx vitest run src/__scratch.test.ts`, then delete the file. `src/lessons/dumpCodePanels.test.ts` is a worked example.

**PDF page numbers:** `pdftotext -layout` puts a form feed (`\f`) at each page break, which gives a first guess only (reviewers found it off by one in both directions because of the front matter). **Cite the page number printed in the footer of the page that holds the line.** To rebuild the text: `curl -sSL -o dsa.pdf https://johnbullinaria.github.io/DSA/dsa.pdf && pdftotext -layout dsa.pdf dsa.txt` (the notes are copyrighted, so only the recipe is committed, not the text).

**External sources (fetch and cite; every URL you cite must have loaded successfully, and a URL that loaded but supports no claim goes under "Fetched, not cited"):**
Verified to load (HTTP 200):
- cp-algorithms: `https://cp-algorithms.com/` + `data_structures/disjoint_set_union.html`, `data_structures/fenwick.html`, `data_structures/segment_tree.html`, `data_structures/sparse-table.html`, `data_structures/stack_queue_modification.html`, `dynamic_programming/knapsack.html`, `dynamic_programming/longest_increasing_subsequence.html`, `graph/dijkstra.html`, `graph/bellman_ford.html`, `graph/01_bfs.html`, `graph/topological-sort.html`, `graph/bridge-searching.html`, `graph/strongly-connected-components.html`, `graph/euler_path.html`, `graph/mst_kruskal.html`, `graph/mst_prim.html`, `string/prefix-function.html`, `string/z-function.html`, `string/manacher.html`, `string/rabin-karp.html`, `game_theory/sprague-grundy-nim.html`, `algebra/binary-exp.html`, `algebra/bit-manipulation.html`, `num_methods/binary_search.html`, `others/josephus_problem.html`
- Princeton *Algorithms* companion pages: `https://algs4.cs.princeton.edu/` + `11model/`, `15uf/`, `42digraph/`, `43mst/`, `44sp/`, `52trie/`, `53substring/`
- USACO Guide: `https://usaco.guide/` + `silver/binary-search`, `silver/prefix-sums`, `silver/greedy`, `silver/sorting-custom`, `gold/intro-dp`, `gold/paths-grids`, `gold/knapsack`, `gold/dp-bitmasks`, `gold/dsu`, `gold/mst`, `gold/shortest-paths`
- Python docs: `https://docs.python.org/3/library/` + `bisect.html`, `heapq.html`, `collections.html`
- Wikipedia articles (definitions and complexity tables; cross-check with a second source)
- LeetCode statements and `topicTags` through GraphQL (the problem pages return 403 to scripts)

Do **not** use: MIT OCW 6.006 pages (video wrappers with no text), CLRS (not fetchable; section numbers only), and these URLs that returned 404: `usaco.guide/gold/dp-grid`, `.../gold/topo-sort`, `.../gold/segtree`, `.../gold/point-update-range-sum`, `.../gold/string-hashing`, Wikipedia `Maximal_square`.

Fetching tips: use `curl -sSL -A "Mozilla/5.0" <url>` and strip tags (`python3 -c` with `html.parser`, or `sed 's/<[^>]*>//g'`). If a site blocks you, say so and try another source.


## Rules learned from the first runs

- **Judge per tab.** For lessons with several variants, judge `idea`, `when`, `limits`, `how` and the pitfalls once per variant. A claim such as "only works if the input is sorted" that is true for two tabs and false for the third is the most common Major.
- **Does the panel match the claimed cost?** If a code panel wraps a "build once, query many" structure in one function, check that the panel's cost matches what the text and stats claim.
- **Read the real step messages.** Many messages are generated strings (for example `bucketNote`). Dump every step message for every preset to a file and read the hit and miss branches; regex-check any arithmetic they embed against the model state.
- **Row order and notes (C4):** rows should rise from easy to hard; a Hard before a Medium, or no Easy row, is a Minor.
- **Unverifiable terms:** Wikipedia has no page for "cyclic sort" ("Cycle sort" is a different algorithm). If no source exists, mark the claim Unverified and test it by brute force instead.

## Tool tips (these cost earlier reviewers time)

- `vitest` hides `console.log` from a passing test when output is piped. Collect results in an array and write them with `fs.writeFileSync` to a file in the scratchpad, then read the file.
- Run a Python code panel in a fresh namespace you control: `exec(src, ns)` with `ns = {"Counter": Counter, ...}` supplying only imports. `runpy.run_path` followed by adding names to its result does not change the functions' globals.
- `docs/content-review/lc-snapshot.json` now includes LeetCode's own `tags` for every problem, which is what C4 judges fit against. For a statement, use the GraphQL query with fields `content topicTags{name}` (headers `Content-Type: application/json`, `Referer: https://leetcode.com`, a normal `User-Agent`); premium statements return no content.
- Extra verified sources: `https://usaco.guide/silver/two-pointers` (two pointers and sliding window), `https://cp-algorithms.com/data_structures/stack_queue_modification.html` (min-queue, monotonic deque), `https://cp-algorithms.com/data_structures/fenwick.html` (range update by adding at l and subtracting at r+1), `https://en.wikipedia.org/wiki/Summed-area_table` (2D prefix sums). `usaco.guide/silver/prefix-sums` covers only the basic formula, not difference arrays, 2D sums or the hash-map count.
- Also returned 404: Wikipedia `Two-pointer_technique`, `Two-sum_problem`, `Cyclic_sort`; `cp-algorithms.com/others/ternary_search.html`.
- **Variant labels that name a problem:** if a tab or preset is labelled with a LeetCode number ("LC 912 / 315"), check that the tab's code panel actually solves that problem (same output, same input shape), not a related one.
- **"Compare counter A with counter B" instructions:** read the real values of both stats on the default presets. A counter pair in different units, or one that exits early, can contradict the lesson's point.
- **Labels without controls:** `inputLabel` can show "STRING" even when there is no text field; check that every label has the control it implies.
- Long single-line strings defeat `rg`/`ugrep` regexes such as `.{0,200}`; use a short Python snippet to search source text.
- Python panels recurse past 1000 on chain-shaped trees; set `sys.setrecursionlimit` before measuring them.
- Extra verified sources: Wikipedia `Quickselect`, `Counting_sort`, `Merge_sort`, `Binary_search_tree`, `Tree_traversal`, `Linked_list`, `Doubly_linked_list`, `Hash_table`, `Dynamic_array`, `All_nearest_smaller_values`, `Double-ended_queue`, `Cycle_detection`.
- **Legend swatches (C3):** swatch colours come from `LEGEND_CLASS` in `src/lessons/TraceLesson.tsx` and the rules in `src/styles/styles.css`, not from the lesson. Compare each legend `kind` to its swatch rule and to the node CSS in `src/components/visuals/*.css`; a legend can contradict what the picture actually draws.
- **Hidden cost in code panels (C1):** check the panel's real cost against the stated cost, including rescans inside generators and slices (`next(v for v in adj[u] if ...)` restarts each time). Measure the operation count on a worst-case input such as a star graph.
- **"A stack does X" claims:** run the standard push-all version and compare its visit order with the trace; a peek-style panel and the textbook version can disagree.
- **First operation of each preset:** check each preset's first message against the stats row and the empty structure. Messages generated for a non-empty structure are often false on the first insert (empty trie, empty heap).
- **Empty-input conventions** (`startsWith("")`, empty list, empty graph) need a stated convention; special-case them in your own brute-force oracle.
- **LeetCode tags vs intended solution (C4):** a row tagged with this topic may have a different standard solution (LC 14 is tagged Trie). Judge fit against the intended solution and run a reference solution; do not rely on the tag.
- **Named, not demonstrated (C2):** a concept named in the chip, `when` or `core` that has no tab or how-step goes in the scope table as "named, not demonstrated" (Minor unless it is in the title).
- **Version-dependent claims** ("Python only has min-heaps") must be checked against the live docs and `dir(module)` of the local Python.
- Scratch files: write the scratch test with the Write tool and delete it in its own call by absolute path; use a unique heredoc delimiter per heredoc; name fetched pages by site, not by hash.
- **Named in the title but never taught (C2):** `grep -i` the title's technique names (Floyd, SCC, knapsack, deque, ...) across the lesson's explainer, copy and tab files. A name that appears only in a label, a chip, a self-check note or a LeetCode row is **absent**: record an explicit "absent" row in the scope table and file it as a C2 Major. For a family title ("Knapsack Family"), check that the canonical member (value/weight 0/1 knapsack) is taught or scoped out.
- **Round or stage counters:** if a technique claims "after round k, paths of at most k edges" or K stops, check whether the panel updates in place or from a copy of the previous round; the in-place version breaks the stage-bounded claim (LC 787).
- **Does the failure the lesson describes really happen in the shown code?** For "X breaks on Y" claims, run the shown panel on the counterexample and also the textbook version; a lazy-deletion Dijkstra panel does not give wrong answers on negative edges, only exponential re-expansion.
- **Complexity chips vs every tab:** compare the displayed chip with the real stats counters of each tab (a "typically O(n)" chip on an O(n^2) LIS tab). Count the panel's operations on an adversarial input.
- **Init-step counters:** check each preset's first step stats (init steps), not only the first message.
- If LeetCode's GraphQL POST is denied by the sandbox, mark constraints and statements **Unverified** and do not retry.
- Scratch harness: some model brute forces are exponential (`bruteForceMst` is 2^E): cap random graphs at about 13 edges. Do not run `pkill -f` inside a Bash call (it kills the calling shell); kill by PID.
- **Negative and unbounded inputs (Python panels):** run each panel under a `signal.alarm` timeout on negative and zero inputs; hangs only show up that way (`x &= x - 1` never reaches 0 for negative ints).
- **"X goes wrong if you do Y":** also test the opposite choice. A pitfall claiming the reversed order "loses a case" is only caught by running the reversed order. For initialisation claims, run the "init to 0" variant and count mismatches.
- **Generated explanations:** a message that explains *why* ("that is a pair cancelling") must be true at every step where it fires, per preset, not just arithmetically right once.
- **Transition lists:** compare a state-machine arrow list with each tab's recurrences edge by edge, including self-loops and the start edge.
- **Templates reused across rows:** check each row's own tie convention (`>=` for LC 435, `>` for LC 452). A preset labelled with an LC number must respect that problem's input guarantees (for example a unique answer).
- **Dormant features:** also check `options` or predict data against `step.answer` even when `FEATURES.predict` is off.
- `lc-snapshot.json` holds only problems the curriculum references (under `problems`, keyed by slug), so "is there an Easy row for this topic" cannot be answered from it; use the LeetCode tag pages or your own knowledge and mark it Unverified.
- Rows in `tier0-code-panels.md` are keyed `slug [variant]`; match on the slug, not on a variant name that sounds like another lesson (`greedy [intervals]`).
- 404: `cp-algorithms.com/dynamic_programming/digit-dp.html`, `usaco.guide/adv/digit-dp`, `usaco.guide/adv/dp-trees`. Extra verified source: MDN operator precedence (JS vs Python precedence claims).
- **One Major per absent family or per lesson?** For a family title ("Math, Matrix & Geometry"), file one C2 Major per absent family member that the title names; the first step is always `grep -ri` for each named technique across `src/lessons/<slug>/*`.
- Read the lesson's real `problems` array; do not trust a list of LC rows given in a prompt. If LeetCode's GraphQL works in your sandbox, pull each row's constraints: they decide fit and input guarantees.

## Ledger template (`docs/content-review/<slug>.md`)

```markdown
# <slug>: <title>

Reviewed: <date> · Commit: <git rev-parse --short HEAD> · Sources used (cited): <list with URLs / PDF pages> · Fetched, not cited: <list>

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

Status rule: **fail** if any Blocker or Major; **warn** if only Minors or Unverified claims; **pass** otherwise. For C2 use **partial** when every concept the title names is present but one is thin (Minor), and **fail** only when a named concept is absent or contradicted.

## Findings
### F1 (primary C1, also C5; Major) <one-line claim>
- Where: `explain.ts` field `how.steps[2]`
- Lesson says: "<quote>"
- Problem: <what is wrong or unsupported>
- Evidence: <source: URL + quote, PDF p.N + quote, or command + output>
- Proposed fix: <exact replacement wording or change>
- Status: open

## Verified OK
| Claim (quote) | Source or command | Result |
|---|---|---|

## Features checked
<every toggle, variant, counter or feature the lesson text promises, and whether it exists>

## Data hygiene (fields the learner does not see)
<defects in curriculum when/core/template/visualization>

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
