import type { LessonDef } from '../types'
import { cooldownModel, cooldownPresets, twoPresets, twoTransactionsModel, type SMModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<SMModel> = {
  slug: 'dp-state-machine',
  variants: [
    { key: 'cooldown', statement: 'Given daily stock `prices`, you may buy and sell as often as you like, holding at most one share. After selling you must wait one day before buying again. Return the maximum profit.', label: 'With cooldown, LC 309', presets: cooldownPresets, inputLabel: 'PRICES', build: cooldownModel },
    { key: 'two', statement: 'Given daily stock `prices`, you may complete at most two buy-then-sell transactions, and must sell before buying again. Return the maximum profit, or 0 if no profit is possible.', label: 'At most 2 transactions, LC 123', presets: twoPresets, inputLabel: 'PRICES', build: twoTransactionsModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
