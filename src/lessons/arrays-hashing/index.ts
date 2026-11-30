import type { LessonDef } from '../types'
import { anagramModel, anagramPresets, runModel, runPresets, twoSumModel, twoSumPresets, type AHModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<AHModel> = {
  slug: 'arrays-hashing',
  variants: [
    {
      key: 'two-sum', statement: 'Given an array `nums` and a `target`, return the indices of two different elements whose values add up to `target`, or an empty list if no such pair exists. Each element can be used once.', label: 'Seen map, LC 1', presets: twoSumPresets,
      custom: { label: 'or type a target (first input)', min: -10, max: 30 }, build: twoSumModel,
    },
    { key: 'anagrams', statement: 'Given a list of `words`, group together the words that are anagrams of each other (same letters, any order) and return the groups. Empty strings and repeated words are allowed.', label: 'Canonical key, LC 49', presets: anagramPresets, build: anagramModel },
    { key: 'run', statement: 'Given an unsorted array `nums`, return the length of the longest run of consecutive integers (such as 3, 4, 5) that all appear in it, in any order. Duplicates count once.', label: 'Set and run starts, LC 128', presets: runPresets, build: runModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
