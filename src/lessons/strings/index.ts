import type { LessonDef } from '../types'
import { repeatModel, repeatPresets, rkModel, rkPresets, searchModel, searchPresets, type StrModel } from './model'
import Visual, { Work } from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<StrModel> = {
  slug: 'strings',
  variants: [
    { key: 'kmp', statement: 'Given a text `s` and a pattern `p`, return the index of the first place where `p` occurs in `s` as a contiguous substring, or -1 if it does not occur.', label: 'KMP search, LC 28', presets: searchPresets, build: searchModel },
    { key: 'period', statement: 'Given a string `s`, return true if it can be built by repeating one shorter substring two or more times (for example `abab`), otherwise false.', label: 'Failure table, LC 459', presets: repeatPresets, inputLabel: 'STRING', build: repeatModel },
    { key: 'rk', statement: 'Given a text `s` and a pattern `p`, return the index of the first place where `p` occurs in `s`, or -1 if it does not occur. This is the LC 28 task.', label: 'Rolling hash', presets: rkPresets, build: rkModel },
  ],
  Visual,
  explainer,
  extra: Work,
  why,
  pitfalls,
}

export default lesson
