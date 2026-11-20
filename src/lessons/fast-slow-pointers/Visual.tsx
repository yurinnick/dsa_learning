import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { LinkedList, type LLNode } from '../../components/visuals/LinkedList'
import type { VisualProps } from '../types'
import type { FSModel } from './model'

const id = (i: number) => `n${i}`

export default function Visual({ model, step }: VisualProps<FSModel>) {
  const racing = step.phase === 1
  const pointers = [
    { name: 'slow', at: step.slow },
    { name: 'fast', at: step.fast },
  ]
  const result = step.result
  const meet = racing ? step.meetAt : null
  const where = (i: number | null) => (i === null ? 'null' : model.shape === 'array' ? String(i) : model.vals[i])
  const summary = `Phase ${step.phase}. slow at ${where(step.slow)}, fast at ${where(step.fast)}.${
    meet !== null ? ` They met at ${where(meet)}.` : ''}${
    result !== null ? ` ${model.shape === 'array' ? 'Duplicate' : 'Result'}: ${where(result)}.` : ''}`

  if (model.shape === 'array') {
    const cells: ArrayCell[] = model.vals.map((value, i) => ({
      value,
      state: i === result ? 'answer' : i === meet ? 'soft' : undefined,
      pointers: pointers.filter((p) => p.at === i).map((p) => ({ name: p.name, hot: step.hot.includes(p.name as 'slow' | 'fast') })),
      tag: i === result ? 'duplicate' : i === meet ? 'meet' : undefined,
      tagHot: i === meet,
    }))
    return <ArrayStrip cells={cells} pointerLines={2} label={`nums. ${summary}`} />
  }

  const nodes: LLNode[] = model.vals.map((val, i) => ({
    id: id(i), val, next: model.next[i] === null ? null : id(model.next[i] as number),
    tone: i === result ? 'done' : i === meet ? 'hot' : undefined,
  }))
  return (
    <LinkedList
      lists={[{ nodes }]}
      pointers={pointers.map((p) => ({ name: p.name, at: p.at === null ? null : id(p.at) }))}
      hotPointers={step.hot}
      ariaLabel={`Linked list. ${summary}`}
    />
  )
}
