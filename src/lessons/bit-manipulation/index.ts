import type { LessonDef } from '../types'
import { popModel, popPresets, singleModel, singlePresets, subsetModel, subsetPresets, type BitModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<BitModel> = {
  slug: 'bit-manipulation',
  variants: [
    { key: 'single', statement: 'Given `nums` in which every value appears twice except one, return the value that appears only once.', label: 'Single Number, LC 136', presets: singlePresets, build: (p) => singleModel(p) },
    {
      key: 'popcount', statement: 'Given a non-negative integer `x`, return the number of 1 bits in its binary representation.', label: 'Count 1 bits, LC 191', presets: popPresets,
      custom: { label: 'or type x (0 to 255)', min: 0, max: 255 }, build: popModel,
    },
    {
      key: 'subsets', statement: 'Given a list `a` of n distinct items, return all 2^n subsets, including the empty subset and the whole list. The technique picks n and uses the letters a, b, c, d for the items.', label: 'Subsets, LC 78', presets: subsetPresets,
      custom: { label: 'or type n (0 to 4)', min: 0, max: 4 }, build: subsetModel,
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
