import type { LessonDef } from '../types'
import { buildModel, buildPresets, wildModel, wildPresets, type TrieModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<TrieModel> = {
  slug: 'trie',
  variants: [
    { key: 'build',
      statement: 'Run the listed operations in order on an initially empty set of words: `insert(word)` stores a word, `search(word)` is true only if that exact word was inserted, and `startsWith(prefix)` is true if any inserted word begins with the prefix.', label: 'Insert and search, LC 208', presets: buildPresets, inputLabel: 'WORDS', build: buildModel },
    { key: 'wild',
      statement: 'The dictionary holds `bad`, `bat`, `dad` and `mad`. Given a pattern in which `.` stands for any single letter, return true if some dictionary word matches the whole pattern, otherwise false.', label: 'Wildcard search, LC 211', presets: wildPresets, inputLabel: 'PATTERN', build: wildModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
