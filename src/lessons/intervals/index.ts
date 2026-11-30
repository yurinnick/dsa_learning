import type { LessonDef } from '../types'
import { insertModel, insertPresets, mergeModel, mergePresets, roomsModel, roomsPresets, type IvModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<IvModel> = {
  slug: 'intervals',
  variants: [
    { key: 'merge', statement: 'Given a list of `intervals`, in any order, merge all overlapping intervals and return the list of disjoint intervals that covers the same points. Intervals that touch at an endpoint overlap.', label: 'Merge intervals, LC 56', presets: mergePresets, build: mergeModel },
    { key: 'insert', statement: 'Given sorted, non-overlapping `intervals` and a `new` interval, insert it so the list stays sorted and non-overlapping, merging anything it overlaps. Return the resulting list. Touching intervals overlap.', label: 'Insert interval, LC 57', presets: insertPresets, build: insertModel },
    { key: 'rooms', statement: 'Given a list of meeting `intervals` as [start, end], find the minimum number of rooms needed so that no two overlapping meetings share a room. A meeting that starts exactly when another ends can reuse its room.', label: 'Meeting rooms II, LC 253', presets: roomsPresets, build: roomsModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
