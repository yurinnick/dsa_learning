import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import type { VisualProps } from '../types'
import type { BSModel } from './model'
import './binary-search.css'

export default function Visual({ model, step, index }: VisualProps<BSModel>) {
  const tags: Record<number, string> = {}
  for (const s of model.steps.slice(0, index + 1)) {
    if (s.kind === 'compare' || s.kind === 'compute') tags[s.mid] = s.tag
  }
  const revealAll = step.kind === 'done' ? model.allTags : null
  const cells: ArrayCell[] = model.vals.map((value, i) => {
    const active = i >= step.lo && i <= step.hi
    const isMid = i === step.mid
    const found = (step.kind === 'found' && isMid) || (step.kind === 'done' && i === step.lo)
    const pointer = [i === step.lo && 'lo', isMid && 'mid', i === step.hi && 'hi'].filter(Boolean).join('·')
    return {
      value,
      active,
      tone: found ? 'answer' : isMid ? 'hot' : active ? undefined : 'dim',
      index: model.showIndex ? String(i) : '',
      pointer,
      pointerHot: isMid && !found,
      tag: revealAll ? revealAll[i] : tags[i],
      tagHot: isMid && (step.kind === 'compare' || step.kind === 'compute'),
    }
  })
  return <ArrayStrip cells={cells} label="Array with the search range marked" />
}

export function Work({ step }: VisualProps<BSModel>) {
  if (!step.work) return null
  return (
    <div className="binary-search-work">
      <span className="label">HOURS PER PILE</span>
      {step.work.map((w) => <span key={w} className="chip chip--soft">{w}</span>)}
      <b>{step.workText}</b>
    </div>
  )
}
