import type { LessonDef } from '../types'
import { rotateModel, rotatePresets, spiralModel, spiralPresets, zeroesModel, zeroesPresets, type MatrixModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<MatrixModel> = {
  slug: 'math-matrix',
  variants: [
    {
      key: 'rotate', statement: 'Given an n x n matrix `m`, rotate the image 90 degrees clockwise, in place, and return the rotated matrix. The technique fills the matrix with 1, 2, 3, ... row by row.', label: 'Rotate image, LC 48', presets: rotatePresets, inputLabel: 'SIZE',
      custom: { label: 'or type n (1 to 6)', min: 1, max: 6 }, build: rotateModel,
    },
    {
      key: 'spiral', statement: 'Given a matrix `m`, return all its elements in spiral order: across the top row, down the right column, back along the bottom row, up the left column, then inward. The technique fills an n x n matrix with 1, 2, 3, ... row by row.', label: 'Spiral matrix, LC 54', presets: spiralPresets, inputLabel: 'SIZE',
      custom: { label: 'or type n for n x n (1 to 6)', min: 1, max: 6 }, build: spiralModel,
    },
    { key: 'zeroes', statement: 'Given a matrix `m`, if an element is 0, set its entire row and column to 0. Return the changed matrix, and do not let newly written zeros cause more zeroing.', label: 'Set matrix zeroes, LC 73', presets: zeroesPresets, inputLabel: 'MATRIX', build: zeroesModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
