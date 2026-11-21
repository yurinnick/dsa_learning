import type { LessonDef } from '../types'
import { buildModel, buildPresets, wildModel, wildPresets, type TrieModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<TrieModel> = {
  slug: 'trie',
  variants: [
    { key: 'build', label: 'Insert and search, LC 208', presets: buildPresets, inputLabel: 'WORDS', build: buildModel },
    { key: 'wild', label: 'Wildcard search, LC 211', presets: wildPresets, inputLabel: 'PATTERN', build: wildModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
