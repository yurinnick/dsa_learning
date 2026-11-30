import type { LessonDef } from '../types'
import { bitModel, bitPresets, segModel, segPresets, type BitModel, type SegModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<SegModel | BitModel> = {
  slug: 'segment-fenwick',
  variants: [
    { key: 'segment', label: 'Segment tree, LC 307', presets: segPresets, build: (preset) => segModel(preset) },
    { key: 'fenwick', label: 'Fenwick tree: point update and prefix sum (the idea behind LC 307)', presets: bitPresets, build: (preset) => bitModel(preset) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
