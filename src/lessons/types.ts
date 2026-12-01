import type { ComponentType, ReactNode } from 'react'
import type { Decidable } from '../components/trace/useTracePlayer'

export interface TraceStep extends Decidable {
  msg: string
}

/**
 * Groups consecutive steps into rounds (LOOK / COMPARE / DECIDE ...). A step whose `phase` is a number
 * belongs to that row of its round; steps with `undefined` (start, finish) show the plain message bar.
 */
export interface RoundSpec<S extends TraceStep = TraceStep> {
  labels: string[]
  /** Placeholder shown on rows that have not happened yet (index 0 is never shown). */
  todo: string[]
  phase: (step: S) => number | undefined
}

export interface Option { k: string; label: string }

/**
 * What a legend swatch looks like. Pick the kind that matches what the picture draws:
 * `range` white square with a dark border, `soft` light-blue square, `dark` dark-blue square, `answer` solid blue square,
 * `hot` orange square, `warm` light-orange square, `dim` grey-beige square, `grey` solid grey square, `dashed` dashed outline square,
 * `node` white circle, `seen` light-blue circle, `current` orange circle, `done` black circle, `dashed-node` dashed circle,
 * `line` blue bar, `checked` orange bar.
 */
export type LegendKind =
  | 'range' | 'hot' | 'dim' | 'answer' | 'node' | 'seen' | 'current' | 'done' | 'line' | 'checked'
  | 'soft' | 'dark' | 'warm' | 'grey' | 'dashed' | 'dashed-node'

export interface LegendItem { label: string; kind: LegendKind }

export interface StatTile { label: string; value: string }

export interface LessonModel<S extends TraceStep = TraceStep> {
  steps: S[]
  /** Python source shown beside the trace; `step.line` indexes into it. */
  code: string[]
  /**
   * Imports and helper definitions the code needs, shown above the numbered lines so the panel is self-contained.
   * They are not numbered and not clickable, so `step.line` indices do not change.
   */
  preamble?: string[]
  fileName: string
  /** The input shown above the picture. */
  problem: string
  status?: (step: S) => { label?: string; invariant?: string }
  stats: (stepIndex: number) => StatTile[]
  legend: LegendItem[]
  /** `ok` is computed against a plain brute-force version of the same problem. */
  verify: { ok: boolean; text: string; note: string }
  /** Choices for the deferred predict mode. */
  options?: Option[]
  rounds?: RoundSpec<S>
}

export type StepOf<M> = M extends LessonModel<infer S> ? S : never

export interface VisualProps<M extends LessonModel<any> = any> {
  model: M
  step: StepOf<M>
  index: number
}

export interface Variant<M extends LessonModel<any> = any> {
  key: string
  label: string
  /**
   * The problem this example solves, in plain words, shown above the input line: what is given, what to find or
   * return, and any rule that matters. 1-3 sentences; strings may use `code` and **bold** markup. Say honestly when
   * the technique is only related to a LeetCode problem. Do not give the algorithm away.
   */
  statement?: string
  /** Labels of the INPUT row. */
  presets: string[]
  inputLabel?: string
  custom?: { label: string; min: number; max: number }
  /**
   * Every lesson with more than one variant shows each as its own section (eyebrow "TECHNIQUE n OF m", its own player
   * and code) instead of one player with variant pills. Add this to give a section its own title, intro and teaching text.
   */
  technique?: TechniqueSection
  /** `presetIndex` is -1 when the learner typed `custom`. */
  build: (presetIndex: number, custom: number) => M
}

/**
 * Optional teaching text for one variant of a multi-variant lesson, which the page shows as its own "TECHNIQUE n OF m"
 * section. Without one, the section uses the variant's `label` as its title and its `statement` as the intro. Give
 * `how`, `example` and `watch` on EVERY variant to move those parts out of the lesson-level explainer.
 */
export interface TechniqueSection {
  title?: string
  intro?: string
  how?: ExplainCardData
  example?: LessonExplainer['example']
  watch?: LessonExplainer['watch']
}

/** A titled card. Give `steps` for a numbered list, `body` for paragraphs, or both. */
export interface ExplainCardData { title: string; body?: string[]; steps?: string[] }

/**
 * What a learner reads before they see the visualization. Strings may use `code` and **bold** markup.
 * Teach in this order: the problem and the key insight in plain words, an everyday analogy, the mechanism,
 * when to reach for it and when it breaks, then one tiny example worked by hand.
 */
export interface LessonExplainer {
  /** "1 · THE IDEA": a claim as the title, then 2-4 sentences: the problem, the insight, new terms defined. */
  idea: { title: string; intro: string }
  /** An everyday scenario with no code. */
  analogy: ExplainCardData
  /** The mechanism, as numbered steps (preferred) or paragraphs. */
  how: ExplainCardData
  /** Blue card: the signals that tell you to use this technique. */
  when: { title: string; body: string }
  /** Orange card: what it requires, or where it goes wrong. */
  limits: { title: string; body: string }
  /** Optional wide card: cost, or a variant that surprises people. */
  extra?: ExplainCardData
  /** "2 · A TINY EXAMPLE, BY HAND": a table of 3-6 rows with 2-4 columns; the last row is highlighted as the result. */
  example: { title: string; intro: string; columns: string[]; rows: string[][]; outro: string }
  /** "3 · WATCH IT RUN": 2-3 sentences on what to look at in the visualization below. */
  watch: { title: string; notice: string }
}

export interface LessonDef<M extends LessonModel<any> = any> {
  /** Matches a category slug in src/data/curriculum.ts. */
  slug: string
  variants: Variant<M>[]
  Visual: ComponentType<VisualProps<M>>
  extra?: ComponentType<VisualProps<M>>
  /** The teaching text shown before the player: the idea, a worked example, what to watch for. */
  explainer: LessonExplainer
  why?: ReactNode
  pitfalls?: ReactNode[]
  /** Extra section rendered right after the trace player. */
  after?: ReactNode
}
