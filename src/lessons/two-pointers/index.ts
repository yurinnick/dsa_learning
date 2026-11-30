import type { LessonDef } from '../types'
import { sumModel, sumPresets, tripleModel, triplePresets, waterModel, waterPresets, type TPModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<TPModel> = {
  slug: 'two-pointers',
  variants: [
    { key: 'sum', statement: 'Given a sorted array `a` and a `target`, find two different elements that add up to `target` and return their indices as `[l, r]`, or an empty list if there is none. Unlike LC 167, indices here start at 0.', label: 'Two Sum II, LC 167', presets: sumPresets, build: sumModel },
    { key: 'triple', statement: 'Given an array `nums`, return all distinct triples of values that add up to 0, with no triple listed twice even if the array has repeated numbers. Return an empty list if there are none.', label: '3Sum, LC 15', presets: triplePresets, build: tripleModel },
    { key: 'water', statement: 'Given wall heights `heights`, pick two walls to form a container with the x-axis. Its water area is the distance between the walls times the shorter wall. Return the largest area any pair can hold.', label: 'Most Water, LC 11', presets: waterPresets, build: waterModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
