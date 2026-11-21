import { describe, expect, it } from 'vitest'
import { bruteRooms, bruteUnion, insertModel, insertTrace, mergeModel, mergeTrace, roomsModel, roomsTrace, type Pair } from './model'

const lastResult = (m: { steps: { result: { text: string }[] }[] }) => m.steps[m.steps.length - 1].result.map((r) => r.text)

describe('intervals presets', () => {
  it('merge: closed ranges join when touching and keep the larger end for nested ones', () => {
    expect(lastResult(mergeModel(1))).toEqual(['[1, 5]', '[6, 8]'])
    expect(lastResult(mergeModel(0))).toEqual(['[1, 7]', '[8, 11]'])
    expect(lastResult(mergeModel(3))).toEqual([])
  })
  it('insert: gap, swallow-all and empty cases', () => {
    expect(lastResult(insertModel(0))).toEqual(['[1, 2]', '[3, 10]', '[12, 13]'])
    expect(lastResult(insertModel(1))).toEqual(['[1, 2]', '[3, 4]', '[5, 6]', '[8, 9]'])
    expect(lastResult(insertModel(2))).toEqual(['[1, 8]'])
    expect(lastResult(insertModel(3))).toEqual(['[4, 6]'])
  })
  it('rooms: back-to-back meetings need one room, overlapping ones three', () => {
    expect(lastResult(roomsModel(1))).toEqual(['best = 1'])
    expect(lastResult(roomsModel(0))).toEqual(['best = 3'])
    expect(lastResult(roomsModel(3))).toEqual(['best = 0'])
  })
})

describe('brute force helpers', () => {
  it('bruteUnion distinguishes touching from separated', () => {
    expect(bruteUnion([[1, 2], [3, 4]])).toEqual([[1, 2], [3, 4]])
    expect(bruteUnion([[1, 4], [4, 5]])).toEqual([[1, 5]])
  })
  it('bruteRooms is half-open', () => expect(bruteRooms([[1, 3], [3, 5]])).toBe(1))
})

describe('seeded fuzz against the brute force', () => {
  let seed = 12345
  const rnd = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
  const randomPairs = (): Pair[] =>
    Array.from({ length: rnd(8) }, () => { const s = rnd(10); return [s, s + 1 + rnd(4)] })

  it('merge and rooms agree on random inputs', () => {
    for (let t = 0; t < 300; t++) {
      const ps = randomPairs()
      expect(mergeTrace(ps).verify.ok, JSON.stringify(ps)).toBe(true)
      expect(roomsTrace(ps).verify.ok, JSON.stringify(ps)).toBe(true)
    }
  })
  it('insert agrees on random sorted, disjoint lists', () => {
    for (let t = 0; t < 300; t++) {
      const list: Pair[] = []
      let x = rnd(3)
      for (let k = rnd(6); k > 0; k--) { const e = x + 1 + rnd(3); list.push([x, e]); x = e + 1 + rnd(3) }
      const s = rnd(14)
      const add: Pair = [s, s + rnd(6)]
      expect(insertTrace(list, add).verify.ok, JSON.stringify([list, add])).toBe(true)
    }
  })
})

describe('hints and rounds', () => {
  const hintAt = (m: { steps: { line: number; hints?: Record<number, string> }[] }, k: number) => m.steps[k].hints?.[m.steps[k].line]
  it('merge: compare and extend hints', () => {
    const m = mergeModel(0)
    expect(m.steps[3].line).toBe(5)
    expect(hintAt(m, 3)).toBe('2 <= 3: True')
    expect(m.steps[3].hints?.[4]).toBe('s, e: 2, 6')
    expect(m.steps[4].line).toBe(6)
    expect(hintAt(m, 4)).toBe('out[-1][1]: 6')
  })
  it('merge: hints reset between rounds but keep the sort note', () => {
    const m = mergeModel(0)
    expect(m.steps[2].hints?.[2]).toBe('sorted: B, C, E, A, D')
    expect(m.steps[5].hints?.[6]).toBeUndefined()
    expect(m.steps[5].hints?.[2]).toBe('sorted: B, C, E, A, D')
  })
  it('insert: phase-1 test hint', () => {
    const m = insertModel(0)
    expect(hintAt(m, 1)).toBe('2 < 4: True')
    expect(hintAt(m, 2)).toBe('i: 1, len(out): 1')
  })
  it('rooms: sweep hint', () => {
    const m = roomsModel(0)
    expect(m.steps[3].line).toBe(7)
    expect(hintAt(m, 3)).toBe('rooms: 0 -> 1')
    expect(m.steps[3].hints?.[6]).toBe('t, d: 0, +1')
  })
  it('rounds: phases of the first two merge rounds', () => {
    const m = mergeModel(0)
    const ph = m.steps.map((s) => m.rounds!.phase(s))
    expect(ph.slice(3, 7)).toEqual([0, 1, 0, 1])
  })
})
