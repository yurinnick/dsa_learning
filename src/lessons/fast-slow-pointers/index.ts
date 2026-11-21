import type { LessonDef } from '../types'
import { cycleModel, cyclePresets, dupModel, dupPresets, middleModel, middlePresets, type FSModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<FSModel> = {
  slug: 'fast-slow-pointers',
  variants: [
    {
      key: 'cycle', label: 'Cycle start, LC 141/142', presets: cyclePresets,
      custom: { label: 'or type the entry node (0 to 6)', min: 0, max: 6 }, build: cycleModel,
    },
    {
      key: 'middle', label: 'Middle, LC 876', presets: middlePresets,
      custom: { label: 'or type a length (1 to 8)', min: 1, max: 8 }, build: middleModel,
    },
    { key: 'duplicate', label: 'Duplicate, LC 287', presets: dupPresets, build: (p) => dupModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
