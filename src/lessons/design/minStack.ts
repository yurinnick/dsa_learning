import { hintTracker } from '../hints'
import { fmt, mkStep, program, roundsOf, short, type DModel, type DStep } from './model'

export type MinOp = { t: 'push'; v: number } | { t: 'pop' } | { t: 'top' } | { t: 'min' }

const label = (o: MinOp) => (o.t === 'push' ? `push(${o.v})` : o.t === 'min' ? 'getMin()' : `${o.t}()`)

const P = program({
  cls: 'class MinStack:',
  init: '    def __init__(self):',
  stack: '        self.stack = []   # (value, min of everything at or below it)',
  pushDef: '    def push(self, x):',
  low: '        low = min(x, self.stack[-1][1]) if self.stack else x',
  append: '        self.stack.append((x, low))',
  popDef: '    def pop(self):',
  pop: '        self.stack.pop()',
  topDef: '    def top(self):',
  top: '        return self.stack[-1][0]',
  minDef: '    def get_min(self):',
  min: '        return self.stack[-1][1]',
})

/** Independent check: keep the plain values and rescan them all for every minimum. */
export function bruteMin(ops: MinOp[]) {
  const vals: number[] = []
  const answers: number[] = []
  for (const o of ops) {
    if (o.t === 'push') vals.push(o.v)
    else if (o.t === 'pop') vals.pop()
    else answers.push(o.t === 'top' ? vals[vals.length - 1] : Math.min(...vals))
  }
  return { answers, vals }
}

export function buildMinStack(ops: MinOp[]): DModel {
  const stack: { v: number; low: number }[] = []
  const answers: number[] = []
  const steps: DStep[] = []
  let cur = ''
  const note = hintTracker()
  let fresh = false
  const emit = (line: number, msg: string, hint: string, extra: Record<number, string> = {}, o: { fresh?: boolean; pop?: number; phase?: number } = {}) => {
    const hints = note({ ...extra, [line]: hint }, fresh)
    fresh = false
    const top = stack[stack.length - 1]
    steps.push(mkStep(line, msg, cur, {
      kind: 'min', stack: stack.map((s) => ({ ...s })), fresh: !!o.fresh,
      op: o.pop === undefined ? undefined : { type: 'pop', id: String(o.pop) },
    }, [
      { label: 'SIZE', value: String(stack.length) },
      { label: 'MIN', value: top ? String(top.low) : '-' },
      { label: 'TOP', value: top ? String(top.v) : '-' },
    ], { hints, phase: o.phase }))
  }

  emit(P.at.stack, 'Empty stack. Every slot will carry its own copy of the running minimum, so the minimum never needs a scan.', 'stack: []')
  const pairs = () => `stack: ${stack.length ? short(stack.map((s) => `(${s.v},${s.low})`)) : '[]'}`
  for (const op of ops) {
    fresh = true
    cur = label(op)
    const top = stack[stack.length - 1]
    if (op.t === 'push') {
      const low = top ? Math.min(op.v, top.low) : op.v
      emit(P.at.low, top
        ? `Compare ${op.v} with the minimum below it (${top.low}). The new minimum is ${low}${low === top.low ? ': the old one still wins' : ': the new value takes over'}.`
        : `The stack is empty, so ${op.v} is the minimum of the only element.`, `low: ${low}`, {}, { phase: 0 })
      stack.push({ v: op.v, low })
      emit(P.at.append, `Store the pair (${op.v}, ${low}). While this slot exists, the minimum of the stack is ${low}.`, pairs(), {}, { fresh: true, phase: 1 })
    } else if (op.t === 'pop') {
      const gone = stack.pop()!
      emit(P.at.pop, stack.length
        ? `Pop ${gone.v}. The slot below still holds its own minimum ${stack[stack.length - 1].low}, so the minimum is restored with no recomputation.`
        : `Pop ${gone.v}. The stack is empty again.`, pairs(), {}, { pop: gone.v })
    } else if (op.t === 'top') {
      answers.push(top.v)
      emit(P.at.top, `top() returns the value half of the top pair: ${top.v}.`, `return: ${top.v}`)
    } else {
      answers.push(top.low)
      emit(P.at.min, `getMin() reads the second half of the top pair: ${top.low}. It is O(1) because the top slot already summarises everything below it.`, `return: ${top.low}`)
    }
  }

  const want = bruteMin(ops)
  const ok = JSON.stringify(answers) === JSON.stringify(want.answers) && JSON.stringify(stack.map((s) => s.v)) === JSON.stringify(want.vals)
  return {
    steps, code: P.code, fileName: 'min_stack.py',
    rounds: roundsOf(['COMPARE', 'STORE'], ['', 'Store the value with that minimum.']),
    problem: `LC 155 (extra classic pairing): ${ops.map(label).join(', ')}`,
    status: (s) => ({ label: s.op || 'start', invariant: 'Slot i stores min(values[0..i]). Slots are only added or removed at the top.' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Stored pair', kind: 'range' }, { label: 'Top / just pushed', kind: 'hot' }],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${answers.length} answer${answers.length === 1 ? '' : 's'} and final stack ${fmt(want.vals)}` : 'Mismatch with brute force',
      note: 'Brute force keeps only the raw values and rescans all of them for every minimum.',
    },
  }
}

const push = (v: number): MinOp => ({ t: 'push', v })
const pop: MinOp = { t: 'pop' }
const min: MinOp = { t: 'min' }
const top: MinOp = { t: 'top' }

export const minPresets: { label: string; ops: MinOp[] }[] = [
  { label: 'LC example', ops: [push(-2), push(0), push(-3), min, pop, top, min] },
  { label: 'Duplicate minimum', ops: [push(2), push(1), push(1), pop, min, pop, min] },
  { label: 'Descending', ops: [push(5), push(4), push(3), min, pop, min, pop, min] },
  { label: 'Size 1', ops: [push(5), min, pop, push(7), min] },
]
