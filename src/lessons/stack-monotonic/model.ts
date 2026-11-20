import type { LessonModel, TraceStep } from '../types'

export type Mode = 'parens' | 'temps' | 'window'

export interface SMStep extends TraceStep {
  kind: 'init' | 'read' | 'check' | 'pop' | 'set' | 'push' | 'expire' | 'wait' | 'emit' | 'fail' | 'done'
  prompt: string
  /** Index being read, or -1. */
  i: number
  /** Index of the stack or deque entry under comparison, or -1. */
  cmp: number
  /** Index that just left the container, or -1. */
  popped: number
  popEnd: 'front' | 'back'
  /** Index that was just pushed, or -1. */
  pushed: number
  /** Container contents as indices, bottom (or front) first. */
  stack: number[]
  /** Output per cell so far; null while not produced. */
  res: (number | null)[]
  /** Parentheses that have been paired up. */
  matched: number[]
}

export interface SMModel extends LessonModel<SMStep> {
  mode: Mode
  /** Text of each input cell. */
  cells: string[]
  nums: number[]
  k: number
  /** The traced answer, serialised for tests. */
  result: string
}

type Start = Pick<SMStep, 'kind' | 'line' | 'msg'> & Partial<SMStep>

function recorder(resInit: (number | null)[]) {
  const live = { stack: [] as number[], res: resInit, matched: [] as number[] }
  const steps: SMStep[] = []
  const rec = (o: Start) => steps.push({
    decision: false, answer: null, prompt: '', i: -1, cmp: -1, popped: -1, popEnd: 'back', pushed: -1,
    ...o, stack: live.stack.slice(), res: live.res.slice(), matched: live.matched.slice(),
  })
  return { live, steps, rec }
}

const count = (steps: SMStep[], upTo: number, pred: (s: SMStep) => boolean) => steps.slice(0, upTo + 1).filter(pred).length
const isWork = (s: SMStep) => s.kind === 'push' || s.kind === 'pop'

const last = (a: number[]): number | undefined => a[a.length - 1]

const OPEN: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

const bruteParens = (s: string) => {
  let t = s
  for (let prev = ''; prev !== t;) { prev = t; t = t.replace('()', '').replace('[]', '').replace('{}', '') }
  return t === ''
}

/** LC 20: the most recent unclosed opener must be the first one closed. */
export function parensModel(s: string): SMModel {
  const { live, steps, rec } = recorder([])
  const cells = [...s]
  rec({ kind: 'init', line: 2, msg: 'Start with an empty stack. Every opener waits on it, and the newest opener has to be closed first.' })
  let valid = true
  for (let i = 0; i < cells.length && valid; i++) {
    const ch = cells[i]
    const need = OPEN[ch]
    rec({
      kind: 'read', line: 3, i, decision: true, answer: need ? 'closer' : 'opener',
      prompt: `Predict: is '${ch}' an opener (push) or a closer (check the top)?`,
      msg: `Read '${ch}' at index ${i}. ${need ? `It is a closer, so it must pair with the newest opener, which should be '${need}'.` : 'It is an opener, so it waits on the stack.'}`,
    })
    if (!need) {
      live.stack.push(i)
      rec({ kind: 'push', line: 9, i, pushed: i, msg: `Push '${ch}'. It is now the newest unclosed bracket, so it sits on top.` })
      continue
    }
    const top = last(live.stack)
    const fits = top !== undefined && cells[top] === need
    rec({
      kind: 'check', line: 5, i, cmp: top ?? -1, decision: true, answer: fits ? 'pop' : 'fail',
      prompt: `Predict: does '${ch}' pair with the top of the stack?`,
      msg: top === undefined
        ? `'${ch}' is a closer but the stack is empty: nothing is open to close.`
        : fits
          ? `'${ch}' needs '${need}' and the top is '${cells[top]}': they pair up.`
          : `'${ch}' needs '${need}' but the top is '${cells[top]}'. A different bracket is still open inside, so the pairs interleave.`,
    })
    if (!fits) {
      valid = false
      rec({ kind: 'fail', line: 6, i, cmp: top ?? -1, msg: 'Return False. No later character can repair a closer that has nothing matching to close.' })
      break
    }
    const j = live.stack.pop()!
    live.matched.push(j, i)
    rec({ kind: 'pop', line: 7, i, popped: j, msg: `Pop '${cells[j]}'. The pair at ${j} and ${i} is closed, so the stack shrinks back to what is still open.` })
  }
  if (valid) {
    valid = live.stack.length === 0
    rec({
      kind: 'done', line: 10,
      msg: valid ? 'The stack is empty, so every opener was closed in the right order. Return True.' : `${live.stack.length} opener${live.stack.length === 1 ? ' is' : 's are'} never closed, so the stack is not empty. Return False.`,
    })
  }
  const ok = bruteParens(s) === valid
  let peak = 0
  const peaks = steps.map((st) => (peak = Math.max(peak, st.stack.length)))
  return {
    mode: 'parens', cells, nums: [], k: 0, result: valid ? 'valid' : 'invalid', steps,
    code: [
      'def is_valid(s):',
      "    pairs = {')': '(', ']': '[', '}': '{'}",
      '    st = []',
      '    for ch in s:',
      '        if ch in pairs:           # a closer',
      '            if not st or st[-1] != pairs[ch]:',
      '                return False',
      '            st.pop()',
      '        else:',
      '            st.append(ch)         # an opener',
      '    return not st',
    ],
    fileName: 'valid_parentheses.py',
    problem: `s = "${s}"`,
    status: (c) => ({ label: `stack = [${c.stack.map((j) => cells[j]).join(' ')}]`, invariant: 'invariant: the stack holds exactly the openers not yet closed, newest on top' }),
    stats: (i) => [
      { label: 'STACK DEPTH', value: String(steps[i].stack.length) },
      { label: 'PEAK DEPTH', value: String(peaks[i]) },
      { label: 'CHARS READ', value: String(count(steps, i, (st) => st.kind === 'read')) },
    ],
    legend: [
      { label: 'Open, on the stack', kind: 'range' },
      { label: 'Reading now', kind: 'hot' },
      { label: 'Paired', kind: 'answer' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${valid ? 'valid' : 'invalid'}` : 'Does not match brute force',
      note: 'Checked against repeatedly deleting adjacent "()", "[]" and "{}" until nothing changes.',
    },
  }
}

const bruteWarmer = (a: number[]) => a.map((x, i) => {
  for (let j = i + 1; j < a.length; j++) if (a[j] > x) return j - i
  return 0
})

/** LC 739: a decreasing stack of indices; the pop gives the wait time. */
export function tempsModel(a: number[]): SMModel {
  const { live, steps, rec } = recorder(a.map(() => 0))
  rec({ kind: 'init', line: 2, msg: 'res starts as all zeros (no warmer day yet). The stack will hold the days still waiting, coldest never above the one beneath it.' })
  a.forEach((x, i) => {
    const wouldPop = live.stack.length > 0 && a[last(live.stack)!] < x
    rec({
      kind: 'read', line: 3, i, decision: true, answer: wouldPop ? 'pop' : 'push',
      prompt: live.stack.length ? `Predict: is day ${last(live.stack)} colder than ${x}, so it pops?` : `Predict: the stack is empty, so does day ${i} simply push?`,
      msg: `Read day ${i}: ${x}. Every waiting day colder than ${x} has just found its first warmer day.`,
    })
    for (;;) {
      const top = last(live.stack)
      const pops = top !== undefined && a[top] < x
      rec({
        kind: 'check', line: 4, i, cmp: top ?? -1, decision: true, answer: pops ? 'pop' : 'push',
        prompt: top === undefined ? `Predict: the stack is empty, so does day ${i} simply push?` : `Predict: pop day ${top} or push day ${i}?`,
        msg: top === undefined
          ? 'The stack is empty, so no day is waiting.'
          : pops
            ? `a[${top}] = ${a[top]} is below ${x}: day ${i} is the first warmer day for day ${top}.`
            : `a[${top}] = ${a[top]} is not below ${x}. Everything under it is at least as warm, so stop popping.`,
      })
      if (!pops) break
      live.stack.pop()
      rec({ kind: 'pop', line: 5, i, popped: top, msg: `Pop day ${top}. It is resolved now and never needs to be looked at again.` })
      live.res[top] = i - top
      rec({ kind: 'set', line: 6, i, popped: top, msg: `res[${top}] = ${i} - ${top} = ${i - top}: day ${top} waits ${i - top} day${i - top === 1 ? '' : 's'}.` })
    }
    live.stack.push(i)
    rec({ kind: 'push', line: 7, i, pushed: i, msg: `Push day ${i}. It waits for something warmer than ${x}.` })
  })
  const left = live.stack.length
  rec({ kind: 'done', line: 8, msg: left ? `${left} day${left === 1 ? '' : 's'} left on the stack never meet a warmer day, so ${left === 1 ? 'its' : 'their'} res stays 0.` : 'The stack ended empty: every day found a warmer one.' })
  const result = live.res as number[]
  const ok = JSON.stringify(result) === JSON.stringify(bruteWarmer(a))
  const rescan = a.reduce((s, x, i) => {
    const j = a.findIndex((y, p) => p > i && y > x)
    return s + (j < 0 ? a.length - 1 - i : j - i)
  }, 0)
  return {
    mode: 'temps', cells: a.map(String), nums: a, k: 0, result: JSON.stringify(result), steps,
    code: [
      'def daily_temperatures(a):',
      '    n = len(a)',
      '    res, st = [0] * n, []        # st: indices, values never rise toward the top',
      '    for i, x in enumerate(a):',
      '        while st and a[st[-1]] < x:',
      '            j = st.pop()',
      '            res[j] = i - j',
      '        st.append(i)',
      '    return res',
    ],
    fileName: 'daily_temperatures.py',
    problem: `a = [${a.join(', ')}]`,
    status: (c) => ({ label: `stack = [${c.stack.join(', ')}] (indices)`, invariant: 'invariant: temperatures on the stack never rise from bottom to top' }),
    stats: (i) => [
      { label: 'STACK SIZE', value: String(steps[i].stack.length) },
      { label: 'DAYS RESOLVED', value: String(count(steps, i, (st) => st.kind === 'set')) },
      { label: 'PUSHES + POPS', value: String(count(steps, i, isWork)) },
      { label: 'RESCANNING WOULD TAKE', value: `${rescan} compares` },
    ],
    legend: [
      { label: 'Waiting on the stack', kind: 'range' },
      { label: 'Reading or popping', kind: 'hot' },
      { label: 'Resolved', kind: 'answer' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: [${result.join(', ')}]` : 'Does not match brute force',
      note: 'Checked against a nested loop that scans right of each day for the first warmer one.',
    },
  }
}

const bruteWindowMax = (a: number[], k: number) =>
  Array.from({ length: a.length - k + 1 }, (_, s) => Math.max(...a.slice(s, s + k)))

/** LC 239: a deque of indices with decreasing values; the front is the window max. */
export function windowModel(a: number[], k: number): SMModel {
  const { live, steps, rec } = recorder(a.map(() => null))
  const dq = live.stack
  rec({ kind: 'init', line: 2, msg: `The deque holds indices of values that could still become a window max (window size k = ${k}). Values stay in decreasing order, so the front is the max.` })
  a.forEach((x, i) => {
    const lo = Math.max(0, i - k + 1)
    rec({
      kind: 'read', line: 3, i, decision: true, answer: dq.length && a[last(dq)!] <= x ? 'pop' : 'push',
      prompt: `Predict: is the back of the deque at most ${x}?`,
      msg: `Read a[${i}] = ${x}. The window is now indices ${lo} to ${i}.`,
    })
    for (;;) {
      const back = last(dq)
      const pops = back !== undefined && a[back] <= x
      rec({
        kind: 'check', line: 4, i, cmp: back ?? -1, decision: true, answer: pops ? 'pop' : 'push',
        prompt: `Predict: drop the back of the deque or push index ${i}?`,
        msg: back === undefined
          ? 'The deque is empty, so nothing can be dominated.'
          : pops
            ? `a[${back}] = ${a[back]} is at most ${x}. It is older and no larger, so it leaves the window first and can never be the max again.`
            : `a[${back}] = ${a[back]} is larger than ${x}. It is the max while it stays in the window, and ${x} only becomes a candidate once it expires, so keep both.`,
      })
      if (!pops) break
      dq.pop()
      rec({ kind: 'pop', line: 5, i, popped: back, popEnd: 'back', msg: `Pop index ${back} from the back; it is dominated by index ${i}.` })
    }
    dq.push(i)
    rec({ kind: 'push', line: 6, i, pushed: i, msg: `Push index ${i} at the back. Values in the deque now decrease from front to back.` })
    if (dq[0] <= i - k) {
      rec({ kind: 'expire', line: 7, i, cmp: dq[0], msg: `The front index ${dq[0]} is at most i - k = ${i - k}, so it has slid out of the window.` })
      const f = dq.shift()!
      rec({ kind: 'pop', line: 8, i, popped: f, popEnd: 'front', msg: `Pop index ${f} from the front. Only indices ${lo} to ${i} may stay.` })
    }
    if (i >= k - 1) {
      live.res[i] = a[dq[0]]
      rec({ kind: 'emit', line: 10, i, cmp: dq[0], msg: `The window is full. Its max is the front: a[${dq[0]}] = ${a[dq[0]]}, appended to the output.` })
    } else {
      rec({ kind: 'wait', line: 9, i, msg: `Only ${i + 1} of ${k} elements seen, so there is no complete window to report yet.` })
    }
  })
  rec({ kind: 'done', line: 11, msg: `Every window has reported its max: ${a.length - k + 1} outputs from ${a.length} elements.` })
  const result = live.res.filter((v): v is number => v !== null)
  const ok = JSON.stringify(result) === JSON.stringify(bruteWindowMax(a, k))
  return {
    mode: 'window', cells: a.map(String), nums: a, k, result: JSON.stringify(result), steps,
    code: [
      'from collections import deque',
      'def max_sliding_window(a, k):',
      '    dq, out = deque(), []        # dq: indices, values never rise toward the back',
      '    for i, x in enumerate(a):',
      '        while dq and a[dq[-1]] <= x:',
      '            dq.pop()',
      '        dq.append(i)',
      '        if dq[0] <= i - k:',
      '            dq.popleft()',
      '        if i >= k - 1:',
      '            out.append(a[dq[0]])',
      '    return out',
    ],
    fileName: 'sliding_window_maximum.py',
    problem: `a = [${a.join(', ')}]   k = ${k}`,
    status: (c) => ({ label: `deque = [${c.stack.join(', ')}] (indices)`, invariant: 'invariant: deque values decrease front to back, so the front is the window max' }),
    stats: (i) => [
      { label: 'DEQUE SIZE', value: String(steps[i].stack.length) },
      { label: 'MAXES FOUND', value: `${count(steps, i, (st) => st.kind === 'emit')} of ${a.length - k + 1}` },
      { label: 'PUSHES + POPS', value: String(count(steps, i, isWork)) },
      { label: 'RESCANNING WOULD TAKE', value: `${k * (a.length - k + 1)} compares` },
    ],
    legend: [
      { label: 'In the deque', kind: 'range' },
      { label: 'Reading or comparing', kind: 'hot' },
      { label: 'Left behind', kind: 'dim' },
      { label: 'Window max', kind: 'answer' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: [${result.join(', ')}]` : 'Does not match brute force',
      note: 'Checked against taking Math.max over every window slice.',
    },
  }
}
