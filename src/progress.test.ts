import { describe, expect, it } from 'vitest'
import { parseResume } from './progress'

describe('parseResume', () => {
  it('accepts a position partway through a lesson', () => {
    expect(parseResume('{"slug":"binary-search","step":2,"total":6}')).toEqual({ slug: 'binary-search', step: 2, total: 6 })
  })
  it('ignores nothing-to-resume positions: the start and the end', () => {
    expect(parseResume('{"slug":"a","step":0,"total":6}')).toBeNull()
    expect(parseResume('{"slug":"a","step":5,"total":6}')).toBeNull()
  })
  it('ignores missing, corrupt and wrongly typed values', () => {
    expect(parseResume(null)).toBeNull()
    expect(parseResume('not json')).toBeNull()
    expect(parseResume('{"slug":3,"step":1,"total":6}')).toBeNull()
    expect(parseResume('{"slug":"a","step":"1","total":6}')).toBeNull()
  })
})
