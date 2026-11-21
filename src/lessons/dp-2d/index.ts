import type { LessonDef } from '../types'
import { editModel, editPresets, lcsModel, lcsPresets, pathModel, pathPresets, type DpModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<DpModel> = {
  slug: 'dp-2d',
  variants: [
    { key: 'lcs', label: 'Two strings, LC 1143', presets: lcsPresets, build: lcsModel },
    { key: 'edit', label: 'Edit distance, LC 72', presets: editPresets, build: editModel },
    { key: 'path', label: 'Grid path, LC 64', presets: pathPresets, build: pathModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
