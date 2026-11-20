import type { LessonDef } from '../types'
import { insertModel, insertPresets, mergeModel, mergePresets, roomsModel, roomsPresets, type IvModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'

const lesson: LessonDef<IvModel> = {
  slug: 'intervals',
  variants: [
    { key: 'merge', label: 'Merge intervals, LC 56', presets: mergePresets, build: mergeModel },
    { key: 'insert', label: 'Insert interval, LC 57', presets: insertPresets, build: insertModel },
    { key: 'rooms', label: 'Meeting rooms II, LC 253', presets: roomsPresets, build: roomsModel },
  ],
  Visual,
  why,
  pitfalls,
}

export default lesson
