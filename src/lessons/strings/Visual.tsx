import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { DpTable, type DpCell } from '../../components/visuals/DpTable'
import type { VisualProps } from '../types'
import type { KmpModel, KmpStep, RkModel, RkStep, StrModel } from './model'
import './strings.css'

const ghost: ArrayCell = { value: '', state: 'ghost' }

function KmpVisual({ model, step }: { model: KmpModel; step: KmpStep }) {
  const { text, pat } = model
  const { i, k, off, pair, kind, phase } = step
  const m = pat.length
  const n = text.length
  const done = kind === 'found'
  const top: ArrayCell[] = [...text].map((c, col) => {
    const matched = col >= off && col < off + k
    return {
      value: c,
      state: matched ? (done ? 'answer' : 'soft') : pair && col === i ? 'hot' : col < off ? 'dim' : 'plain',
      pointers: col === i && kind !== 'done' ? [{ name: 'i', hot: true }] : [],
    }
  })
  const bottom: ArrayCell[] = Array.from({ length: n }, (_, col) => {
    const j = col - off
    if (j < 0 || j >= m) return ghost
    return {
      value: pat[j],
      state: j < k ? (done ? 'answer' : 'soft') : pair && j === k ? 'hot' : 'plain',
      pointers: j === k && kind !== 'found' ? [{ name: 'k', hot: pair }] : [],
      tag: pair && j === k ? (text[i] === pat[k] ? '=' : '≠') : undefined,
      tagHot: pair && j === k,
    }
  })
  const lpsRow: DpCell[] = pat.length ? [...pat].map((_, j) => ({
    value: step.lps[j],
    base: j === 0,
    state: kind === 'store' && phase === 'lps' && j === i ? 'current' : pair && j === k - 1 && kind === 'fall' ? 'from' : undefined,
  })) : []
  const lpsPhase = phase === 'lps'
  const label = `${lpsPhase ? 'Pattern scanned against itself' : 'Text and pattern'}: ${k} characters matched, reading column ${i}`
  return (
    <div className="strings-stack">
      <ArrayStrip
        label={label} cells={top} caption={lpsPhase ? 'p (scanned, i)' : 's (text, i)'}
        below={{ cells: bottom, caption: lpsPhase ? 'p prefix (k)' : 'p (pattern, k)' }}
      />
      <DpTable
        label="Failure table lps" cells={lpsRow} rowHeaders={['lps']} colHeaders={[...pat]}
        recurrence="lps[j] = length of the longest proper prefix of p[:j+1] that is also a suffix"
      />
    </div>
  )
}

function RkVisual({ model, step }: { model: RkModel; step: RkStep }) {
  const { text, pat } = model
  const m = pat.length
  const { i, kind } = step
  const fits = m <= text.length
  const hit = step.hs !== null && step.hs === step.hp
  const end = i + m
  const top: ArrayCell[] = [...text].map((c, col) => {
    const inWin = fits && step.hs !== null && col >= i && col < end
    return {
      value: c,
      state: kind === 'found' && inWin ? 'answer' : kind === 'verify' && inWin ? (col - i === step.bad ? 'hot' : col - i < step.bad ? 'soft' : 'plain') : col < i && fits ? 'dim' : 'plain',
      pointers: col === i && fits && step.hs !== null ? [{ name: 'i', hot: true }] : [],
      tag: kind === 'roll' ? (col === i ? 'out' : col === end ? 'in' : undefined) : undefined,
      tagHot: kind === 'roll',
    }
  })
  const bottom: ArrayCell[] = Array.from({ length: text.length }, (_, col) => {
    const j = col - i
    if (!fits || step.hs === null || j < 0 || j >= m) return ghost
    return { value: pat[j], state: kind === 'found' ? 'answer' : kind === 'verify' && j < step.bad ? 'soft' : kind === 'verify' && j === step.bad ? 'hot' : 'plain' }
  })
  if (!fits) {
    // Show the pattern off to the side: it has no alignment to draw.
    bottom.splice(0, bottom.length, ...[...pat].slice(0, text.length).map((c): ArrayCell => ({ value: c, state: 'dim' })))
  }
  const ranges: ArrayRange[] = fits && step.hs !== null ? [{ from: i, to: end - 1, label: `hs = ${step.hs}`, hot: hit }] : []
  const below: ArrayRange[] = step.hp !== null && fits && step.hs !== null ? [{ from: i, to: end - 1, label: `hp = ${step.hp}`, hot: hit }] : []
  const label = `Text and pattern, window starts at ${i}${step.hs === null ? ', hashes not computed yet' : `, window hash ${step.hs}, pattern hash ${step.hp}`}`
  return (
    <ArrayStrip
      label={label} cells={top} ranges={ranges} caption="s (text)" windowLanes={1}
      below={{ cells: bottom, ranges: below, caption: fits ? 'p (pattern)' : 'p (does not fit)' }}
    />
  )
}

export default function Visual({ model, step }: VisualProps<StrModel>) {
  return model.kind === 'kmp'
    ? <KmpVisual model={model} step={step as KmpStep} />
    : <RkVisual model={model} step={step as RkStep} />
}

export function Work({ model, step }: VisualProps<StrModel>) {
  if (model.kind !== 'rk') return null
  const { formula } = step as RkStep
  return formula ? <div className="strings-formula"><span className="label">ARITHMETIC</span><code>{formula}</code></div> : null
}
