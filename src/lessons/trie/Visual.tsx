import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import { spelled, type TrieModel, type TrieStep } from './model'

function ids(n: TreeNodeData): string[] {
  return [n.id, ...(n.children ?? []).flatMap((k) => (k ? ids(k) : []))]
}



export default function Visual({ step }: VisualProps<TrieModel>) {
  const onPath = new Set(step.path)
  const won = new Set(step.win)
  const dead = new Set(step.dead)
  const nodeStates: Record<string, NodeState> = {}
  const edgeStates: Record<string, EdgeState> = {}
  for (const id of ids(step.tree)) {
    if (won.has(id)) nodeStates[id] = 'answer'
    else if (id === step.cur) nodeStates[id] = 'current'
    else if (dead.has(id)) nodeStates[id] = 'pruned'
    else if (onPath.has(id)) nodeStates[id] = 'path'
    if (id === step.cur) edgeStates[id] = 'active'
    else if (onPath.has(id)) edgeStates[id] = 'path'
  }
  return (
    <>
      <Letters step={step} />
      <Tree
        tree={step.tree} nodeStates={nodeStates} edgeStates={edgeStates}
        ariaLabel={summary(step)}
      />
    </>
  )
}

function Letters({ step }: { step: TrieStep }) {
  const pos = Math.min(step.path.length - 1, step.word.length)
  const cells: ArrayCell[] = step.word
    ? [...step.word].map((c, i) => ({
      value: c,
      state: step.win.length ? 'answer' : i < pos ? 'soft' : i === pos ? 'hot' : 'plain',
      pointers: i === pos ? [{ name: 'next', hot: true }] : [],
    }))
    : [{ value: '', state: 'ghost' }]
  return (
    <ArrayStrip
      cells={cells} caption={step.op}
      label={`${step.op}: ${step.word ? `${pos} of ${step.word.length} letters consumed` : 'empty word'}`}
    />
  )
}

function summary(s: TrieStep) {
  const parts = [`Trie with ${s.nodes} node${s.nodes === 1 ? '' : 's'} storing ${s.words} word${s.words === 1 ? '' : 's'}`, s.op]
  parts.push(`current prefix "${spelled(s.cur)}"`)
  if (s.dead.length) parts.push(`${s.dead.length} dead end${s.dead.length === 1 ? '' : 's'}`)
  if (s.win.length) parts.push('match found')
  if (s.msg) parts.push(s.msg)
  return parts.join('. ')
}
