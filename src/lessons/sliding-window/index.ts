import type { LessonDef } from '../types'
import { fixedModel, fixedPresets, minWindowModel, minWindowPresets, uniqueModel, uniquePresets, type SWModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<SWModel> = {
  slug: 'sliding-window',
  variants: [
    {
      key: 'fixed', statement: 'Given an array `a` (it may contain negatives) and a window size `k`, return the largest sum of any `k` consecutive numbers. This is a related exercise, not a numbered LeetCode problem.', label: 'Fixed window, max sum of k', presets: fixedPresets,
      custom: { label: 'or type k (1 to 8)', min: 1, max: 8 }, build: fixedModel,
    },
    { key: 'unique', statement: 'Given a string `s`, return the length of the longest substring (a contiguous piece) in which no character appears twice.', label: 'No repeats, LC 3', presets: uniquePresets, build: uniqueModel },
    { key: 'minwin', statement: 'Given strings `s` and `t`, find the shortest substring of `s` that contains every character of `t`, counting repeats. Return that substring, or an empty string if no substring works.', label: 'Min window, LC 76', presets: minWindowPresets, build: minWindowModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
