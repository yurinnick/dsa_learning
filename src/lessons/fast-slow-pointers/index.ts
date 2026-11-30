import type { LessonDef } from '../types'
import { cycleModel, cyclePresets, dupModel, dupPresets, middleModel, middlePresets, type FSModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<FSModel> = {
  slug: 'fast-slow-pointers',
  variants: [
    {
      key: 'cycle', label: 'Cycle start, LC 141/142',
      statement: 'Given the head of a linked list, decide whether it has a cycle. If it does, return the node where the cycle begins; if it does not (or the list is empty), report that there is no cycle.', presets: cyclePresets,
      custom: { label: 'or type the entry node (0 to 6)', min: 0, max: 6 }, build: cycleModel,
    },
    {
      key: 'middle', label: 'Middle, LC 876',
      statement: 'Given the head of a singly linked list, return its middle node. If the list has two middle nodes, return the second one.', presets: middlePresets,
      custom: { label: 'or type a length (1 to 8)', min: 1, max: 8 }, build: middleModel,
    },
    { key: 'duplicate', label: 'Duplicate, LC 287',
      statement: 'Given an array `nums` of n + 1 integers, each between 1 and n, exactly one value repeats. Return the repeated number without modifying the array.', presets: dupPresets, build: (p) => dupModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
