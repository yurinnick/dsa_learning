import type { LessonDef } from '../types'
import { NIM_CUSTOM, nimModel, nimPresets, stoneModel, stonePresets } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef = {
  slug: 'game-theory',
  variants: [
    {
      key: 'nim', label: 'Win/lose memo search (the idea behind LC 292)', presets: nimPresets, inputLabel: 'GAME',
      custom: { label: 'or type n (take 1-3)', ...NIM_CUSTOM }, build: nimModel,
    },
    { key: 'stones', label: 'Score-difference DP (negamax), LC 486', presets: stonePresets, inputLabel: 'PILES', build: stoneModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
