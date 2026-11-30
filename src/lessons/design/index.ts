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
    { key: 'lru', statement: 'Design a cache with a fixed `capacity`. `get(key)` returns the value, or -1 if the key is absent, and `put(key, value)` stores or updates a pair. Both count as a use, and when `put` overflows the capacity the least recently used key is removed.', label: 'LRU cache: map + linked list', presets: lruPresets.map((p) => p.label), build: (i) => buildLru(lruPresets[Math.max(i, 0)].cap, lruPresets[Math.max(i, 0)].ops) },
    { key: 'minstack', statement: 'Design a stack with `push(x)`, `pop()`, `top()` and `getMin()`, where `getMin()` returns the smallest value currently on the stack. Every call must be answered without scanning the whole stack.', label: 'Min stack: pairs', presets: minPresets.map((p) => p.label), build: (i) => buildMinStack(minPresets[Math.max(i, 0)].ops) },
    { key: 'randset', statement: 'Design a set of integers with `insert(v)`, which returns true only if `v` was absent, `remove(v)`, which returns true only if `v` was present, and `getRandom()`, which returns a current member with equal probability. Each call should be quick.', label: 'Random set: map + array', presets: setPresets.map((p) => p.label), build: (i) => buildRandomSet(setPresets[Math.max(i, 0)].ops) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
