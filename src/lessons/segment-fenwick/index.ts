import type { LessonDef } from '../types'
import { bitModel, bitPresets, segModel, segPresets, type BitModel, type SegModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<SegModel | BitModel> = {
  slug: 'segment-fenwick',
  variants: [
    { key: 'segment', statement: 'Given an integer array `a`, answer two kinds of requests: `update(i, v)` sets `a[i]` to `v`, and `sum(l..r)` returns the sum of `a[l]` through `a[r]`, both ends included (as in LC 307, 0-indexed). Each preset runs one update, then one sum.', label: 'Segment tree, LC 307', presets: segPresets, build: (preset) => segModel(preset) },
    { key: 'fenwick', statement: 'Given an integer array `a` indexed from 1, support `add(i, d)`, which adds `d` to `a[i]`, and `sum(l..r)`, which returns the sum of `a[l]` through `a[r]` inclusive. This is the LC 307 task with an add instead of a set. Each preset runs one add, then one sum.', label: 'Fenwick tree: point update and prefix sum (the idea behind LC 307)', presets: bitPresets, build: (preset) => bitModel(preset) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
