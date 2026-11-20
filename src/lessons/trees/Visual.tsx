import { useMemo } from 'react'
import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { Lane } from '../../components/visuals/Lane'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import type { TModel, TNode, TStep } from './model'
import './trees.css'

function toData(n: TNode, sub?: (id: string) => string): TreeNodeData {
  return {
    id: n.id, label: String(n.val), sub: sub?.(n.id),
    children: n.left || n.right ? [n.left && toData(n.left, sub), n.right && toData(n.right, sub)] : undefined,
  }
}

const walk = (n: TNode | null, f: (n: TNode, parent: TNode | null) => void, parent: TNode | null = null) => {
  if (!n) return
  f(n, parent)
  walk(n.left, f, n)
  walk(n.right, f, n)
}

function states(model: TModel, step: TStep, last: boolean, parentOf: Record<string, string | null>) {
  const nodes: Record<string, NodeState> = {}
  const edges: Record<string, EdgeState> = {}
  step.done.forEach((id) => { nodes[id] = 'done' })
  ;(model.kind === 'level' ? step.queue : step.stack).forEach((id) => { nodes[id] = 'path' })
  if (last && model.kind === 'diameter' && step.bestLen > 0) step.best.forEach((id) => { nodes[id] = 'answer' })
  if (step.current) nodes[step.current] = 'current'
  if (step.current) edges[step.current] = 'active'
  step.best.forEach((id, i) => {
    const prev = step.best[i - 1]
    if (prev === undefined) return
    edges[parentOf[id] === prev ? id : prev] = 'path'
  })
  return { nodes, edges }
}

const cells = (vals: number[], total = vals.length): ArrayCell[] =>
  Array.from({ length: total }, (_, i) => (i < vals.length ? { value: String(vals[i]), state: i === vals.length - 1 ? 'hot' : 'soft' } : { value: '', state: 'ghost' }))

export default function Visual({ model, step, index }: VisualProps<TModel>) {
  const { parentOf, val } = useMemo(() => {
    const parentOf: Record<string, string | null> = {}
    const val = new Map<string, number>()
    walk(model.root, (n, p) => { parentOf[n.id] = p?.id ?? null; val.set(n.id, n.val) })
    return { parentOf, val }
  }, [model.root])
  if (!model.root) return <p className="trees-empty" role="img" aria-label="Empty tree">Empty tree: root is None</p>
  const last = index === model.steps.length - 1
  const { nodes, edges } = states(model, step, last, parentOf)
  const data = toData(model.root, model.kind === 'diameter' ? (id) => (step.ret[id] === undefined ? '-' : `h=${step.ret[id]}`) : undefined)
  const chips = (ids: string[]) => ids.map((id) => ({ id: String(val.get(id)), current: id === step.current }))

  return (
    <>
      <Tree tree={data} nodeStates={nodes} edgeStates={edges} />
      {model.kind === 'level' ? (
        <Lane
          kind="queue" title={`Queue: ${step.queue.length} node${step.queue.length === 1 ? '' : 's'}`}
          hint={step.remaining ? `${step.remaining} left in this level` : 'between levels'} items={chips(step.queue)}
        />
      ) : (
        <Lane kind="stack" title={`Call stack: ${step.stack.length} frame${step.stack.length === 1 ? '' : 's'}`} hint="root to current node" items={chips(step.stack)} />
      )}
      {model.kind === 'dfs' && (
        <ArrayStrip label={`Output so far: ${step.out.join(', ') || 'empty'}`} cells={cells(step.out, model.size)} showTags={false} pointerLines={0} />
      )}
      {model.kind === 'level' && (
        <div className="trees-levels" role="group" aria-label={`Levels collected: ${JSON.stringify(step.levels)}`}>
          {[...step.levels, ...(step.level.length ? [step.level] : [])].map((vals, d) => (
            <div key={d}>
              <p className="trees-level-title">Level {d}</p>
              <ArrayStrip label={`Level ${d}`} cells={cells(vals).map((c) => (d < step.levels.length ? { ...c, state: 'answer' } : c))} showIndex={false} showTags={false} pointerLines={0} />
            </div>
          ))}
        </div>
      )}
    </>
  )
}
