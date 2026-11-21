import type { LessonDef } from '../types'
import { sumModel, sumPresets, tripleModel, triplePresets, waterModel, waterPresets, type TPModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<TPModel> = {
  slug: 'two-pointers',
  variants: [
    { key: 'sum', label: 'Two Sum II, LC 167', presets: sumPresets, build: sumModel },
    { key: 'triple', label: '3Sum, LC 15', presets: triplePresets, build: tripleModel },
    { key: 'water', label: 'Most Water, LC 11', presets: waterPresets, build: waterModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
