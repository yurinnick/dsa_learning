import type { LessonDef } from '../types'
import { buildMst, presetLabels, type Algo, type MstModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const variant = (key: Algo, label: string) => ({
  key, label, presets: presetLabels, inputLabel: 'GRAPH', build: (preset: number) => buildMst(key, preset),
})

const lesson: LessonDef<MstModel> = {
  slug: 'minimum-spanning-tree',
  variants: [variant('kruskal', 'Kruskal: sort edges, union-find'), variant('prim', 'Prim: grow a tree with a heap')],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
