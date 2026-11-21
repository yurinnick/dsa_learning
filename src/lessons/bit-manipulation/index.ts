import type { LessonDef } from '../types'
import { popModel, popPresets, singleModel, singlePresets, subsetModel, subsetPresets, type BitModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<BitModel> = {
  slug: 'bit-manipulation',
  variants: [
    { key: 'single', label: 'Single Number, LC 136', presets: singlePresets, build: (p) => singleModel(p) },
    {
      key: 'popcount', label: 'Count 1 bits, LC 191', presets: popPresets,
      custom: { label: 'or type x (0 to 255)', min: 0, max: 255 }, build: popModel,
    },
    {
      key: 'subsets', label: 'Subsets, LC 78', presets: subsetPresets,
      custom: { label: 'or type n (0 to 4)', min: 0, max: 4 }, build: subsetModel,
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
