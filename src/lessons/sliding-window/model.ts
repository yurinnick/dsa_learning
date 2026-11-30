import type { HashEntry } from '../../components/visuals/HashTable'
import { hintTracker } from '../hints'
import type { LessonModel, RoundSpec, StatTile, TraceStep } from '../types'

export interface SWStep extends TraceStep {
  /** Window is s[l..r] inclusive; it is empty when r < l. */
  l: number
  r: number
  /** Cell being added or removed this step, or -1. */
  hot: number
  /** Best window so far, inclusive. */
  best: [number, number] | null
  done: boolean
  /** Live counter table, or null when the variant has none. */
  counts: HashEntry[] | null
  /** Text inside the window bracket. */
  bar: string
  prompt: string
  tiles: StatTile[]
  /** Row of the round this step belongs to, or undefined when it shows the plain message bar. */
  ph?: number
}

export interface SWModel extends LessonModel<SWStep> {
  vals: string[]
  countsTitle: string
  /** Caption of the strip for screen readers. */
  stripLabel: string
}

type Fields = Pick<SWStep, 'line' | 'l' | 'r' | 'msg' | 'tiles'> & Partial<SWStep>
const mk = (o: Fields): SWStep => ({
  hot: -1, best: null, done: false, counts: null, bar: '', decision: false, answer: null, prompt: '', ...o,
})

const phaseOf = (s: SWStep) => s.ph

const LEGEND: SWModel['legend'] = [
  { label: 'Window', kind: 'range' },
  { label: 'Entering or leaving', kind: 'hot' },
  { label: 'Left behind', kind: 'dim' },
  { label: 'Best window (shown at the end)', kind: 'answer' },
]

const sumOf = (a: number[], from: number, to: number) => {
  let t = 0
  for (let i = from; i <= to; i++) t += a[i]
  return t
}

// ---------------------------------------------------------------- fixed window

const BASE = [2, 1, 5, 1, 3, 2, 9, 7]
const FIXED = [
  { label: 'k = 3, mixed', a: BASE, k: 3 },
  { label: 'all negative, k = 2', a: [-4, -2, -7, -1, -3, -5], k: 2 },
  { label: 'k = n (one window)', a: [4, -1, 2, 5], k: 4 },
  { label: 'k = 1', a: [3, -2, 8, 5, -1, 4], k: 1 },
]
export const fixedPresets = FIXED.map((x) => x.label)

/** Independent check: re-add every window from scratch. */
function bruteMaxWindow(a: number[], k: number) {
  let best = -Infinity
  for (let i = 0; i + k <= a.length; i++) {
    let t = 0
    for (let j = i; j < i + k; j++) t += a[j]
    if (t > best) best = t
  }
  return best
}

/** Fixed-size window: maximum sum of k consecutive numbers . */
export function fixedModel(preset: number, custom: number): SWModel {
  const p = preset >= 0 ? FIXED[preset] : { a: BASE, k: Math.max(1, Math.min(BASE.length, custom)) }
  return buildFixed(p.a, p.k)
}

export function buildFixed(a: number[], kIn: number): SWModel {
  const n = a.length
  const k = Math.max(1, Math.min(n, kIn)) // precondition: 1 <= k <= n
  const steps: SWStep[] = []
  let window = sumOf(a, 0, k - 1)
  let best = window
  let bestAt = 0
  let touched = k
  let windows = 1
  const tiles = (): StatTile[] => [
    { label: 'WINDOW SUM', value: String(window) },
    { label: 'BEST SO FAR', value: String(best) },
    { label: 'NUMBERS TOUCHED (VS RE-SUMMING)', value: `${touched} (${k * windows})` },
  ]
  const bar = () => `sum ${window}`
  const note = hintTracker()
  steps.push(mk({ line: 1, l: 0, r: k - 1, bar: bar(), tiles: tiles(), msg: `Add the first ${k} number${k > 1 ? 's' : ''} once: the window a[0..${k - 1}] sums to ${window}. From here on the sum is only updated, never recomputed.`, hints: note({ 1: `window: ${window}` }) }))
  steps.push(mk({ line: 2, l: 0, r: k - 1, bar: bar(), best: [0, k - 1], tiles: tiles(), msg: `Start best at ${best}, the real first window, not 0. With negative numbers every window can be below 0.`, hints: note({ 2: `best: ${best}` }) }))
  for (let r = k; r < n; r++) {
    const l = r - k + 1
    const next = window + a[r] - a[r - k]
    const better = next > best
    const prev = window
    window = next
    touched += 2
    windows++
    steps.push(mk({
      line: 4, l, r, hot: r, bar: bar(), best: [bestAt, bestAt + k - 1], tiles: tiles(), decision: true, answer: better ? 'new' : 'keep',
      prompt: `Predict: will the new sum ${window} beat the best, ${best}?`,
      msg: `Slide right: a[${r}] = ${a[r]} enters and a[${r - k}] = ${a[r - k]} leaves, so the sum goes ${prev} + ${a[r] < 0 ? `(${a[r]})` : a[r]} - ${a[r - k] < 0 ? `(${a[r - k]})` : a[r - k]} = ${window}. Two numbers touched, not ${k}.`,
      hints: note({ 3: `r: ${r}`, 4: `window: ${window}` }, true),
    }))
    if (better) { best = window; bestAt = l }
    steps.push(mk({
      line: 5, l, r, bar: bar(), best: [bestAt, bestAt + k - 1], tiles: tiles(),
      msg: better ? `${window} beats the old best, so best = ${best} (window a[${l}..${r}]).` : `${window} does not beat ${best}, so the best window stays a[${bestAt}..${bestAt + k - 1}].`,
      hints: note({ 5: `best: ${best}` }),
    }))
  }
  steps.push(mk({ line: 6, l: bestAt, r: bestAt + k - 1, best: [bestAt, bestAt + k - 1], done: true, tiles: tiles(), msg: `Every window has been seen once. The maximum sum is ${best}, from a[${bestAt}..${bestAt + k - 1}].`, hints: note({ 6: `return: ${best}` }, true) }))
  const expected = bruteMaxWindow(a, k)
  return {
    vals: a.map(String), countsTitle: '', stripLabel: 'Array with the sliding window marked',
    steps,
    problem: `a = [${a.join(', ')}]   k = ${k}`,
    fileName: 'max_window_sum.py',
    status: (s) => ({
      label: s.done ? `best window a[${s.l}..${s.r}]` : `window a[${s.l}..${s.r}]`,
      invariant: 'invariant: the window holds exactly k numbers; best is the largest sum seen so far',
    }),
    stats: (i) => steps[i].tiles,
    legend: LEGEND,
    verify: {
      ok: expected === best,
      text: expected === best ? `Matches brute force: best sum ${expected}` : 'Does not match brute force',
      note: 'Checked against re-adding all k numbers of every window from scratch.',
    },
    options: [{ k: 'new', label: 'New best' }, { k: 'keep', label: 'Keep best' }],
    // With k = n there is nothing to slide, so the only round is the setup: sum the window, then seed best.
    rounds: (n > k
      ? {
        labels: ['SLIDE', 'COMPARE'],
        todo: ['', 'Compare the new sum with the best.'],
        phase: (s) => (s.line === 4 ? 0 : s.line === 5 ? 1 : undefined),
      }
      : {
        labels: ['SUM', 'BEST'],
        todo: ['', 'Start best at this first sum.'],
        phase: (s) => (s.line === 1 ? 0 : s.line === 2 ? 1 : undefined),
      }) satisfies RoundSpec<SWStep>,
    code: [
      'def max_window_sum(a, k):',
      '    window = sum(a[:k])',
      '    best = window',
      '    for r in range(k, len(a)):',
      '        window += a[r] - a[r - k]',
      '        best = max(best, window)',
      '    return best',
    ],
  }
}

// ------------------------------------------------- longest substring, no repeat

const UNIQUE = ['abcabcbb', 'pwwkew', 'bbbbb', 'a']
export const uniquePresets = UNIQUE.map((s) => `"${s}"`)

/** Independent check: test every substring for repeats with a set. */
function bruteLongestUnique(s: string) {
  let best = 0
  for (let i = 0; i < s.length; i++) {
    for (let j = i; j < s.length; j++) {
      if (new Set(s.slice(i, j + 1)).size === j - i + 1) best = Math.max(best, j - i + 1)
    }
  }
  return best
}

/** LC 3: shrink from the left while the newest letter is counted twice. */
export function uniqueModel(preset: number): SWModel {
  return buildUnique(UNIQUE[Math.max(0, preset)])
}

export function buildUnique(s: string): SWModel {
  const count = new Map<string, number>()
  const steps: SWStep[] = []
  let l = 0
  let bestLen = 0
  let bestAt = 0
  let shrinks = 0
  const table = (mark?: string, state?: HashEntry['state']): HashEntry[] =>
    [...count].map(([key, value]) => ({ key, value, state: key === mark ? state : undefined }))
  const tiles = (from: number, to: number): StatTile[] => [
    { label: 'WINDOW LENGTH', value: String(Math.max(0, to - from + 1)) },
    { label: 'BEST LENGTH', value: String(bestLen) },
    { label: 'LEFT STEPS', value: String(shrinks) },
  ]
  const note = hintTracker()
  let shrunk = false
  const bestRange = (): [number, number] | null => (bestLen ? [bestAt, bestAt + bestLen - 1] : null)
  const push = (o: Omit<Fields, 'tiles' | 'bar'> & Partial<SWStep>) =>
    steps.push(mk({ bar: 'no repeats', best: bestRange(), tiles: tiles(o.l, o.r), ...o }))

  push({ line: 2, l: 0, r: -1, counts: [], msg: 'Start with an empty window and an empty count table. The window will always be the longest stretch ending at r with no repeated letter.', hints: note({ 1: 'count: {}', 2: 'l: 0, best: 0' }) })
  for (let r = 0; r < s.length; r++) {
    const ch = s[r]
    count.set(ch, (count.get(ch) ?? 0) + 1)
    const dup = count.get(ch)! > 1
    shrunk = false
    push({ line: 4, l, r, hot: r, counts: table(ch, dup ? 'miss' : 'new'), ph: 0, hints: note({ 3: `r: ${r}, ch: '${ch}'`, 4: `count['${ch}']: ${count.get(ch)}` }, true), msg: `r moves to index ${r}: add '${ch}', so count['${ch}'] = ${count.get(ch)}.` })
    push({
      line: 5, l, r, hot: dup ? r : -1, ph: 1, hints: note({ 5: `count['${ch}'] > 1: ${dup ? 'True' : 'False'}` }), counts: table(ch, dup ? 'miss' : 'hit'), decision: true, answer: dup ? 'shrink' : 'ok',
      prompt: `Predict: count['${ch}'] is ${count.get(ch)}. Is the window still valid?`,
      msg: dup
        ? `count['${ch}'] is 2, so the window now holds '${ch}' twice and is invalid. Move l right until one '${ch}' is gone.`
        : `count['${ch}'] is 1, so no letter repeats and the window is valid. No shrinking needed.`,
    })
    while (count.get(ch)! > 1) {
      shrunk = true
      const out = s[l]
      count.set(out, count.get(out)! - 1)
      push({ line: 6, l, r, hot: l, counts: table(out, count.get(out) ? 'hot' : 'evicted'), hints: note({ 6: `count['${out}']: ${count.get(out)}`, 7: undefined }), msg: `Remove s[${l}] = '${out}' from the counts: count['${out}'] drops to ${count.get(out)}.` })
      if (!count.get(out)) count.delete(out)
      l++
      shrinks++
      const again = count.get(ch)! > 1
      push({ line: 7, l, r, counts: table(ch, again ? 'miss' : 'hit'), hints: note({ 5: `count['${ch}'] > 1: ${again ? 'True' : 'False'}`, 7: `l: ${l}` }), msg: `l moves to ${l}. ${again ? `count['${ch}'] is still 2, so shrink again.` : `count['${ch}'] is back to 1, so the window is valid again.`}` })
    }
    const len = r - l + 1
    const better = len > bestLen
    if (better) { bestLen = len; bestAt = l }
    push({ line: 8, l, r, counts: table(), ph: shrunk ? undefined : 2, hints: note({ 8: `best: ${bestLen}` }), msg: better ? `Window length ${r} - ${l} + 1 = ${len} beats the old best, so best = ${len}.` : `Window length ${len} does not beat the best, ${bestLen}.` })
  }
  push({ line: 9, l: bestAt, r: bestAt + bestLen - 1, done: true, counts: table(), hints: note({ 9: `return: ${bestLen}` }, true), msg: `The scan is finished and every letter entered and left at most once. Return ${bestLen}${bestLen ? `, the length of "${s.slice(bestAt, bestAt + bestLen)}"` : ''}.` })
  const expected = bruteLongestUnique(s)
  return {
    vals: [...s], countsTitle: 'count in window', stripLabel: 'String with the sliding window marked',
    steps,
    problem: `s = "${s}"`,
    fileName: 'longest_unique.py',
    status: (c) => ({
      label: c.done ? `best "${s.slice(c.l, c.r + 1)}"` : c.r < c.l ? 'window is empty' : `window "${s.slice(c.l, c.r + 1)}"`,
      invariant: 'invariant: after the shrink loop, no letter repeats inside the window',
    }),
    stats: (i) => steps[i].tiles,
    legend: LEGEND,
    verify: {
      ok: expected === bestLen,
      text: expected === bestLen ? `Matches brute force: length ${expected}` : 'Does not match brute force',
      note: 'Checked against testing every substring for repeats with a set.',
    },
    options: [{ k: 'shrink', label: 'Invalid: shrink' }, { k: 'ok', label: 'Valid: keep going' }],
    rounds: {
      labels: ['ADD', 'CHECK', 'SCORE'],
      todo: ['', 'Is any letter counted twice?', 'Compare the window length with the best.'],
      phase: phaseOf,
    } satisfies RoundSpec<SWStep>,
    code: [
      'def longest_unique(s):',
      '    count = {}',
      '    l = best = 0',
      '    for r, ch in enumerate(s):',
      '        count[ch] = count.get(ch, 0) + 1',
      '        while count[ch] > 1:',
      '            count[s[l]] -= 1',
      '            l += 1',
      '        best = max(best, r - l + 1)',
      '    return best',
    ],
  }
}

// -------------------------------------------------------------- minimum window

const MINWIN = [
  { s: 'DOBECODEBA', t: 'ABC', label: 'ABC in "DOBECODEBA"' },
  { s: 'AABCAB', t: 'AAB', label: 'AAB (repeats) in "AABCAB"' },
  { s: 'ADOBEC', t: 'ABCC', label: 'ABCC (no solution)' },
  { s: 'A', t: 'A', label: 'A in "A"' },
]
export const minWindowPresets = MINWIN.map((x) => x.label)

/** Independent check: shortest then leftmost substring whose letters cover t. */
function bruteMinWindow(s: string, t: string) {
  const covers = (w: string) => [...t].every((c) => w.split(c).length >= t.split(c).length)
  for (let len = t.length; len <= s.length; len++) {
    for (let i = 0; i + len <= s.length; i++) if (covers(s.slice(i, i + len))) return s.slice(i, i + len)
  }
  return ''
}

/** LC 76: expand until every needed letter is covered, then shrink to the shortest window. */
export function minWindowModel(preset: number): SWModel {
  const { s, t } = MINWIN[Math.max(0, preset)]
  return buildMinWindow(s, t)
}

export function buildMinWindow(s: string, t: string): SWModel {
  const need = new Map<string, number>()
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1)
  const win = new Map<string, number>()
  const total = need.size
  const steps: SWStep[] = []
  let have = 0
  let l = 0
  let bestLen = Infinity
  let bestAt = 0
  const table = (mark?: string): HashEntry[] =>
    [...need].map(([key, n]) => {
      const w = win.get(key) ?? 0
      return { key, value: `${w}/${n}`, state: key === mark ? 'hot' : w >= n ? 'hit' : 'miss' }
    })
  const tiles = (from: number, to: number): StatTile[] => [
    { label: 'LETTERS COVERED', value: `${have} of ${total}` },
    { label: 'WINDOW LENGTH', value: String(Math.max(0, to - from + 1)) },
    { label: 'BEST LENGTH', value: bestLen === Infinity ? 'none' : String(bestLen) },
  ]
  const note = hintTracker([1])
  const gone = { 10: undefined, 11: undefined, 12: undefined, 13: undefined, 14: undefined, 15: undefined, 16: undefined }
  const short = (xs: string[]) => (xs.length > 4 ? [...xs.slice(0, 4), '...'] : xs).join(', ')
  const push = (o: Omit<Fields, 'tiles' | 'bar'> & Partial<SWStep>) =>
    steps.push(mk({
      bar: have === total ? 'covers t' : 'missing letters', counts: table(), tiles: tiles(o.l, o.r),
      best: bestLen === Infinity ? null : [bestAt, bestAt + bestLen - 1], ...o,
    }))

  push({ line: 3, l: 0, r: -1, msg: `Need ${[...need].map(([c, n]) => `${n} x '${c}'`).join(', ')}. The table shows window count / needed count, and have counts the letters whose need is fully met (0 of ${total}).`, hints: note({ 1: `need: {${short([...need].map(([c, n]) => `${c}: ${n}`))}}`, 2: 'window: {}', 3: `have: 0, total: ${total}`, 4: 'best: "", l: 0' }) })
  for (let r = 0; r < s.length; r++) {
    const ch = s[r]
    win.set(ch, (win.get(ch) ?? 0) + 1)
    const needed = need.has(ch)
    const covers = needed && win.get(ch) === need.get(ch)
    push({
      line: 6, l, r, hot: r, counts: table(needed ? ch : undefined), ph: 0,
      hints: note({ 5: `r: ${r}, ch: '${ch}'`, 6: `window['${ch}']: ${win.get(ch)}` }, true),
      msg: needed
        ? `r moves to ${r}: add '${ch}', so the window holds ${win.get(ch)} of the ${need.get(ch)} needed.`
        : `r moves to ${r}: add '${ch}'. It is not in t, so it rides along without helping.`,
    })
    if (covers) {
      have++
      push({ line: 8, l, r, hot: r, counts: table(ch), ph: 1, hints: note({ 7: 'ch needed and fully met: True', 8: `have: ${have}` }), msg: `'${ch}' just reached its needed count, so have goes up to ${have} of ${total}.` })
    }
    while (have === total) {
      const len = r - l + 1
      const better = len < bestLen
      push({
        line: better ? 11 : 10, l, r, decision: true,
        hints: note({ 9: 'have == total: True', ...gone, 10: `r - l + 1: ${len}, shorter: ${better ? 'True' : 'False'}`, ...(better ? { 11: `best: "${s.slice(l, r + 1)}"` } : {}) }), answer: better ? 'better' : 'longer',
        prompt: `Predict: the window has length ${len} and the best is ${bestLen === Infinity ? 'none yet' : bestLen}. Is it a new best?`,
        msg: better ? `Every needed letter is covered by "${s.slice(l, r + 1)}". Length ${len} is the shortest so far, so record it.` : `The window "${s.slice(l, r + 1)}" is valid, but length ${len} is not shorter than ${bestLen}.`,
        ...(better ? { best: [l, r] as [number, number] } : {}),
      })
      if (better) { bestLen = len; bestAt = l }
      const out = s[l]
      win.set(out, win.get(out)! - 1)
      push({ line: 13, l, r, hot: l, counts: table(need.has(out) ? out : undefined), hints: note({ 12: `c: '${out}'`, 13: `window['${out}']: ${win.get(out)}` }), msg: `Try shrinking: remove s[${l}] = '${out}' from the window${need.has(out) ? `, leaving ${win.get(out)} of ${need.get(out)} needed` : ', which was not needed'}.` })
      const lost = need.has(out) && win.get(out)! < need.get(out)!
      if (lost) {
        have--
        push({ line: 15, l, r, hot: l, counts: table(out), hints: note({ 14: 'window[c] < need[c]: True', 15: `have: ${have}` }), msg: `'${out}' fell below its needed count, so have drops to ${have} and the window is no longer valid.` })
      }
      l++
      push({ line: 16, l, r, counts: table(), hints: note({ 14: `window[c] < need[c]: ${lost ? 'True' : 'False'}`, 16: `l: ${l}`, 9: `have == total: ${have === total ? 'True' : 'False'}` }), msg: `l moves to ${l}. ${have === total ? 'The window still covers t, so keep shrinking for a shorter answer.' : 'Coverage is broken, so go back to expanding r.'}` })
    }
  }
  const best = bestLen === Infinity ? '' : s.slice(bestAt, bestAt + bestLen)
  push({
    hints: note({ 17: `return: "${best}"` }, true),
    line: 17, ...(best ? { l: bestAt, r: bestAt + bestLen - 1 } : { l: 0, r: -1 }), done: best !== '', bar: '',
    msg: best ? `r has reached the end. The shortest window covering t is "${best}", length ${best.length}.` : `r has reached the end and coverage was never complete, so no window works. Return an empty string.`,
  })
  const expected = bruteMinWindow(s, t)
  return {
    vals: [...s], countsTitle: 'window / need', stripLabel: 'String with the sliding window marked',
    steps,
    problem: `s = "${s}"   t = "${t}"`,
    fileName: 'min_window.py',
    status: (c) => ({
      label: c.done ? `answer "${best}"` : c.r < c.l ? 'window is empty' : `window "${s.slice(c.l, c.r + 1)}"`,
      invariant: 'invariant: have == total exactly when the window covers every letter of t',
    }),
    stats: (i) => steps[i].tiles,
    legend: LEGEND,
    verify: {
      ok: expected === best,
      text: expected === best ? `Matches brute force: ${best ? `"${best}"` : 'no window'}` : 'Does not match brute force',
      note: 'Checked against trying every substring, shortest first, and counting letters directly.',
    },
    options: [{ k: 'better', label: 'New best' }, { k: 'longer', label: 'Not shorter' }],
    rounds: {
      labels: ['ADD', 'COVER'],
      todo: ['', 'Is this letter now fully covered?'],
      phase: phaseOf,
    } satisfies RoundSpec<SWStep>,
    preamble: ['from collections import Counter'],
    code: [
      'def min_window(s, t):',
      '    need = Counter(t)',
      '    window = {}',
      '    have, total = 0, len(need)',
      '    best, l = "", 0',
      '    for r, ch in enumerate(s):',
      '        window[ch] = window.get(ch, 0) + 1',
      '        if ch in need and window[ch] == need[ch]:',
      '            have += 1',
      '        while have == total:',
      '            if best == "" or r - l + 1 < len(best):',
      '                best = s[l:r + 1]',
      '            c = s[l]',
      '            window[c] -= 1',
      '            if c in need and window[c] < need[c]:',
      '                have -= 1',
      '            l += 1',
      '    return best',
    ],
  }
}
