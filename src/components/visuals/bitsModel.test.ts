import { describe, expect, it } from 'vitest'
import { bitIndexAt, chosenItems, describeWord, groupStart, setBitIndices, toBits, unsignedValue } from './bitsModel'

describe('bitsModel', () => {
  it('toBits is MSB first and fixed width', () => {
    expect(toBits(10, 8).join('')).toBe('00001010')
    expect(toBits(-1, 8).join('')).toBe('11111111')
    expect(toBits(2 ** 31, 32)[0]).toBe(1)
    expect(toBits(5, 16)).toHaveLength(16)
  })
  it('indexes and groups', () => {
    expect(bitIndexAt(0, 8)).toBe(7)
    expect(bitIndexAt(7, 8)).toBe(0)
    expect([0, 3, 4, 8].map(groupStart)).toEqual([false, false, true, true])
  })
  it('unsigned value', () => {
    expect(unsignedValue(-1, 32)).toBe(4294967295)
    expect(unsignedValue(-1, 8)).toBe(255)
  })
  it('subset by mask', () => {
    expect(chosenItems(0b101, ['a', 'b', 'c'])).toEqual(['a', 'c'])
    expect(chosenItems(0, ['a'])).toEqual([])
  })
  it('set bit indices', () => {
    expect(setBitIndices(0b1010, 8)).toEqual([1, 3])
  })
  it('describeWord lists flagged bits high to low', () => {
    expect(describeWord('x', 10, 8, { 1: 'toggled', 3: 'set', 0: 'plain' })).toBe('x 00001010 = 10, bit 3 set, bit 1 toggled')
  })
})
