# Authoring a lesson

A lesson is data plus a few files. The shell (`src/lessons/TraceLesson.tsx`) renders everything else from the category in `src/data/curriculum.ts`: header, "When to use", the Python template, the LeetCode table, sidebar, breadcrumbs and previous/next links. No shared file is edited when a lesson is added: `src/lessons/registry.ts` finds every `src/lessons/*/index.ts` with `import.meta.glob`.

Categories without a lesson still get a page at `/topics/<slug>` with an "Interactive trace coming soon" note.

## Folder layout

```
src/lessons/<slug>/
  index.ts          default-exports the LessonDef
  model.ts          pure step builders (plus brute-force verification)
  Visual.tsx        the picture, built from src/components/visuals/*
  copy.tsx          `why` and `pitfalls` (JSX lives here because index.ts cannot hold it)
  <slug>.css        optional, only if the shared styles are not enough
  model.test.ts     optional extra tests for model-specific rules
```

`<slug>` must equal a category slug in `curriculum.ts` (for example `two-pointers`, `dp-1d`).

## LessonDef (`src/lessons/types.ts`)

| Field | Meaning |
|---|---|
| `slug` | Category slug. |
| `variants` | Top pills: one per problem or algorithm. Each has `key`, `label`, `presets` (labels of the INPUT row), optional `inputLabel` (default `INPUT`), optional `custom: {label, min, max}` (a number box, clamped to min/max) and `build(presetIndex, custom)`. `presetIndex` is `-1` when the learner typed a custom value. A single variant hides the pills. |
| `Visual` | Component receiving `{ model, step, index }`: the model, the current step and its index. |
| `extra?` | Optional component with the same props, rendered below the message (for example a work-out row). |
| `explainer` | The teaching text shown BEFORE the player: `LessonExplainer` in `src/lessons/types.ts`, written as data in the lesson's `explain.ts` and rendered by `src/components/Explain.tsx`. Required for every lesson (a generic test checks its shape). See "Explainers" below. When present, the doc's When to use callout and template card are not shown. |
| `why?` | 2-3 sentences of lesson-authored explanation. |
| `pitfalls?` | 2-4 bullets. |
| `after?` | Optional extra section after Why it works and before the practice table (binary-search uses it for the growth chart). |

`build` returns a `LessonModel<Step>`:

| Field | Meaning |
|---|---|
| `steps` | Each step extends `TraceStep`: `line`, `decision`, `answer`, `msg`, optional `hints`, plus your own fields. `hints` maps a code line index to a short value note ("mid: 4, a[mid]: 16") shown in grey after that line; build it with `hintTracker` from `src/lessons/hints.ts`, which accumulates notes across steps and clears them when a new round starts. |
| `code` | Python lines. `step.line` is a 0-based index into this array. |
| `fileName` | Shown in the code panel header. |
| `problem` | The input as text, shown above the picture. |
| `status?` | `(step) => { label?, invariant? }`, the line under the picture. |
| `stats` | `(stepIndex) => { label, value }[]`, 3-4 tiles. |
| `legend` | `{ label, kind }[]`; kinds: `range`, `hot`, `dim`, `answer`, `node`, `seen`, `current`, `done`, `line`, `checked`. |
| `verify` | `{ ok, text, note }`, the brute-force check (below). |
| `options?` | Choices for the deferred predict mode. |
| `rounds?` | Optional `{ labels, todo, phase(step) }`. Steps whose `phase` is a number are grouped into a round and shown as rows (for example LOOK / COMPARE / DECIDE) instead of the plain message bar: done rows get a check, the current row is highlighted, later rows show their `todo` placeholder. Steps with `undefined` phase (start, finish) use the message bar. Used by binary-search and graph-traversal. |

Extend `LessonModel` with the data your Visual needs (see `BSModel` in `binary-search/model.ts`).

## Model rules

- Pure and deterministic: same arguments, same steps. No `Date`, no `Math.random`, no I/O. Use fixed data or a seeded sequence.
- Every build computes `verify.ok` by comparing the traced answer with a plain brute-force version of the same problem (linear scan, repeated relaxation, enumerating all subsets). `ok: true` is required for every preset and for the custom min and max.
- The code is Python. Each step sets `line` to the line that is executing; every line must be a non-empty string.
- Keep `decision`, `answer` and `prompt` on steps wherever a learner could predict the next move (`decision: true`, `answer` is the correct choice). Predict mode is off (`FEATURES.predict` in `src/config.ts`) but must come back without model changes. Do not build predict UI.
- `msg` is a full sentence that says what happened and why. It is announced through an `aria-live` region.

## Content comes from `curriculum.ts`

Title, Core idea, complexity chips, "When to use", the Python Template and the LeetCode table all come from the category. Do not copy them into the lesson. The template is shown as a static card only when it differs materially from your model code. Write only `why` and `pitfalls` yourself (and `before`/`after` if the design calls for an authored explainer).

## Explainers

A learner should understand the concept before they see an example or the visualization. Every lesson therefore opens with, in this order: **1 · The idea** (the problem and the key insight in plain words, new terms defined where first used), an **analogy** card (an everyday scenario with no code that maps one-to-one onto the algorithm), a **how it works** card (numbered steps using the same names as the code panel), a blue **when** card (signals in a problem statement) and an orange **limits** card (what it requires or where it breaks), an optional wide **extra** card (cost, or a variant), **2 · A tiny example, by hand** (a 3-6 row table whose every cell comes from actually running the algorithm; the last row is the result) and **3 · Watch it run** (what to look at in this lesson's picture, using its real colours and labels). Strings accept `code` and **bold** markup. Reference: `binary-search/explain.ts`, `graph-traversal/explain.ts`. Write for someone meeting the concept for the first time: short sentences, concrete numbers, no jargon before it is defined, no claims the visualization does not show.

## Player controls

The shell provides Back, Next step (it becomes Run again on the last step), a step progress bar, arrow-key stepping, a labelled message bar (WHERE WE START / WHAT JUST HAPPENED / RESULT) or round rows, click-a-line code jumping, and a collapsed Details section holding the legend, status line, counters and self-check. There is no autoplay or speed control; do not add one in a lesson. Predict mode stays hidden behind `FEATURES.predict`.

## Visuals and CSS

- Compose the picture from `src/components/visuals/`: `ArrayStrip` (cells, bars, index, pointer labels, tags), `Lane` (queue or stack with front and back ends) and `GraphView` (nodes, edges, labels, side table). Add a new reusable component there when a picture will serve more than one lesson.
- Visual language: blue is the active range or in play, orange is current or hot, dim grey is ruled out, ink is finished.
- Lesson CSS lives only in `src/lessons/<slug>/<slug>.css`, imported from `Visual.tsx`. Prefix every class with the slug (`.two-pointers-gap`). Use the variables in `src/styles/styles.css` (`--blue`, `--orange`, `--dim`, `--ink`, `--bd`, `--font-mono`, ...). Never add a literal color.

## Accessibility and layout

- Real `<button>` and `<a>` elements, touch targets of at least 44px, text contrast of at least 4.5:1, no emoji, visible focus (the global `:focus-visible` style applies).
- Give pictures an `aria-label` or `role="group"` with a label.
- Nothing may scroll horizontally at 390px wide. Scale or wrap instead (see `useFitScale` in `GraphView`).

## Tests

`src/lessons/registry.test.ts` runs for every registered lesson, every variant and every preset (and the custom min and max): the model builds, has steps, `verify.ok` is true, `code` lines are non-empty strings and every `step.line` is inside `code`. Run it with:

```
npx vitest run src/lessons/registry.test.ts
```

Add `src/lessons/<slug>/model.test.ts` for rules specific to your model and run it with `npx vitest run src/lessons/<slug>`. Before finishing: `npx tsc --noEmit`, `npx vitest run`, `npx vite build`.

## Worked example: `src/lessons/binary-search`

- `index.ts`: slug `binary-search`, two variants (`array` for LC 704 and `answer` for LC 875). Each passes its preset labels, a `custom` range and the model builder; `Visual` and `extra` are plugged in next to the copy.
- `model.ts`: `arrayModel` and `answerModel` record steps (`lo`, `hi`, `mid`, `tag`) and Python code. Each computes `verify.ok` against `indexOf` or a linear search for the smallest speed.
- `Visual.tsx`: maps each step to `ArrayCell`s (blue bar for the range, hot mid, dim ruled-out cells, pointer labels) for `ArrayStrip`. `Work` is the `extra` row.
- `binary-search.css`: styles for `Work` only, all classes prefixed `binary-search-`.
- `copy.tsx`: the `why` paragraph and four pitfalls.

`src/lessons/graph-traversal` is the second example, using `GraphView` and `Lane`.

## Notes from verification

- `build(presetIndex, custom)` is called with `(0, 0)` by the shell just to read `code` (to decide whether to show the static template), so it must not throw for those arguments even when the variant has no `custom`.
- `custom` is only meaningful when `presetIndex === -1`. The shell clamps typed values to `custom.min..max`, and clears the box when a preset is picked.
- `build` must be cheap and pure: the shell memoises on `(variant, preset, custom)`.
- Changing variant, preset or custom resets playback to step 1.
- Code lines are buttons; a line that no step uses is disabled. Make sure every line a learner would want to jump to is used by at least one step.
- Lesson folders are found by `import.meta.glob('./*/index.ts')`; a folder without `index.ts` is silently ignored, and a slug with no matching category fails `registry.test.ts`.
