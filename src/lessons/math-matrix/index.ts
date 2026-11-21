import type { LessonDef } from '../types'
import { rotateModel, rotatePresets, spiralModel, spiralPresets, zeroesModel, zeroesPresets, type MatrixModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<MatrixModel> = {
  slug: 'math-matrix',
  variants: [
    {
      key: 'rotate', label: 'Rotate image, LC 48', presets: rotatePresets, inputLabel: 'SIZE',
      custom: { label: 'or type n (1 to 6)', min: 1, max: 6 }, build: rotateModel,
    },
    {
      key: 'spiral', label: 'Spiral matrix, LC 54', presets: spiralPresets, inputLabel: 'SIZE',
      custom: { label: 'or type n for n x n (1 to 6)', min: 1, max: 6 }, build: spiralModel,
    },
    { key: 'zeroes', label: 'Set matrix zeroes, LC 73', presets: zeroesPresets, inputLabel: 'MATRIX', build: zeroesModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
