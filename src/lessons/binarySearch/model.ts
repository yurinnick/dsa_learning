export type BSKind = 'init' | 'mid' | 'compare' | 'compute' | 'found' | 'right' | 'left' | 'missing' | 'ok' | 'no' | 'done'

export interface WorkItem { text: string }

export interface BSStep {
  lo: number
  hi: number
  mid: number
  line: number
  kind: BSKind
  msg: string
  decision: boolean
  answer: string | null
  tag: string
  prompt: string
  work: WorkItem[] | null
  workText: string
}

export interface Option { k: string; label: string }

export interface BSModel {
  vals: string[]
  showIndex: boolean
  steps: BSStep[]
  presetLabels: string[]
  problem: string
  fileName: string
  statA: string
  statB: string
  invariant: string
  linear: string
  brute: string
  ok: boolean
  options: Option[]
  allTags: string[] | null
  code: string[]
  rangeText: (s: BSStep) => string
  left: (s: BSStep) => string
}

export type Topic = 'array' | 'answer'

const mk = (o: Partial<BSStep> & Pick<BSStep, 'lo' | 'hi' | 'mid' | 'line' | 'kind' | 'msg'>): BSStep => ({
  decision: false, answer: null, tag: '', prompt: '', work: null, workText: '', ...o,
})

const ARRAY = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
const TARGETS = [
  { v: 23, l: '23' }, { v: 91, l: '91 (last)' }, { v: 2, l: '2 (first)' }, { v: 7, l: '7 (missing)' },
]

/** preset >= 0 picks a preset; -1 uses `custom`. */
export function arrayModel(preset: number, custom: number): BSModel {
  const A = ARRAY
  const t = preset >= 0 ? TARGETS[preset].v : custom
  const steps: BSStep[] = []
  let lo = 0
  let hi = A.length - 1
  steps.push(mk({ lo, hi, mid: -1, line: 1, kind: 'init', msg: `Start with the whole array: lo = 0 and hi = ${hi}. If ${t} is present, its index is somewhere in this range.` }))
  let found = -1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const v = A[mid]
    const dir = v === t ? 'found' : v < t ? 'right' : 'left'
    steps.push(mk({ lo, hi, mid, line: 3, kind: 'mid', decision: true, answer: dir, prompt: `Predict: a[${mid}] is ${v} and the target is ${t}. What happens next?`, msg: `Look at the middle: mid = (${lo} + ${hi}) // 2 = ${mid}. a[${mid}] is ${v}.` }))
    const tag = v + (v < t ? ' < ' : v > t ? ' > ' : ' = ') + t
    if (v === t) {
      steps.push(mk({ lo, hi, mid, line: 4, kind: 'compare', tag, msg: `Compare: ${v} equals the target ${t}, so we found it.` }))
      steps.push(mk({ lo, hi, mid, line: 5, kind: 'found', msg: `Return ${mid}.` }))
      found = mid
      break
    } else if (v < t) {
      steps.push(mk({ lo, hi, mid, line: 6, kind: 'compare', tag, msg: `Compare: ${v} is smaller than ${t}. The array is sorted, so everything at or before index ${mid} is ${v} or less and cannot be ${t}.` }))
      lo = mid + 1
      steps.push(mk({ lo, hi, mid: -1, line: 7, kind: 'right', msg: `Rule out indices up to ${mid}: lo becomes ${lo}.` }))
    } else {
      steps.push(mk({ lo, hi, mid, line: 6, kind: 'compare', tag, msg: `Compare: ${v} is larger than ${t}. The array is sorted, so everything at or after index ${mid} is ${v} or more and cannot be ${t}.` }))
      hi = mid - 1
      steps.push(mk({ lo, hi, mid: -1, line: 9, kind: 'left', msg: `Rule out indices from ${mid} on: hi becomes ${hi}.` }))
    }
  }
  if (found < 0) {
    steps.push(mk({ lo, hi, mid: -1, line: 10, kind: 'missing', msg: `lo (${lo}) has passed hi (${hi}), so the range is empty. ${t} is not in the array. Return -1.` }))
  }
  const idx = A.indexOf(t)
  return {
    vals: A.map(String),
    showIndex: true,
    steps,
    presetLabels: TARGETS.map((x) => x.l),
    problem: `a = [${A.join(', ')}]   target = ${t}`,
    fileName: 'search.py',
    statA: 'ROUNDS SO FAR',
    statB: 'ONE BY ONE WOULD TAKE',
    invariant: 'invariant: if the target exists, its index is inside the bracket',
    linear: String(idx >= 0 ? idx + 1 : A.length),
    brute: idx >= 0 ? `index ${idx}` : 'not found',
    ok: idx === found,
    options: [
      { k: 'left', label: 'Go left: hi = mid - 1' },
      { k: 'found', label: 'Found it' },
      { k: 'right', label: 'Go right: lo = mid + 1' },
    ],
    allTags: null,
    code: [
      'def search(a, target):',
      '    lo, hi = 0, len(a) - 1',
      '    while lo <= hi:',
      '        mid = (lo + hi) // 2',
      '        if a[mid] == target:',
      '            return mid',
      '        if a[mid] < target:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid - 1',
      '    return -1',
    ],
    rangeText: (c) => (c.lo <= c.hi ? `a[${c.lo}..${c.hi}] = [${A.slice(c.lo, c.hi + 1).join(', ')}]` : 'empty range (lo > hi)'),
    left: (c) => String(Math.max(0, c.hi - c.lo + 1)),
  }
}

const PILES = [3, 6, 7, 11]
const HOURS = [8, 5, 4]
const hoursOf = (k: number) => PILES.reduce((s, x) => s + Math.ceil(x / k), 0)

/** LC 875 (Koko Eating Bananas): binary search over the answer space. */
export function answerModel(preset: number, custom: number): BSModel {
  const M = Math.max(...PILES)
  const h = preset >= 0 ? HOURS[preset] : Math.max(4, Math.min(30, custom))
  const steps: BSStep[] = []
  let lo = 1
  let hi = M
  steps.push(mk({ lo: lo - 1, hi: hi - 1, mid: -1, line: 1, kind: 'init', msg: `Search the speed k between 1 and ${M}. The answer is the smallest k that still finishes within h = ${h} hours.` }))
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const hrs = hoursOf(mid)
    const ok = hrs <= h
    steps.push(mk({ lo: lo - 1, hi: hi - 1, mid: mid - 1, line: 3, kind: 'mid', decision: true, answer: ok ? 'ok' : 'no', prompt: `Predict: at speed k = ${mid}, does Koko finish within h = ${h} hours? Add up the hours for each pile.`, msg: `Try the middle speed: k = (${lo} + ${hi}) // 2 = ${mid}.` }))
    const work = PILES.map((x) => ({ text: `ceil(${x}/${mid}) = ${Math.ceil(x / mid)}` }))
    steps.push(mk({
      lo: lo - 1, hi: hi - 1, mid: mid - 1, line: 4, kind: 'compute',
      tag: `${hrs}h ${ok ? 'yes' : 'slow'}`, work,
      workText: `total ${hrs}h ${ok ? '<=' : '>'} h = ${h}`,
      msg: ok
        ? `Total ${hrs} hours fits within ${h}. If speed ${mid} works, every faster speed works too, so the answer is ${mid} or slower.`
        : `Total ${hrs} hours is more than ${h}. If speed ${mid} is too slow, every slower speed is too slow too, so the answer is faster than ${mid}.`,
    }))
    if (ok) {
      hi = mid
      steps.push(mk({ lo: lo - 1, hi: hi - 1, mid: -1, line: 6, kind: 'ok', msg: `Rule out speeds above ${mid}: hi becomes ${hi}.` }))
    } else {
      lo = mid + 1
      steps.push(mk({ lo: lo - 1, hi: hi - 1, mid: -1, line: 8, kind: 'no', msg: `Rule out speeds up to ${mid}: lo becomes ${lo}.` }))
    }
  }
  steps.push(mk({ lo: lo - 1, hi: hi - 1, mid: -1, line: 9, kind: 'done', msg: `lo and hi meet at ${lo}. The slowest speed that finishes in time is k = ${lo}. The strip shows why this works: every speed below it is too slow, every speed from it up is fast enough.` }))
  let bruteK = 1
  while (hoursOf(bruteK) > h) bruteK++
  const vals: string[] = []
  const allTags: string[] = []
  for (let k = 1; k <= M; k++) {
    vals.push(String(k))
    allTags.push(hoursOf(k) <= h ? 'yes' : 'no')
  }
  return {
    vals,
    showIndex: false,
    steps,
    presetLabels: HOURS.map((x) => `h = ${x}`),
    problem: `piles = [${PILES.join(', ')}]   h = ${h}   find the smallest eating speed k`,
    fileName: 'min_speed.py',
    statA: 'SPEEDS TRIED SO FAR',
    statB: 'ONE BY ONE WOULD TRY',
    invariant: 'invariant: the smallest working speed is inside the bracket',
    linear: String(bruteK),
    brute: `k = ${bruteK}`,
    ok: lo === bruteK,
    options: [
      { k: 'ok', label: 'Fast enough: hi = mid' },
      { k: 'no', label: 'Too slow: lo = mid + 1' },
    ],
    allTags,
    code: [
      'def min_speed(piles, h):',
      '    lo, hi = 1, max(piles)',
      '    while lo < hi:',
      '        mid = (lo + hi) // 2',
      '        hours = sum(ceil(p / mid) for p in piles)',
      '        if hours <= h:',
      '            hi = mid',
      '        else:',
      '            lo = mid + 1',
      '    return lo',
    ],
    rangeText: (c) => `k in [${c.lo + 1}, ${c.hi + 1}]`,
    left: (c) => String(Math.max(0, c.hi - c.lo + 1)),
  }
}

export function buildModel(topic: Topic, preset: number, custom: number): BSModel {
  return topic === 'array' ? arrayModel(preset, custom) : answerModel(preset, custom)
}
