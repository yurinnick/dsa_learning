import { describe, expect, it } from 'vitest'
import { popModel, singleModel, subsetModel } from './model'

const last = <T,>(a: T[]) => a[a.length - 1]

describe('popcount', () => {
  it('matches the brute force for every byte', () => {
    for (let x = 0; x <= 255; x++) {
      const m = popModel(-1, x)
      expect(m.verify.ok).toBe(true)
      const iterations = m.steps.filter((s) => s.line === 3).length
      expect(iterations).toBe(x.toString(2).split('1').length - 1)
    }
  })
  it('clamps custom input', () => {
    expect(popModel(-1, 999).problem).toContain('x = 255')
    expect(popModel(-1, -5).problem).toContain('x = 0')
  })
  it('names the power-of-two case', () => {
    expect(last(popModel(2, 0).steps).msg).toContain('power-of-two')
  })
  it('ends on the return line', () => {
    expect(last(popModel(0, 0).steps).line).toBe(5)
  })
})

describe('single number', () => {
  it('ends with res equal to the unique value', () => {
    expect(last(singleModel(0).steps).total).toBe(4)
    expect(last(singleModel(1).steps).total).toBe(7)
    expect(last(singleModel(2).steps).total).toBe(9)
  })
  it('is deterministic', () => {
    expect(singleModel(3).steps).toEqual(singleModel(3).steps)
  })
})

describe('subsets', () => {
  it('produces 2^n subsets for each n', () => {
    for (let n = 0; n <= 4; n++) {
      const m = subsetModel(-1, n)
      expect(m.verify.ok).toBe(true)
      expect(last(m.steps).out).toHaveLength(2 ** n)
    }
  })
  it('n = 0 yields only the empty subset', () => {
    expect(last(subsetModel(0, 0).steps).out).toEqual(['{}'])
  })
  it('clamps n', () => {
    expect(last(subsetModel(-1, 9).steps).out).toHaveLength(16)
  })
})
