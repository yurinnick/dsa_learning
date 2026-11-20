import type { LessonDef } from '../types'
import { anagramModel, anagramPresets, runModel, runPresets, twoSumModel, twoSumPresets, type AHModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'

const lesson: LessonDef<AHModel> = {
  slug: 'arrays-hashing',
  variants: [
    {
      key: 'two-sum', label: 'Seen map, LC 1', presets: twoSumPresets,
      custom: { label: 'or type a target (first input)', min: -10, max: 30 }, build: twoSumModel,
    },
    { key: 'anagrams', label: 'Canonical key, LC 49', presets: anagramPresets, build: anagramModel },
    { key: 'run', label: 'Set and run starts, LC 128', presets: runPresets, build: runModel },
  ],
  Visual,
  why,
  pitfalls,
}

export default lesson
