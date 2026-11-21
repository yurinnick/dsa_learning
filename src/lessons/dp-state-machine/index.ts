import type { LessonDef } from '../types'
import { cooldownModel, cooldownPresets, twoPresets, twoTransactionsModel, type SMModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<SMModel> = {
  slug: 'dp-state-machine',
  variants: [
    { key: 'cooldown', label: 'With cooldown, LC 309', presets: cooldownPresets, inputLabel: 'PRICES', build: cooldownModel },
    { key: 'two', label: 'At most 2 transactions, LC 123', presets: twoPresets, inputLabel: 'PRICES', build: twoTransactionsModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
