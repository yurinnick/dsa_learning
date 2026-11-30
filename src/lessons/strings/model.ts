import type { LegendItem, LessonModel, RoundSpec, StatTile, TraceStep } from '../types'
import { hintTracker } from '../hints'

/* ---------- KMP failure function, search and periodicity ---------- */

export type KmpKind = 'start' | 'fall' | 'cmp' | 'store' | 'phase' | 'found' | 'done'

export interface KmpStep extends TraceStep {
  kind: KmpKind
  prompt: string
  /** 'lps' scans the pattern against itself; 'search' scans the text. */
  phase: 'lps' | 'search'
  /** Index of the character being read in the top row. */
  i: number
  /** Matched length: the pattern prefix p[:k] sits just left of column i (or ends at i after a store). */
  k: number
  /** Column where the bottom row (pattern prefix) starts. */
  off: number
  /** True while s[i] is being compared with p[k]. */
  pair: boolean
  /** Snapshot of the failure table, null = not computed yet. */
  lps: (number | null)[]
}

export interface KmpModel extends LessonModel<KmpStep> {
  kind: 'kmp'
  /** Top row: the text (search) or the pattern itself (failure phase). */
  text: string
  pat: string
}

const KMP_PHASE: Partial<Record<KmpKind, number>> = { cmp: 0, store: 1, found: 1 }
const kmpRounds = (second: string, todo: string, loops: boolean): RoundSpec<KmpStep> => ({
  labels: ['COMPARE', second],
  todo: ['', todo],
  // with no loop iterations (length-1 string) the lone closing step stands as the single round
  phase: (s) => KMP_PHASE[s.kind] ?? (!loops && s.kind === 'done' ? 0 : undefined),
})

const BRIEF_KMP: LegendItem[] = [
  { label: 'Matched prefix', kind: 'soft' },
  { label: 'Comparing', kind: 'hot' },
  { label: 'Skipped for good', kind: 'dim' },
  { label: 'Found', kind: 'answer' },
]

const SEARCH_CODE = [
  `def kmp_search(s, p):`,
  `    m = len(p); lps = [0] * m; k = 0`,
  `    for i in range(1, m):`,
  `        while k and p[i] != p[k]: k = lps[k-1]`,
  `        if p[i] == p[k]: k += 1`,
  `        lps[i] = k`,
  `    k = 0`,
  `    for i in range(len(s)):`,
  `        while k and s[i] != p[k]: k = lps[k-1]`,
  `        if s[i] == p[k]: k += 1`,
  `        if k == m: return i - m + 1`,
  `    return -1`,
]

const REPEAT_CODE = [
  `def repeated(s):`,
  `    n = len(s); lps = [0] * n; k = 0`,
  `    for i in range(1, n):`,
  `        while k and s[i] != s[k]: k = lps[k-1]`,
  `        if s[i] == s[k]: k += 1`,
  `        lps[i] = k`,
  `    return lps[-1] > 0 and n % (n - lps[-1]) == 0`,
]

/** Independent check: the longest proper border of every prefix, found by trying every length. */
export function bruteLps(p: string): number[] {
  return Array.from({ length: p.length }, (_, i) => {
    const pre = p.slice(0, i + 1)
    for (let b = pre.length - 1; b > 0; b--) if (pre.slice(0, b) === pre.slice(pre.length - b)) return b
    return 0
  })
}

export function bruteFind(s: string, p: string): number {
  for (let a = 0; a + p.length <= s.length; a++) {
    let j = 0
    while (j < p.length && s[a + j] === p[j]) j++
    if (j === p.length) return a
  }
  return -1
}

export function brutePeriodic(s: string): boolean {
  for (let d = 1; d <= s.length / 2; d++) if (s.length % d === 0 && s.slice(0, d).repeat(s.length / d) === s) return true
  return false
}

const kmpStats = (steps: KmpStep[], hasSearch: boolean) => (idx: number): StatTile[] => {
  const seen = steps.slice(0, idx + 1)
  const cur = steps[idx]
  return [
    { label: 'COMPARES', value: String(seen.filter((s) => s.kind === 'cmp').length) },
    { label: 'FALLBACKS', value: String(seen.filter((s) => s.kind === 'fall').length) },
    { label: 'MATCHED k', value: String(cur.k) },
    { label: hasSearch && cur.phase === 'search' ? 'TEXT i (NEVER BACK)' : 'SCAN i', value: String(cur.i) },
  ]
}

interface Built { steps: KmpStep[]; lps: number[] }

/** Runs the failure-function loop (code lines 2-5) and, for `search`, the matching loop (7-11). */
export function trace(text: string, pat: string, search: boolean): Built {
  const steps: KmpStep[] = []
  const m = pat.length
  /** Name of the string scanned against itself in the lps phase, as written in the code shown. */
  const w = search ? 'p' : 's'
  const lps: (number | null)[] = Array(m).fill(null)
  lps[0] = 0
  const push = (o: Partial<KmpStep> & Pick<KmpStep, 'kind' | 'line' | 'msg' | 'phase' | 'i' | 'k' | 'off'>) =>
    steps.push({ decision: false, answer: null, prompt: '', pair: false, lps: [...lps], ...o })
  const note = hintTracker([1, 6])
  /** The first note of each loop iteration clears the previous iteration's notes. */
  let fresh = true
  const h = (u: Record<number, string | undefined>) => {
    const r = note(u, fresh)
    fresh = false
    return r
  }
  const tf = (b: boolean) => (b ? 'True' : 'False')
  const len = search ? 'm' : 'n'
  const cmpA = search ? 'p' : 's'

  let k = 0
  push({ kind: 'start', line: 1, phase: 'lps', i: 1, k: 0, off: 1, hints: note({ 1: `${len}: ${m}, k: 0` }), msg: `lps[j] is the length of the longest proper prefix of ${w}[:j+1] that is also its suffix. lps[0] is always 0. Scan it against itself with k = 0.` })
  for (let i = 1; i < m; i++) {
    fresh = true
    while (k && pat[i] !== pat[k]) {
      const to = lps[k - 1]!
      push({ kind: 'fall', line: 3, phase: 'lps', i, k, off: i - k, pair: true, hints: h({ 2: `i: ${i}`, 3: `${cmpA}[i] != ${cmpA}[k]: True, k: ${to}` }), msg: `${w}[${i}] = '${pat[i]}' differs from ${w}[${k}] = '${pat[k]}'. The first ${k} characters did match, so the next-best prefix is already known: k = lps[${k - 1}] = ${to}.` })
      k = to
    }
    const eq = pat[i] === pat[k]
    push({ kind: 'cmp', line: 4, phase: 'lps', i, k, off: i - k, pair: true, decision: true, hints: h({ 2: `i: ${i}`, 3: `k and ${cmpA}[i] != ${cmpA}[k]: False`, 4: `${cmpA}[i] == ${cmpA}[k]: ${tf(eq)}, k: ${eq ? k + 1 : k}` }), answer: eq ? 'match' : 'mismatch', prompt: `Predict: is ${w}[${i}] = '${pat[i]}' equal to ${w}[${k}] = '${pat[k]}'?`, msg: eq ? `${w}[${i}] = '${pat[i]}' equals ${w}[${k}], so the border grows: k becomes ${k + 1}.` : `${w}[${i}] = '${pat[i]}' differs from ${w}[${k}] = '${pat[k]}' and k is 0, so there is no border here.` })
    if (eq) k++
    lps[i] = k
    push({ kind: 'store', line: 5, phase: 'lps', i, k, off: i + 1 - k, hints: h({ 5: `lps[${i}]: ${k}` }), msg: `Record lps[${i}] = ${k}: the longest proper prefix of ${w}[:${i + 1}] that is also a suffix has length ${k}.` })
  }
  const table = lps as number[]

  if (!search) return { steps, lps: table }
  k = 0
  fresh = true
  push({ kind: 'phase', line: 6, phase: 'search', i: 0, k: 0, off: 0, hints: h({ 6: 'k: 0' }), msg: `The table is complete. Now scan the text with k = 0 matched characters. After a mismatch, k falls back along the table while i only ever moves right.` })
  let found = -1
  for (let i = 0; i < text.length && found < 0; i++) {
    fresh = true
    while (k && text[i] !== pat[k]) {
      const to = table[k - 1]
      push({ kind: 'fall', line: 8, phase: 'search', i, k, off: i - k, pair: true, hints: h({ 7: `i: ${i}`, 8: `s[i] != p[k]: True, k: ${to}` }), msg: `s[${i}] = '${text[i]}' differs from p[${k}] = '${pat[k]}'. The last ${k} text characters equal p[:${k}], so p[:${to}] still matches the text ending at ${i - 1}: k = lps[${k - 1}] = ${to}, with no re-reading.` })
      k = to
    }
    const eq = text[i] === pat[k]
    push({ kind: 'cmp', line: 9, phase: 'search', i, k, off: i - k, pair: true, decision: true, hints: h({ 7: `i: ${i}`, 8: 'k and s[i] != p[k]: False', 9: `s[i] == p[k]: ${tf(eq)}, k: ${eq ? k + 1 : k}` }), answer: eq ? 'match' : 'mismatch', prompt: `Predict: is s[${i}] = '${text[i]}' equal to p[${k}] = '${pat[k]}'?`, msg: eq ? `s[${i}] = '${text[i]}' equals p[${k}], so the match extends to k = ${k + 1}.` : `s[${i}] = '${text[i]}' differs from p[${k}] = '${pat[k]}' and k is 0, so no match can start at or before this column; move on.` })
    if (eq) k++
    if (k === m) {
      found = i - m + 1
      push({ kind: 'found', line: 10, phase: 'search', i, k, off: found, hints: h({ 10: `k == m: True, return: ${found}` }), msg: `k reached m = ${m}: the pattern ends at ${i} and starts at ${found}.` })
    }
  }
  if (found < 0) push({ kind: 'done', line: 11, phase: 'search', i: text.length, k, off: text.length - k, hints: h({ 11: 'return: -1' }), msg: `The text is exhausted without k reaching ${m}: return -1.` })
  return { steps, lps: table }
}

const SEARCH_CASES = [
  { s: 'aabaabaaab', p: 'aabaaab', l: 'Found after fallbacks' },
  { s: 'abcabcabca', p: 'abcabd', l: 'Not found' },
  { s: 'babcb', p: 'c', l: 'Single character' },
  { s: 'aaaaaaab', p: 'aaaab', l: 'Run of a' },
]
export const searchPresets = SEARCH_CASES.map((c) => c.l)

export function searchModel(preset: number): KmpModel {
  const c = SEARCH_CASES[Math.max(0, preset)]
  const { steps, lps } = trace(c.s, c.p, true)
  const result = steps.find((s) => s.kind === 'found')?.off ?? -1
  const expected = bruteFind(c.s, c.p)
  const lpsOk = lps.join() === bruteLps(c.p).join()
  return {
    kind: 'kmp', steps, text: c.s, pat: c.p, code: SEARCH_CODE, fileName: 'kmp_search.py',
    problem: `s = "${c.s}", p = "${c.p}"  (LC 28, first index of p in s)`,
    status: (s) => ({
      label: `i = ${s.i}, k = ${s.k}`,
      invariant: s.phase === 'lps' ? 'k is the length of the longest border of p[:i], so p[:k] is also what ends just before i.' : 'p[:k] equals the text just left of column i; i never moves back.',
    }),
    stats: kmpStats(steps, true), legend: BRIEF_KMP,
    rounds: kmpRounds('RECORD', 'Record lps[i], or report a match once k reaches m.', true),
    verify: {
      ok: result === expected && lpsOk,
      text: result === expected ? `Matches the naive scan: returns ${result}.` : `Does not match the naive scan: returned ${result}, expected ${expected}.`,
      note: lpsOk ? `The failure table ${lps.join(' ')} also matches a try-every-length border check.` : 'The failure table disagrees with the border check.',
    },
  }
}

const REPEAT_CASES = [
  { s: 'abcabcabc', l: 'abcabcabc' },
  { s: 'abcabcab', l: 'abcabcab (no)' },
  { s: 'aaaaaa', l: 'aaaaaa' },
  { s: 'a', l: 'a (size 1)' },
]
export const repeatPresets = REPEAT_CASES.map((c) => c.l)

export function repeatModel(preset: number): KmpModel {
  const s = REPEAT_CASES[Math.max(0, preset)].s
  const { steps, lps } = trace(s, s, false)
  const n = s.length
  const last = lps[n - 1]
  const result = last > 0 && n % (n - last) === 0
  steps.push({
    kind: 'done', line: 6, phase: 'lps', i: n, k: last, off: n - last, decision: false, answer: null, prompt: '', pair: false, lps,
    hints: { ...steps[steps.length - 1].hints, 6: `lps[-1]: ${last}, return: ${result ? 'True' : 'False'}` },
    msg: result
      ? `lps[-1] = ${last}, so s overlaps itself when shifted by n - ${last} = ${n - last}: that is the shortest period, and ${n - last} divides ${n}: s is "${s.slice(0, n - last)}" repeated ${n / (n - last)} times.`
      : last === 0
        ? `lps[-1] = 0: no proper prefix is also a suffix, so s has no period shorter than itself.`
        : `lps[-1] = ${last} gives a candidate period of ${n - last}, but ${n - last} does not divide ${n}, so the last block would be cut short: not a repeated pattern.`,
  })
  const expected = brutePeriodic(s)
  return {
    kind: 'kmp', steps, text: s, pat: s, code: REPEAT_CODE, fileName: 'repeated.py',
    problem: `s = "${s}"  (LC 459, is s one block repeated two or more times?)`,
    status: (st) => ({ label: `i = ${st.i}, k = ${st.k}`, invariant: 'A border of length b means the prefix equals itself shifted by (length - b), so its shortest period is length minus longest border.' }),
    stats: kmpStats(steps, false), legend: BRIEF_KMP,
    rounds: kmpRounds('RECORD', 'Record the border length in lps.', n > 1),
    verify: {
      ok: result === expected && lps.join() === bruteLps(s).join(),
      text: result === expected ? `Matches the divisor-block check: answer ${result}.` : `Does not match the divisor-block check: answer ${result}, expected ${expected}.`,
      note: 'The failure table is also checked against a try-every-length border search.',
    },
  }
}

/* ---------- Rabin-Karp rolling hash ---------- */

export type RkKind = 'start' | 'hash' | 'top' | 'cmp' | 'verify' | 'roll' | 'found' | 'done'

export interface RkStep extends TraceStep {
  kind: RkKind
  prompt: string
  /** Window start. */
  i: number
  /** Hash of the current window, and the pattern hash (null until computed). */
  hs: number | null
  hp: number | null
  /** verify only: first mismatching offset inside the window, -1 when all characters match. */
  bad: number
  /** Arithmetic shown under the picture. */
  formula: string
}

export interface RkModel extends LessonModel<RkStep> {
  kind: 'rk'
  text: string
  pat: string
}

const RK_PHASE: Partial<Record<RkKind, number>> = { cmp: 0, verify: 1, found: 1, roll: 2 }
const rkRounds = (loops: boolean): RoundSpec<RkStep> => ({
  labels: ['COMPARE', 'VERIFY', 'SLIDE'],
  todo: ['', 'Compare characters to rule out a collision.', 'Slide the window one place right.'],
  // a pattern longer than the text has no windows: its single closing step stands as the round
  phase: (s) => RK_PHASE[s.kind] ?? (!loops && s.kind === 'done' ? 0 : undefined),
})

export const RK_BASE = 26
export const RK_MOD = 97
const val = (c: string) => c.charCodeAt(0) - 96
const mod = (x: number) => ((x % RK_MOD) + RK_MOD) % RK_MOD

/** Direct polynomial hash, recomputed from scratch (used only for checking). */
export const directHash = (w: string) => mod([...w].reduce((a, c, j) => a + val(c) * RK_BASE ** (w.length - 1 - j) % RK_MOD, 0))

const RK_PREAMBLE = [
  `def val(c):`,
  `    return ord(c) - 96   # a=1 ... z=26`,
]

const RK_CODE = [
  `def rabin_karp(s, p):`,
  `    n, m = len(s), len(p)`,
  `    if m > n: return -1`,
  `    B, Q = 26, 97`,
  `    hp = hs = 0`,
  `    for j in range(m): hp = (hp*B + val(p[j])) % Q; hs = (hs*B + val(s[j])) % Q`,
  `    top = pow(B, m-1, Q)`,
  `    for i in range(n - m + 1):`,
  `        if hs == hp and s[i:i+m] == p: return i`,
  `        if i + m < n: hs = ((hs - val(s[i])*top)*B + val(s[i+m])) % Q`,
  `    return -1`,
]

const RK_CASES = [
  { s: 'abcabdabc', p: 'abd', l: 'Found' },
  { s: 'abcbbdaba', p: 'aba', l: 'False alarm' },
  { s: 'abcabcab', p: 'abd', l: 'Not found' },
  { s: 'abc', p: 'abcd', l: 'Pattern longer' },
]
export const rkPresets = RK_CASES.map((c) => c.l)

export function rkModel(preset: number): RkModel {
  const { s, p } = RK_CASES[Math.max(0, preset)]
  const n = s.length
  const m = p.length
  const steps: RkStep[] = []
  const note = hintTracker([1, 5, 6])
  const push = (o: Partial<RkStep> & Pick<RkStep, 'kind' | 'line' | 'msg' | 'i' | 'hs' | 'hp'>) =>
    steps.push({ decision: false, answer: null, prompt: '', bad: -1, formula: '', ...o })

  let result = -1
  if (m > n) {
    push({ kind: 'done', line: 2, i: 0, hs: null, hp: null, hints: note({ 1: `n: ${n}, m: ${m}`, 2: `m > n: True, return: -1` }), msg: `The pattern (${m}) is longer than the text (${n}), so no window can fit: return -1.` })
  } else {
    push({ kind: 'start', line: 1, i: 0, hs: null, hp: null, hints: note({ 1: `n: ${n}, m: ${m}` }), msg: `Hash every length-${m} window of the text and compare it with the pattern's hash. Equal hashes only suggest a match; different hashes prove there is none.` })
    let hp = 0
    let hs = 0
    for (let j = 0; j < m; j++) hp = mod(hp * RK_BASE + val(p[j]))
    push({ kind: 'hash', line: 5, i: 0, hs: null, hp, hints: note({ 5: `hp: ${hp}` }), formula: `hp = hash("${p}") = ${hp}   (letters a=1 to z=26, base ${RK_BASE}, mod ${RK_MOD})`, msg: `Treat "${p}" as a base-${RK_BASE} number and keep it mod ${RK_MOD}: hp = ${hp}.` })
    for (let j = 0; j < m; j++) hs = mod(hs * RK_BASE + val(s[j]))
    push({ kind: 'hash', line: 5, i: 0, hs, hp, hints: note({ 5: `hp: ${hp}, hs: ${hs}` }), formula: `hs = hash("${s.slice(0, m)}") = ${hs}`, msg: `Hash the first window "${s.slice(0, m)}" the same way: hs = ${hs}.` })
    let top = 1
    for (let j = 1; j < m; j++) top = (top * RK_BASE) % RK_MOD
    push({ kind: 'top', line: 6, i: 0, hs, hp, hints: note({ 6: `top: ${top}` }), formula: `top = ${RK_BASE}^${m - 1} mod ${RK_MOD} = ${top}`, msg: `top = ${top} is the weight of the leading letter, needed to subtract it when the window slides.` })
    for (let i = 0; i + m <= n && result < 0; i++) {
      const w = s.slice(i, i + m)
      const hit = hs === hp
      push({ kind: 'cmp', line: 8, i, hs, hp, hints: note({ 7: `i: ${i}`, 8: `hs == hp: ${hit ? 'True' : 'False'}` }, true), decision: true, answer: hit ? 'equal' : 'differ', prompt: `Predict: window "${w}" has hash ${hs} and the pattern has ${hp}. Equal or different?`, msg: hit ? `hs = hp = ${hs}. A hash match is only a candidate: different strings can collide, so the characters must be compared.` : `hs = ${hs} differs from hp = ${hp}, so "${w}" cannot equal "${p}". Skip it without reading any characters.` })
      if (hit) {
        let bad = 0
        while (bad < m && w[bad] === p[bad]) bad++
        const real = bad === m
        push({ kind: real ? 'found' : 'verify', line: 8, i, hs, hp, hints: note({ 8: real ? `s[i:i+m] == p: True, return: ${i}` : `s[i:i+m] == p: False (offset ${bad})` }), bad: real ? -1 : bad, msg: real ? `All ${m} characters match: the pattern starts at ${i}.` : `False alarm: "${w}" and "${p}" collide at hash ${hs} but differ at offset ${bad} ('${w[bad]}' vs '${p[bad]}'). Hashing is a filter, not a proof.` })
        if (real) result = i
      }
      if (result < 0 && i + m < n) {
        const out = s[i]
        const inn = s[i + m]
        const nh = mod((hs - val(out) * top) * RK_BASE + val(inn))
        push({ kind: 'roll', line: 9, i, hs, hp, hints: note({ 9: `hs: ${nh}` }), formula: `hs = ((${hs} - ${val(out)}*${top}) * ${RK_BASE} + ${val(inn)}) mod ${RK_MOD} = ${nh}`, msg: `Slide the window: remove '${out}' (weight ${top}), shift left one place and add '${inn}'. That is O(1) work, not a re-hash of ${m} letters: hs = ${nh}.` })
        hs = nh
      }
    }
    if (result < 0) push({ kind: 'done', line: 10, i: n - m, hs, hp, hints: note({ 10: 'return: -1' }), msg: `Every window was filtered or rejected: return -1.` })
  }

  const expected = bruteFind(s, p)
  const hashesOk = steps.every((st) => st.kind !== 'cmp' || st.hs === directHash(s.slice(st.i, st.i + m)))
  return {
    kind: 'rk', steps, text: s, pat: p, code: RK_CODE, preamble: RK_PREAMBLE, fileName: 'rabin_karp.py',
    problem: `s = "${s}", p = "${p}"  (find p in s with a rolling hash, as in LC 28 and LC 187)`,
    status: (st) => ({
      label: st.hs === null ? 'no hashes yet' : `hs = ${st.hs}${st.hp === null ? '' : `, hp = ${st.hp}`}`,
      invariant: 'hs is always the hash of s[i:i+m], updated in O(1) per step.',
    }),
    stats: (idx) => {
      const seen = steps.slice(0, idx + 1)
      return [
        { label: 'WINDOWS HASHED', value: String(seen.filter((x) => x.kind === 'roll').length + (seen.some((x) => x.kind === 'hash' && x.hs !== null) ? 1 : 0)) },
        { label: 'HASH MATCHES', value: String(seen.filter((x) => x.kind === 'cmp' && x.hs === x.hp).length) },
        { label: 'FALSE ALARMS', value: String(seen.filter((x) => x.kind === 'verify').length) },
        { label: 'WINDOW i', value: String(steps[idx].i) },
      ]
    },
    rounds: rkRounds(m <= n),
    legend: [
      { label: 'Characters matched in the check', kind: 'soft' },
      { label: 'First differing character', kind: 'hot' },
      { label: 'Already passed', kind: 'dim' },
      { label: 'Found', kind: 'answer' },
    ],
    verify: {
      ok: result === expected && hashesOk,
      text: result === expected ? `Matches the naive scan: returns ${result}.` : `Does not match the naive scan: returned ${result}, expected ${expected}.`,
      note: hashesOk ? 'Every rolled hash also equals a from-scratch hash of its window.' : 'A rolled hash differs from the from-scratch hash.',
    },
  }
}

export type StrModel = KmpModel | RkModel
