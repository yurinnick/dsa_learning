import type { LessonDef } from '../types'
import { editModel, editPresets, lcsModel, lcsPresets, pathModel, pathPresets, type DpModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<DpModel> = {
  slug: 'dp-2d',
  variants: [
    { key: 'lcs', statement: 'Given two strings `a` and `b`, return the length of their longest common subsequence: letters in the same order in both, not necessarily adjacent. Return 0 if they share none.', label: 'Two strings, LC 1143', presets: lcsPresets, build: lcsModel },
    { key: 'edit', statement: 'Given two strings `a` and `b`, return the fewest single-letter edits (insert, delete or replace) that turn `a` into `b`.', label: 'Edit distance, LC 72', presets: editPresets, build: editModel },
    { key: 'path', statement: 'Given a grid of non-negative costs, move only right or down from the top-left cell to the bottom-right cell. Return the smallest possible sum of the costs on the path, including both ends.', label: 'Grid path, LC 64', presets: pathPresets, build: pathModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
