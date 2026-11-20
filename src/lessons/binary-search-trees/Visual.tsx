import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { Lane } from '../../components/visuals/Lane'
import { Tree, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import type { BNode, BstModel } from './model'
import './binary-search-trees.css'

const toData = (n: BNode): TreeNodeData => ({
  id: n.id, label: String(n.val),
  children: n.left || n.right ? [n.left ? toData(n.left) : null, n.right ? toData(n.right) : null] : undefined,
})

const find = (n: BNode | null, id: string): number | undefined =>
  n ? (n.id === id ? n.val : find(n.left, id) ?? find(n.right, id)) : undefined

export default function Visual({ model, step, index }: VisualProps<BstModel>) {
  const { root } = step
  const cur = Object.keys(step.states).find((id) => step.states[id] === 'current')
  const curVal = cur === undefined ? undefined : find(root, cur)
  return (
    <>
      {root ? (
        <Tree
          tree={toData(root)} nodeStates={step.states} edgeStates={step.edges}
          ariaLabel={`Binary search tree, step ${index + 1}. ${curVal === undefined ? '' : `Current node ${curVal}. `}${step.msg}`}
        />
      ) : (
        <p className="binary-search-trees-empty">Empty tree</p>
      )}
      {step.bounds && <Bounds {...step.bounds} />}
      {step.stack && (
        <Lane
          kind="stack" title={`Stack: ${step.stack.length}`} hint="nodes waiting for their left subtree to finish"
          items={step.stack.map((v) => ({ id: String(v), current: v === curVal }))}
        />
      )}
      {step.ribbon && <Ribbon model={model} ribbon={step.ribbon} />}
    </>
  )
}

function Bounds({ lo, hi, val }: { lo: string; hi: string; val: string | null }) {
  return (
    <div className="binary-search-trees-bounds" role="group" aria-label={`Allowed window: greater than ${lo} and less than ${hi}${val ? `, testing ${val}` : ', empty child'}`}>
      <span className="label">WINDOW</span>
      <span className="chip chip--soft">{lo}</span>
      <span aria-hidden="true">&lt;</span>
      <b className="binary-search-trees-val">{val ?? 'empty'}</b>
      <span aria-hidden="true">&lt;</span>
      <span className="chip chip--soft">{hi}</span>
    </div>
  )
}

/** Inorder output so far; slots for the values still to come stay empty. */
function Ribbon({ model, ribbon }: { model: BstModel; ribbon: number[] }) {
  const cells: ArrayCell[] = Array.from({ length: model.size }, (_, i) => ({
    value: i < ribbon.length ? String(ribbon[i]) : '',
    state: i >= ribbon.length ? 'ghost' : i === ribbon.length - 1 ? 'hot' : 'soft',
    index: String(i + 1),
  }))
  return <ArrayStrip cells={cells} label="Sorted ribbon: values counted so far in inorder" showTags={false} />
}
