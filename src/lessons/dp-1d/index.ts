import type { LessonDef } from '../types'
import { coinModel, coinPresets, lisModel, lisPresets, robberModel, robberPresets, type DPModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<DPModel> = {
  slug: 'dp-1d',
  variants: [
    { key: 'robber', label: 'Take or skip, LC 198', presets: robberPresets, inputLabel: 'HOUSES', build: (p) => robberModel(p) },
    { key: 'coins', label: 'Coin change, LC 322', presets: coinPresets, custom: { label: 'or type an amount (0 to 10)', min: 0, max: 10 }, build: coinModel },
    { key: 'lis', label: 'Longest increasing subsequence, LC 300', presets: lisPresets, inputLabel: 'SEQUENCE', build: (p) => lisModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
