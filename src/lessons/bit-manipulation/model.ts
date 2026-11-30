import type { BitState, BitSubset, BitWord } from '../../components/visuals/Bits'
import type { LessonModel, TraceStep } from '../types'
import { hintTracker } from '../hints'

export interface BitStep extends TraceStep {
  words: BitWord[]
  /** Mask-to-subset view (subsets variant only). */
  subset?: BitSubset
  /** Subsets collected so far, already formatted (subsets variant only). */
  out?: string[]
  /** Index into `BitModel.nums` that is being read (-1 = none). */
  at: number
  /** Value of the tracked counter or accumulator, for the stats tiles. */
  total: number
}

export interface BitModel extends LessonModel<BitStep> {
  /** Input array shown above the bits (single-number variant only). */
  nums: number[] | null
  /** Accessible name of the bit picture. */
  label: string
}

const mk = (o: Partial<BitStep> & Pick<BitStep, 'line' | 'msg' | 'words'>): BitStep => ({
  decision: false, answer: null, at: -1, total: 0, ...o,
})

const popcount = (v: number) => v.toString(2).split('1').length - 1
/** Index of the lowest set bit of a positive 31-bit value. */
const lowestBit = (v: number) => 31 - Math.clz32(v & -v)
const bitsOf = (v: number) => Array.from({ length: 8 }, (_, i) => i).filter((i) => (v >> i) & 1)
/** Rounds spec from a per-step phase table (steps outside a round map to undefined). */
const roundsFor = (labels: string[], todo: string[], phases: Map<BitStep, number>) => ({
  labels, todo, phase: (s: BitStep) => phases.get(s),
})
const phaseByLine = (steps: BitStep[], byLine: Record<number, number>) => {
  const m = new Map<BitStep, number>()
  steps.forEach((st, i) => { if (i > 0 && i < steps.length - 1) m.set(st, byLine[st.line]) })
  return m
}
const states = (idx: number[], s: BitState) => Object.fromEntries(idx.map((i) => [i, s]))

/* ---------- single number (LC 136) ---------- */

const SINGLES = [
  { nums: [4, 1, 2, 1, 2], label: '4 1 2 1 2' },
  { nums: [7], label: '7 (size 1)' },
  { nums: [0, 9, 0], label: '0 9 0 (zero pairs)' },
  { nums: [6, 3, 6, 9, 3, 5, 9], label: '6 3 6 9 3 5 9' },
]
export const singlePresets = SINGLES.map((s) => s.label)

const SINGLE_CODE = [
  'def single_number(nums):',
  '    res = 0',
  '    for x in nums:',
  '        res ^= x',
  '    return res',
]

/** Brute force: the one value whose occurrence count is 1. */
const onlyOnce = (nums: number[]) => nums.find((v) => nums.filter((w) => w === v).length === 1)

export function singleModel(preset: number): BitModel {
  const nums = SINGLES[Math.max(0, preset)].nums
  const steps: BitStep[] = []
  let res = 0
  const note = hintTracker([1])
  steps.push(mk({ line: 1, hints: note({ 1: 'res: 0' }), words: [{ name: 'res', value: 0 }], msg: 'res starts at 0, the identity for XOR: 0 ^ x = x.' }))
  nums.forEach((x, i) => {
    const lit = bitsOf(x)
    steps.push(mk({
      line: 2, at: i, total: res, hints: note({ 2: `x: ${x}` }, true),
      words: [{ name: 'res', value: res }, { name: `x = nums[${i}]`, value: x, states: states(lit, 'mask') }],
      msg: `Read nums[${i}] = ${x}. Its 1 bits will flip the same bits of res.`,
    }))
    const next = res ^ x
    const both = bitsOf(res & x)
    steps.push(mk({
      line: 3, at: i, total: next, hints: note({ 3: `res: ${next}` }),
      words: [
        { name: 'res', value: res, states: states(both, 'set') },
        { name: 'x', value: x, op: '^', states: states(both, 'set') },
        { name: 'res ^ x', value: next, result: true, states: states(lit, 'toggled') },
      ],
      msg: res === x && x !== 0
        ? `res and x are equal, so every 1 bit meets another 1 and turns back to 0: a pair cancelling.`
        : both.length
        ? `XOR flips the bits of res where x has a 1. Bits that were 1 in both turn back to 0, because each bit position cancels in pairs of 1s.`
        : `XOR flips the bits of res where x has a 1. No bit was already set in both, so nothing cancels this time.`,
    }))
    res = next
  })
  steps.push(mk({
    line: 4, at: nums.length - 1, total: res, hints: note({ 4: `return: ${res}` }), words: [{ name: 'res', value: res, states: states(bitsOf(res), 'answer') }],
    msg: `Every value that appears twice flipped the same bits twice and cancelled, in any order. What is left is ${res}.`,
  }))
  const expected = onlyOnce(nums)
  return {
    rounds: roundsFor(['READ', 'XOR'], ['', 'XOR it into res.'], phaseByLine(steps, { 2: 0, 3: 1 })),
    steps, code: SINGLE_CODE, fileName: 'single_number.py', nums, label: 'Running XOR',
    problem: `nums = [${nums.join(', ')}]  ->  the value that appears once`,
    status: (s) => ({ label: `res = ${s.total}`, invariant: 'res is the XOR of every number read so far.' }),
    stats: (k) => {
      const s = steps[k]
      return [
        { label: 'Read', value: `${s.line === 2 ? s.at : s.at + 1} / ${nums.length}` },
        { label: 'res', value: String(s.total) },
        { label: 'Bits set in res', value: String(popcount(s.total)) },
      ]
    },
    legend: [
      { label: 'Bit of x (will flip)', kind: 'dashed' },
      { label: 'Flipped', kind: 'hot' },
      { label: 'Both 1 (cancels)', kind: 'soft' },
      { label: 'Answer', kind: 'answer' },
    ],
    verify: {
      ok: res === expected,
      text: res === expected ? `Matches the single value found by counting occurrences (${expected}).` : `Expected ${expected}, traced ${res}.`,
      note: 'Brute force: for each value, count how often it occurs and keep the one that occurs exactly once.',
    },
  }
}

/* ---------- Brian Kernighan popcount (LC 191, LC 231) ---------- */

const POP = [
  { v: 172, l: '172 = 10101100' },
  { v: 0, l: '0 (no bits)' },
  { v: 64, l: '64 (power of two)' },
  { v: 255, l: '255 (all ones)' },
]
export const popPresets = POP.map((p) => p.l)

const POP_PREAMBLE = [
  '# Python ints never overflow, and a negative one has endless leading 1 bits,',
  '# so x &= x - 1 would never reach 0. Masking to 32 bits makes it stop.',
]

const POP_CODE = [
  'def popcount(x):',
  '    c, x = 0, x & 0xFFFFFFFF',
  '    while x:',
  '        x &= x - 1',
  '        c += 1',
  '    return c',
]

export function popModel(preset: number, custom: number): BitModel {
  const start = preset >= 0 ? POP[preset].v : Math.min(255, Math.max(0, Math.trunc(custom)))
  const steps: BitStep[] = []
  let x = start
  let c = 0
  const note = hintTracker([1])
  steps.push(mk({ line: 1, hints: note({ 1: 'c: 0' }), words: [{ name: 'x', value: x }], msg: `Count the 1 bits of ${x}. c = 0 so far (x is also masked to 32 bits, which changes nothing for 0 to 255); the loop will run once per 1 bit, not once per bit position.` }))
  while (x) {
    const low = lowestBit(x)
    steps.push(mk({ line: 2, total: c, hints: note({ 2: `x: ${x} -> True` }, true), words: [{ name: 'x', value: x }], msg: `x = ${x} is not 0, so at least one 1 bit is left. Enter the loop.` }))
    const next = x & (x - 1)
    steps.push(mk({
      line: 3, total: c, hints: note({ 3: `x: ${next}` }),
      words: [
        { name: 'x', value: x, states: { [low]: 'set' } },
        { name: 'x - 1', value: x - 1, op: '&', states: states(Array.from({ length: low + 1 }, (_, i) => i), 'toggled') },
        { name: 'x & (x - 1)', value: next, result: true, states: { [low]: 'cleared' } },
      ],
      msg: `Subtracting 1 borrows through the trailing zeros and flips the lowest 1 (bit ${low}) to 0, turning the zeros below it into 1s. AND with x keeps only the bits above, so exactly bit ${low} is cleared.`,
    }))
    x = next
    c++
    steps.push(mk({ line: 4, total: c, hints: note({ 4: `c: ${c}` }), words: [{ name: 'x', value: x }], msg: `One 1 bit removed, so c = ${c}. ${x ? `x = ${x} still has 1 bits.` : 'x is now 0.'}` }))
  }
  steps.push(mk({ line: 2, total: c, hints: note({ 2: 'x: 0 -> False' }, true), words: [{ name: 'x', value: 0 }], msg: 'x is 0, so no 1 bits are left. Leave the loop.' }))
  steps.push(mk({
    line: 5, total: c, hints: note({ 5: `return: ${c}` }), words: [{ name: 'x', value: 0 }],
    msg: c === 1
      ? `Return 1. A single pass means ${start} has exactly one 1 bit, which is the power-of-two test: n > 0 and n & (n - 1) == 0.`
      : `Return ${c}: the loop ran ${c} times, once per 1 bit in ${start}.`,
  }))
  const expected = popcount(start)
  const phases = new Map<BitStep, number>()
  steps.forEach((st, i) => { if (i > 0 && i < steps.length - 1) phases.set(st, st.line - 2) })
  return {
    rounds: roundsFor(['CHECK', 'CLEAR', 'COUNT'], ['', 'Clear the lowest 1 bit.', 'Add one to the count.'], phases),
    steps, code: POP_CODE, preamble: POP_PREAMBLE, fileName: 'popcount.py', nums: null, label: 'Clearing the lowest set bit',
    problem: `x = ${start}  ->  number of 1 bits`,
    status: (s) => ({ label: `c = ${s.total}`, invariant: 'c counts the 1 bits already cleared from x.' }),
    stats: (k) => {
      const s = steps[k]
      const val = s.words[0].value
      return [
        { label: 'x', value: String(val) },
        { label: 'c (cleared)', value: String(s.total) },
        { label: 'Loops left', value: String(popcount(val)) },
      ]
    },
    legend: [
      { label: 'Lowest 1 bit', kind: 'soft' },
      { label: 'Borrow flips', kind: 'hot' },
      { label: 'Cleared', kind: 'dim' },
    ],
    verify: {
      ok: c === expected,
      text: c === expected ? `Matches counting the 1 characters of ${start.toString(2)} (${expected}).` : `Expected ${expected}, traced ${c}.`,
      note: 'Brute force: write x in binary with toString(2) and count the "1" characters.',
    },
  }
}

/* ---------- subsets via masks (LC 78) ---------- */

const LETTERS = ['a', 'b', 'c', 'd']
export const subsetPresets = ['n = 0 (empty)', 'n = 1', 'n = 3', 'n = 4']
const SUBSET_SIZES = [0, 1, 3, 4]

const SUBSET_CODE = [
  'def subsets(a):',
  '    n = len(a)',
  '    out = []',
  '    for mask in range(1 << n):',
  '        cur = [a[i] for i in range(n) if mask >> i & 1]',
  '        out.append(cur)',
  '    return out',
]

const fmt = (items: string[]) => `{${items.join(', ')}}`

/** Brute force: include or exclude each element recursively, no bit tricks. */
function recurse(items: string[]): string[][] {
  if (!items.length) return [[]]
  const rest = recurse(items.slice(1))
  return [...rest, ...rest.map((s) => [items[0], ...s])]
}

export function subsetModel(preset: number, custom: number): BitModel {
  const n = preset >= 0 ? SUBSET_SIZES[preset] : Math.min(4, Math.max(0, Math.trunc(custom)))
  const items = LETTERS.slice(0, n)
  const steps: BitStep[] = []
  const out: string[] = []
  const found: string[][] = []
  const total = 1 << n
  const shape = (mask: number): BitWord['states'] => ({
    ...states(Array.from({ length: n }, (_, i) => i), 'mask'),
    ...states(bitsOf(mask), 'set'),
  })
  const note = hintTracker([1])
  steps.push(mk({ line: 1, hints: note({ 1: `n: ${n}` }), words: [{ name: 'mask', value: 0, states: shape(0) }], subset: { items, mask: 0 }, out: [], msg: `n = ${n} items, so n bits give 2^${n} = ${total} masks. Each mask is one choice of in or out per item.` }))
  for (let mask = 0; mask < total; mask++) {
    const picked = items.filter((_, i) => (mask >> i) & 1)
    const words = [{ name: 'mask', value: mask, states: shape(mask) }]
    steps.push(mk({ line: 3, total: found.length, hints: note({ 3: `mask: ${mask}` }, true), words, subset: { items, mask: 0 }, out: [...out], msg: `mask = ${mask}. Bit i decides whether a[i] is in: 1 means in, 0 means out. Dashed cells are the n real positions. The Subset chips update on the next step.` }))
    steps.push(mk({ line: 4, total: found.length, hints: note({ 4: `cur: [${picked.map((p) => `'${p}'`).join(', ')}]` }), words, subset: { items, mask }, out: [...out], msg: `Keep a[i] where bit i is 1: ${picked.length ? fmt(picked) : 'nothing, so the empty subset'}.` }))
    found.push(picked)
    out.push(fmt(picked))
    steps.push(mk({ line: 5, total: found.length, hints: note({ 5: `out: ${found.length} subsets` }), words, subset: { items, mask }, out: [...out], msg: `Append it. ${found.length} of ${total} subsets collected.` }))
  }
  steps.push(mk({ line: 6, total: found.length, hints: note({ 6: `return: ${total} subsets` }), words: [{ name: 'mask', value: total - 1, states: shape(total - 1) }], subset: { items, mask: total - 1 }, out: [...out], msg: `Return ${total} subsets. Counting 0 to 2^n - 1 visits every pattern of bits exactly once, so no subset is missed or repeated.` }))
  const key = (s: string[][]) => s.map((x) => x.join('')).sort().join('|')
  const ok = key(found) === key(recurse(items))
  const phases = new Map<BitStep, number>()
  steps.forEach((st, i) => { if (i > 0 && i < steps.length - 1) phases.set(st, st.line - 3) })
  return {
    rounds: roundsFor(['MASK', 'PICK', 'APPEND'], ['', 'Keep the items whose bit is 1.', 'Add the subset to out.'], phases),
    steps, code: SUBSET_CODE, fileName: 'subsets.py', nums: null, label: 'Mask counting up',
    problem: `a = [${items.join(', ')}]  ->  all ${total} subsets`,
    status: (s) => ({ label: `${s.total} of ${total} subsets`, invariant: 'Every mask below the current one has been turned into a subset.' }),
    stats: (k) => {
      const s = steps[k]
      return [
        { label: 'mask', value: String(s.words[0].value) },
        { label: 'Subsets collected', value: String(s.total) },
        { label: 'Total 2^n', value: String(total) },
      ]
    },
    legend: [
      { label: 'Bit is 1 (item in)', kind: 'soft' },
      { label: 'Bit is 0 (item out)', kind: 'dashed' },
    ],
    verify: {
      ok,
      text: ok ? `Matches the recursive enumeration: the same ${total} subsets.` : 'Subsets differ from the recursive enumeration.',
      note: 'Brute force: recursively choose to include or exclude each element, then compare the two collections ignoring order.',
    },
  }
}
