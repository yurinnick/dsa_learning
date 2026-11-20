import { describe, expect, it } from 'vitest'
import { classifyLinks, summarize, type LLList } from './linkedListModel'

const cyc: LLList[] = [{ nodes: [
  { id: 'a', val: 1, next: 'b' }, { id: 'b', val: 2, next: 'c' }, { id: 'c', val: 3, next: 'b' },
] }]

describe('classifyLinks', () => {
  it('detects adjacent, back-edge and null', () => {
    const m = classifyLinks(cyc)
    expect(m.get('a')?.kind).toBe('adjacent')
    expect(m.get('c')).toEqual({ kind: 'back', to: 'b' })
    const m2 = classifyLinks([{ nodes: [{ id: 'x', val: 1, next: null }] }])
    expect(m2.get('x')?.kind).toBe('null')
  })
  it('treats skips and cross-list links as jumps', () => {
    const m = classifyLinks([
      { nodes: [{ id: 'a', val: 1, next: 'c' }, { id: 'b', val: 2 }, { id: 'c', val: 3 }] },
      { nodes: [{ id: 'd', val: 4, next: 'a' }] },
    ])
    expect(m.get('a')).toEqual({ kind: 'jump', to: 'c' })
    expect(m.get('d')?.kind).toBe('jump')
  })
})

describe('summarize', () => {
  it('lists values, cycle and pointers', () => {
    const s = summarize(cyc, [{ name: 'slow', at: 'b' }, { name: 'fast', at: null }], false)
    expect(s).toContain('Singly linked')
    expect(s).toContain('3 then back to b')
    expect(s).toContain('slow at 2')
    expect(s).toContain('fast at null')
  })
})
