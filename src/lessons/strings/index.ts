import type { LessonDef } from '../types'
import { repeatModel, repeatPresets, rkModel, rkPresets, searchModel, searchPresets, type StrModel } from './model'
import Visual, { Work } from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<StrModel> = {
  slug: 'strings',
  variants: [
    { key: 'kmp', label: 'KMP search, LC 28', presets: searchPresets, build: searchModel },
    { key: 'period', label: 'Failure table, LC 459', presets: repeatPresets, inputLabel: 'STRING', build: repeatModel },
    { key: 'rk', label: 'Rolling hash', presets: rkPresets, build: rkModel },
  ],
  Visual,
  explainer,
  extra: Work,
  why,
  pitfalls,
}

export default lesson
