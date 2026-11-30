import type { LessonDef } from '../types'
import { NIM_CUSTOM, nimModel, nimPresets, stoneModel, stonePresets } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef = {
  slug: 'game-theory',
  variants: [
    {
      key: 'nim', statement: 'Two players alternate taking stones from a pile of `n`; a move removes one of the allowed counts (1 to 3 in LC 292, other sets in some presets). The player who cannot move loses. Does the player to move win with best play?', label: 'Win/lose memo search (the idea behind LC 292)', presets: nimPresets, inputLabel: 'GAME',
      custom: { label: 'or type n (take 1-3)', ...NIM_CUSTOM }, build: nimModel,
    },
    { key: 'stones', statement: 'Players 1 and 2 alternate, player 1 first, each taking the leftmost or rightmost pile from `piles` and adding it to their score. Return true if player 1 can finish with a score at least equal to player 2, assuming both play optimally.', label: 'Score-difference DP (negamax), LC 486', presets: stonePresets, inputLabel: 'PILES', build: stoneModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
