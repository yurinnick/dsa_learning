# Implementation plan: the remaining 13 lessons

## Where we are
Two of 15 topics ship: 07 Binary Search and 10 Graphs (BFS/DFS). Each is about 190 lines of page plus about 190 lines of model, and the two pages are near copies: toolbar, message, stats, controls, code panel, "why it works", practice list. Writing 13 more by copy-paste would give 13 near-identical 190-line pages, so the first step is to make a lesson **data plus a few visual pieces**, not a page.

Keep what already works: pure step models in `model.ts`, `useTracePlayer`, `Segmented`, `CodePanel`, `TraceControls`, and the brute-force verification badge backed by Vitest. Every lesson's model must verify itself against a brute-force version, and the test file must exercise it.

## Phase 0: Extract the lesson shell (do first, about 1 day)
Goal: a lesson is a config object; adding one never touches layout code.

```ts
// src/lessons/types.ts
interface LessonDef<Opts, Step extends Decidable> {
  slug: string; topic: string            // matches data/topics.ts
  title: string; intro: string; chips: string[]
  variants?: { key: string; label: string }[]   // top pills (algorithm / problem)
  presets: (variant) => { label: string }[]     // INPUT row
  customInput?: { label: string; min: number; max: number }
  build: (variant, preset, custom) => Model<Step>  // pure: steps, code, verify result
  Visual: React.FC<{ step: Step; model: Model<Step> }>   // the picture
  stats: (step, model, upToStep) => { label: string; value: string }[]
  extra?: React.FC                       // optional panel (graph table, work chips, queue lane)
  why: ReactNode; pitfalls: ReactNode[]
  gap?: GapChart                         // optional "how fast it grows" chart
  problems: Problem[]
}
```

- `TraceLesson.tsx` renders everything the two lessons share (toolbar, status line, message, stats, controls, verify badge, legend, code panel, prose cards, practice list, `LessonLayout`).
- Port Binary Search and Graphs onto it first. Pass criteria: pixel-equivalent output (compare screenshots at 1360 and 390) and existing tests green. This proves the abstraction before 13 lessons depend on it.
- `lessons/registry.ts` lists all lessons; `App.tsx` builds routes from it, `data/topics.ts` derives `path` and the "Coming soon" state, and prev/next buttons plus the sidebar link to real neighbours (today they point at `/#curriculum`).
- Keep `decision/answer/prompt` on steps so Predict (hidden behind `FEATURES.predict`) can come back with no model rework.

## Phase 1: Shared visual kits (build as lessons need them)
Home already promises these kits. Each is a small presentational component with fixed props, reused across lessons.

| Kit | Used by | Notes |
|---|---|---|
| `ArrayStrip` (extract from Binary Search) | 01, 03, 04, 09, 14 | cells, pointer labels (lo/mid/hi, i/j, L/R), bracket bar, dimmed/ruled-out, tags |
| `Lane` (extract queue/stack lane from Graph) | 05, 02 | front/back ends, "next out"/"top" captions; supports push/pop flash via `lastOp` on the step |
| `HashTable` | 02 | buckets with chained entries, hit/miss highlight |
| `LinkedList` | 06 | boxes and arrows, named pointers (prev/cur/next), rewire shown by re-rendering the step's `next` map |
| `Tree` | 08, 09, 11, 12, 13, 15 | SVG-free absolute-positioned nodes (same technique as `GraphView`), layout computed by a pure `layoutTree(root)` |
| `GraphView` (extract) | 10, 11 | already built; add edge-highlight modes |
| `Table` (DP grid) | 14 | cells fill in, dependency cells lit; 1D and 2D |
| `Grid` (matrix) | 13, 14 (LCS) | optional; also unlocks "grids are graphs" for LC 200 |
| `Timeline` | later (Intervals) | on Home as a kit but no topic needs it yet; do not build until a lesson does |

Rules for kits: real elements and text for accessibility, colors only from the existing tokens (blue = range/active, orange = current, dim = ruled out, ink = finished), no new visual vocabulary.

## Phase 2: Lessons, in dependency order
Each lesson ships as one PR: `model.ts`, `Visual` (if new), config, tests, registry entry, problems. Size estimates are for the model, config and tests once Phase 0 exists.

### Batch A: array and pointer family (reuses ArrayStrip, about 0.5 to 1 day each)
- **03 Two Pointers.** Variants: Two Sum II on sorted input; Container With Most Water. Pointers L/R close in; stats: pairs checked vs the n² brute force. Verify against nested loop. Problems: 167, 125, 15, 11, 42.
- **04 Sliding Window.** Variants: longest substring without repeats (variable window); max sum of size k (fixed window). Window bracket plus a small "contents" map. Verify against all-substrings brute force. Problems: 643, 3, 209, 424, 76.
- **01 Arrays and Strings.** Variants: Move Zeroes (read/write pointers); Rotate Array (three reversals). Lesson point: shifting cost, in-place edits. Verify against copy-based result. Problems: 283, 26, 189, 238, 14.
- **02 Hash Maps and Sets.** Needs `HashTable`. Variants: Two Sum with a map; Group Anagrams or prefix-sum counts. Shows lookup hit/miss and "seen before" check. Verify against the O(n²) pair scan. Problems: 1, 217, 49, 560, 128.

### Batch B: linear structures (needs Lane and LinkedList)
- **05 Stacks and Queues.** Variants: Valid Parentheses (stack); monotonic stack for Daily Temperatures. Extract `Lane` from Graph first. Verify against brute-force next-greater scan. Problems: 20, 155, 739, 84, 232.
- **06 Linked Lists.** Needs `LinkedList`. Variants: reverse a list (three pointers rewire); fast/slow cycle detection. The model records the `next` map per step so the picture is a pure function of the step. Verify against array-based reversal and a visited-set cycle check. Problems: 206, 21, 141, 19, 146.

### Batch C: trees (needs `Tree` and `layoutTree`; build once, reuse everywhere)
- **08 Trees and BSTs.** Variants: traversals (in/pre/post/level order with an explicit stack or queue); BST search/insert. Highlights visit order. Verify against recursive traversal. Problems: 104, 226, 102, 98, 236.
- **09 Heaps and Priority Queues.** Tree plus backing-array view, sift up/down. Variants: build heap and pop; Top K with a size-K heap. Verify against a sorted array. Problems: 703, 215, 347, 23, 295.
- **12 Tries.** Insert/search/prefix over a small fixed word set, edges labelled by letter. Verify against a `Set` of words with `startsWith`. Problems: 208, 211, 212, 648, 1268.

### Batch D: harder, mostly reuse (after kits exist)
- **11 Union-Find.** Graph view plus parent array, with and without path compression and union by rank (toggle shows why it matters). Verify against BFS connectivity. Problems: 547, 684, 721, 990.
- **13 Backtracking.** Decision-tree view built from the same `Tree` kit, with prune markers. Variants: Subsets; Permutations. Verify count against 2ⁿ and n!. Problems: 78, 46, 39, 79, 51.
- **14 Dynamic Programming.** Needs `Table`. Variants: Climbing Stairs/House Robber (1D, `ArrayStrip`); Coin Change or LCS (2D). Dependency cells light up per step. Verify against the exponential recursion on small inputs. Problems: 70, 198, 322, 1143, 300.
- **15 Segment Trees and BITs.** Tree kit with range-sum queries and point updates; toggle between segment tree and BIT. Verify against a plain prefix scan. Problems: 307, 315, 218, 732, 493. Least common in interviews, so do it last.

## Cross-cutting work per lesson (the checklist)
1. Model is pure, deterministic, and returns `ok` computed against a brute force. Add cases to `models.test.ts` (or a per-lesson test file): every preset plus edge inputs (empty, single item, duplicates, not found).
2. Code panel is the real code the steps map to (`line` per step), Python to match existing lessons.
3. Copy: "why it works" explains the invariant; "where people slip" has real pitfalls, not filler. Verify each LeetCode number and slug before publishing.
4. a11y and responsive: no `role`/click on non-buttons, a text alternative for any picture (`role="img"` plus label as `GraphView` does), no horizontal overflow at 390px. Run the screenshot sweep used in review.
5. Registry entry, topic card state, sidebar and prev/next links verified.

## Sequencing and effort
| Order | Work | Effort |
|---|---|---|
| 0 | Lesson shell plus port the two existing lessons | about 1 day |
| 1 | Batch A (4 lessons, no new kits except `HashTable`) | 3 to 4 days |
| 2 | Batch B (`Lane`, `LinkedList`, 2 lessons) | 2 to 3 days |
| 3 | Batch C (`Tree`, 3 lessons) | 4 to 5 days |
| 4 | Batch D (4 lessons, `Table`, extra tree modes) | 5 to 6 days |
| 5 | Polish: Patterns page links to real lessons, Home copy ("Binary Search is the first lesson built out"), kit blurb ("Tree and graph pictures come next") | 0.5 day |

Ship after each batch so the curriculum grows steadily. Home and Patterns need only their data updated as lessons land.

## Decisions to confirm
1. **Language of the code panel:** keep Python for every lesson (consistent with today), or offer a JS/Java toggle later?
2. **Order:** the plan puts pointer/array lessons first because they reuse the most code. If you would rather lead with higher-demand topics (Trees, DP), Phase 1 kits move up and the first batch gets slower.
3. **Predict mode:** leave deferred through all batches (recommended; models already carry the data), or schedule it after Batch A?
4. **Timeline kit** on Home has no matching topic. Add an "Intervals" lesson, or drop that kit from the Home page?
5. **Tests:** is Vitest model-vs-brute-force enough, or do you also want Playwright smoke tests for each lesson page?

## Update: decisions and deferred work
- Curriculum now follows `docs/dsa-leetcode-reference.md`: 33 categories in 6 parts. The data is generated into `src/data/curriculum.ts` (supersedes the 15-topic list above). Lessons use the doc's structure: When to use, Core idea, Python template, Complexity and Visualization, LeetCode table with "How the concept applies".
- Code panel language: Python. Predict mode: deferred (keep `decision`/`answer`/`prompt` on steps).
- Build order: lesson shell, shared visual kits, then lessons in batches of 5 (review and fix per lesson, build gate per batch).

## TODO (deferred)
- [ ] Playwright smoke tests per lesson page: load at 390px and 1360px, no console errors, no horizontal overflow, Play/Next/Back/Restart work, code-line jump works.
- [ ] Predict mode (`FEATURES.predict`): re-enable and QA once the lesson set is stable.
- [ ] Spot-check LeetCode numbers, difficulties and URL slugs (the doc says they are from memory; slugs are derived from titles; premium problems have no public page).
- [ ] Update the Patterns page to the doc's Appendix B signal to technique cheatsheet.
