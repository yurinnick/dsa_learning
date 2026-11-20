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

export type LegendKind = 'range' | 'hot' | 'dim' | 'answer' | 'node' | 'seen' | 'current' | 'done' | 'line' | 'checked'

export interface LegendItem { label: string; kind: LegendKind }

export interface StatTile { label: string; value: string }

export interface LessonModel<S extends TraceStep = TraceStep> {
  steps: S[]
  /** Python source shown beside the trace; `step.line` indexes into it. */
  code: string[]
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
  /** Labels of the INPUT row. */
  presets: string[]
  inputLabel?: string
  custom?: { label: string; min: number; max: number }
  /** `presetIndex` is -1 when the learner typed `custom`. */
  build: (presetIndex: number, custom: number) => M
}

export interface LessonDef<M extends LessonModel<any> = any> {
  /** Matches a category slug in src/data/curriculum.ts. */
  slug: string
  variants: Variant<M>[]
  Visual: ComponentType<VisualProps<M>>
  extra?: ComponentType<VisualProps<M>>
  /** Authored explainer (the idea, a worked example, a "watch it run" heading) shown above the player. Replaces the doc's When to use callout and template card. */
  before?: ReactNode
  why?: ReactNode
  pitfalls?: ReactNode[]
  /** Extra section shown after Why it works, before the practice table. */
  after?: ReactNode
}
