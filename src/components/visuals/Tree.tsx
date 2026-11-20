import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrayStrip, type ArrayCell, type CellState } from './ArrayStrip'
import { layoutTree, levelOrder, type PlacedNode, type TreeNodeData } from './treeLayout'
import './Tree.css'

export type { TreeNodeData } from './treeLayout'
export type NodeState = 'unseen' | 'current' | 'visited' | 'done' | 'path' | 'pruned' | 'answer'
export type EdgeState = 'plain' | 'path' | 'active'

export interface TreeProps {
  /** One root, or several for a forest (union-find). Binary trees use `null` for a missing child. */
  tree: TreeNodeData | TreeNodeData[]
  /** State per node id; missing ids are `unseen`. */
  nodeStates?: Record<string, NodeState>
  /** State of the edge INTO a node, keyed by that (child) node id; missing is `plain`. */
  edgeStates?: Record<string, EdgeState>
  /** Also draw the backing array (heaps): nodes in level order, so index i is array slot i. */
  showArray?: boolean
  /** Overrides the generated summary read by screen readers. */
  ariaLabel?: string
}

const SIZE = { circle: { nodeW: 44, nodeH: 44, gapX: 12, gapY: 36 }, box: { nodeW: 76, nodeH: 48, gapX: 10, gapY: 36 } }
const MIN_SCALE = 0.75

/** Scales down to the container width, never below MIN_SCALE (then the kit scrolls inside its own box). */
function useFitScale(width: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(Math.max(MIN_SCALE, Math.min(1, el.clientWidth / width)))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return { ref, scale }
}

const name = (n: PlacedNode) => n.data.label ?? n.data.id

/** Character counts of every node label (the longest decides node width). */
function nodeLabels(roots: TreeNodeData[]): number[] {
  const out: number[] = []
  const walk = (n: TreeNodeData | null) => {
    if (!n) return
    out.push((n.label ?? n.id).length)
    n.children?.forEach(walk)
  }
  roots.forEach(walk)
  return out
}

function summary(nodes: PlacedNode[], states: Record<string, NodeState>, edges: { label?: string }[]) {
  const list = (s: NodeState) => nodes.filter((n) => states[n.id] === s).map(name).join(', ')
  const parts = [`Tree with ${nodes.length} node${nodes.length === 1 ? '' : 's'}`]
  for (const [s, word] of [['current', 'Current'], ['path', 'On path'], ['visited', 'Visited'], ['done', 'Finished'], ['pruned', 'Pruned'], ['answer', 'Answer']] as const) {
    const l = list(s)
    if (l) parts.push(`${word}: ${l}`)
  }
  const ends = nodes.filter((n) => n.data.terminal)
  if (ends.length) parts.push(`${ends.length} end-of-word node${ends.length === 1 ? '' : 's'}: ${ends.map(name).join(', ')}`)
  const edgeLabels = edges.filter((e) => e.label).map((e) => e.label)
  if (edgeLabels.length) parts.push(`Edge labels: ${edgeLabels.join(', ')}`)
  return parts.join('. ')
}

/**
 * Positioned-node tree for binary trees, tries, heaps, segment trees, recursion trees and DSU forests.
 * Purely presentational: every node and edge state comes from props. Scales to fit narrow containers.
 *
 * @example
 * <Tree
 *   tree={{ id: 'r', label: '5', children: [{ id: 'a', label: '3' }, null] }}
 *   nodeStates={{ r: 'visited', a: 'current' }}
 *   edgeStates={{ a: 'active' }}
 * />
 * // Trie: give children `edgeLabel: 'c'` and `terminal: true` on word ends.
 * // Segment tree: give nodes `label` (value) and `sub` (range). Heap: add `showArray`.
 * // Backtracking: mark dead branches 'pruned' and solutions 'answer'.
 */
export function Tree({ tree, nodeStates = {}, edgeStates = {}, showArray = false, ariaLabel }: TreeProps) {
  const roots = useMemo(() => (Array.isArray(tree) ? tree : [tree]), [tree])
  const boxed = useMemo(() => {
    const walk = (n: TreeNodeData | null): boolean => !!n && (n.sub !== undefined || (n.children ?? []).some(walk))
    return roots.some(walk)
  }, [roots])
  const dims = useMemo(() => {
    const base = SIZE[boxed ? 'box' : 'circle']
    const longest = Math.max(0, ...nodeLabels(roots))
    return { ...base, nodeW: Math.max(base.nodeW, longest * 10 + 12) }
  }, [roots, boxed])
  const layout = useMemo(() => {
    const l = layoutTree(roots, dims)
    return { ...l, byId: new Map(l.nodes.map((n) => [n.id, n])) }
  }, [roots, dims])
  const fit = useFitScale(layout.width)
  const at = (id: string) => layout.byId.get(id)!
  const label = ariaLabel ?? summary(layout.nodes, nodeStates, layout.edges)
  const radius = boxed ? undefined : dims.nodeH / 2

  const CELL: Partial<Record<NodeState, CellState>> = { current: 'hot', pruned: 'dim', answer: 'answer', visited: 'soft', path: 'soft', done: 'soft' }
  const cells: ArrayCell[] = showArray
    ? levelOrder(layout).map((id, i) => ({ value: name(at(id)), index: String(i), state: CELL[nodeStates[id] ?? 'unseen'] ?? 'plain' }))
    : []

  return (
    <div className="tree">
      <div className="tree-wrap" ref={fit.ref}>
        <div className="tree-sizer" style={{ width: layout.width * fit.scale, height: layout.height * fit.scale }}>
        <div className="tree-scale" style={{ width: layout.width, transform: `scale(${fit.scale})` }}>
          <div className="tree-canvas" role="img" aria-label={label} style={{ width: layout.width, height: layout.height }}>
            <svg className="tree-edges" width={layout.width} height={layout.height} aria-hidden="true">
              {layout.edges.map((e) => {
                const a = at(e.from)
                const b = at(e.to)
                return <line key={e.to} className={`tree-edge tree-edge--${edgeStates[e.to] ?? 'plain'}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
              })}
            </svg>
            {layout.edges.map((e) =>
              e.label ? (
                <span key={`l${e.to}`} className={`tree-edge-label tree-edge-label--${edgeStates[e.to] ?? 'plain'}`} style={{ left: (at(e.from).x + at(e.to).x) / 2, top: (at(e.from).y + at(e.to).y) / 2 }}>
                  {e.label}
                </span>
              ) : null,
            )}
            {layout.nodes.map((n) => {
              const s = nodeStates[n.id] ?? 'unseen'
              return (
                <div
                  key={n.id}
                  className={`tree-node tree-node--${s}${boxed ? ' tree-node--box' : ''}${n.data.terminal ? ' tree-node--terminal' : ''}`}
                  style={{ left: n.x - dims.nodeW / 2, top: n.y - dims.nodeH / 2, width: dims.nodeW, height: dims.nodeH, borderRadius: radius }}
                  title={name(n)}
                >
                  <span className="tree-node-label">{name(n)}</span>
                  {n.data.sub ? <span className="tree-node-sub">{n.data.sub}</span> : null}
                </div>
              )
            })}
          </div>
        </div>
        </div>
      </div>
      {showArray ? <ArrayStrip cells={cells} label="Backing array" /> : null}
    </div>
  )
}
