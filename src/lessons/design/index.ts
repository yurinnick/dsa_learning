import type { LessonDef } from '../types'
import type { DModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'
import { buildLru, lruPresets } from './lru'
import { buildMinStack, minPresets } from './minStack'
import { buildRandomSet, setPresets } from './randomSet'

const lesson: LessonDef<DModel> = {
  slug: 'design',
  variants: [
    { key: 'lru', label: 'LRU cache: map + linked list', presets: lruPresets.map((p) => p.label), build: (i) => buildLru(lruPresets[Math.max(i, 0)].cap, lruPresets[Math.max(i, 0)].ops) },
    { key: 'minstack', label: 'Min stack: pairs', presets: minPresets.map((p) => p.label), build: (i) => buildMinStack(minPresets[Math.max(i, 0)].ops) },
    { key: 'randset', label: 'Random set: map + array', presets: setPresets.map((p) => p.label), build: (i) => buildRandomSet(setPresets[Math.max(i, 0)].ops) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
