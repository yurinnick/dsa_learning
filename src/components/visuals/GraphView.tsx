import './GraphView.css'
import { describeGraph, edgeGeometry, edgeOffsets } from './graphLayout'

export type NodeState = 'unseen' | 'waiting' | 'current' | 'done' | 'source' | 'target'
export type EdgeState = 'plain' | 'tree' | 'examined' | 'path' | 'mst' | 'removed' | 'bridge'

export interface GraphNode {
  id: string
  /** Centre, in canvas units (default canvas 560 x 360). */
  x: number
  y: number
  /** Default 'unseen'. blue = in play, orange = current, ink = finished. */
  state?: NodeState
  /** Marks the start or end node with a ring drawn over any state (so a source can also be current or done). */
  role?: 'source' | 'target'
  /**
   * Text under the node: distance, order, discovery time... Also shown in the side table.
   * Keep it to about 6 characters; keep nodes at least R + 20 (44) canvas units from the canvas edge.
   */
  label?: string
  /** Small text (about 3 characters) at the node's upper right: colour, component id, rank... */
  badge?: string
  /** @deprecated Use `state: 'waiting'`. Kept for graph-traversal. */
  seen?: boolean
  /** @deprecated Use `state: 'done'`. */
  done?: boolean
  /** @deprecated Use `state: 'current'`. */
  current?: boolean
}

export interface GraphEdge {
  from: string
  to: string
  /** Default 'plain'. */
  state?: EdgeState
  /** Weight or capacity drawn on the edge. */
  weight?: number | string
  /** @deprecated Use `state` ('checked' is 'examined'). */
  tone?: 'tree' | 'checked'
}

export interface GraphViewProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
  /** Draw arrowheads from `from` to `to`. Default false. */
  directed?: boolean
  /** Overrides the generated aria-label. Default is built from node and edge states. */
  ariaLabel?: string
  /** Shows the side table (one cell per node: id and label) under this title. Omit to hide it. */
  tableTitle?: string
  /** Canvas size in the units used by node x/y. Scaled to the container width. Default 560 x 360. */
  width?: number
  height?: number
}

const R = 24
const HEAD = 11

export function nodeState(n: GraphNode): NodeState {
  return n.state ?? (n.current ? 'current' : n.done ? 'done' : n.seen ? 'waiting' : 'unseen')
}

export function edgeState(e: GraphEdge): EdgeState {
  return e.state ?? (e.tone === 'checked' ? 'examined' : e.tone ?? 'plain')
}

/**
 * Presentational node-link diagram. Every visual fact comes from props, so a lesson maps one
 * trace step to one render. The SVG scales to the container width (no horizontal overflow).
 *
 * @example
 * <GraphView
 *   directed
 *   nodes={[
 *     { id: 'A', x: 80, y: 180, state: 'source', label: '0' },
 *     { id: 'B', x: 280, y: 90, state: 'current', label: '4' },
 *   ]}
 *   edges={[{ from: 'A', to: 'B', weight: 4, state: 'path' }]}
 *   tableTitle="dist"
 * />
 */
export function GraphView({ nodes, edges, directed = false, ariaLabel, tableTitle, width = 560, height = 360 }: GraphViewProps) {
  const pos = new Map(nodes.map((n) => [n.id, n]))
  const offsets = edgeOffsets(edges, directed)
  const hot = new Set<EdgeState>(['path', 'mst', 'bridge', 'tree'])
  const highlighted = edges.filter((e) => hot.has(edgeState(e))).length
  const label = ariaLabel ?? describeGraph(
    nodes.map((n) => ({ id: n.id, state: nodeState(n), label: n.label, badge: n.badge, role: n.role })),
    edges.length, directed, highlighted,
    edges.map((e) => ({ from: e.from, to: e.to, state: edgeState(e), weight: e.weight })),
  )
  return (
    <div className="gv-row">
      <div className="gv-wrap" style={{ ['--gv-w' as string]: `${width}px` }}>
        <svg className="gv-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
          {edges.map((e, i) => {
            const a = pos.get(e.from)
            const b = pos.get(e.to)
            if (!a || !b) return null
            const st = edgeState(e)
            const g = edgeGeometry(a, b, R, directed ? HEAD : 0, offsets[i])
            return (
              <g key={`${i}:${e.from}>${e.to}`}>
                {g.visible && <line className={`gv-edge gv-edge--${st}`} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} />}
                {directed && g.visible && <polygon className={`gv-arrow gv-arrow--${st}`} points={g.arrow} />}
                {e.weight !== undefined && (
                  <text className={`gv-weight gv-weight--${st}`} x={g.mid.x} y={g.mid.y} dominantBaseline="central">{e.weight}</text>
                )}
              </g>
            )
          })}
          {nodes.map((n) => {
            const st = nodeState(n)
            return (
              <g key={n.id}>
                {n.role && <circle className={`gv-ring gv-ring--${n.role}`} cx={n.x} cy={n.y} r={R + 5} />}
                <circle className={`gv-node gv-node--${st}`} cx={n.x} cy={n.y} r={R} />
                <text className={`gv-id gv-id--${st}`} x={n.x} y={n.y}>{n.id}</text>
                {n.label && (() => {
                  const lp = labelSpot(n, edges, pos, R)
                  return <text className="gv-sub" x={lp.x} y={lp.y} dominantBaseline="central">{n.label}</text>
                })()}
                {n.badge && <text className="gv-badge" x={n.x + R * 0.95} y={n.y - R * 1.3}>{n.badge}</text>}
              </g>
            )
          })}
        </svg>
      </div>
      {tableTitle !== undefined && (
        <div className="gv-table">
          <span className="label gv-table-title">{tableTitle}</span>
          <div className="gv-cells">
            {nodes.map((n) => {
              const st = nodeState(n)
              return (
                <div key={n.id} className={`gv-cell${st === 'current' ? ' gv-cell--current' : n.label ? ' gv-cell--set' : ''}`}>
                  <b>{n.id}</b><span>{n.label || '-'}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/** Picks the spot around a node (below first) whose direction is farthest from every incident edge, so no edge crosses the label. */
function labelSpot(
  n: { id: string; x: number; y: number }, edges: { from: string; to: string }[],
  pos: Map<string, { x: number; y: number }>, r: number,
): { x: number; y: number } {
  const dirs: number[] = []
  for (const e of edges) {
    const other = e.from === n.id ? pos.get(e.to) : e.to === n.id ? pos.get(e.from) : undefined
    if (other) dirs.push(Math.atan2(other.y - n.y, other.x - n.x))
  }
  const dist = r + 17
  let best = Math.PI / 2
  let bestScore = -1
  for (let k = 0; k < 16; k++) {
    const a = Math.PI / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8) // below first, then alternating outward
    let m = Math.PI
    for (const d of dirs) {
      let diff = Math.abs(a - d) % (2 * Math.PI)
      if (diff > Math.PI) diff = 2 * Math.PI - diff
      m = Math.min(m, diff)
    }
    const score = Math.min(m, 0.7) - k * 0.001 // good enough once ~40 degrees clear; prefer below
    if (score > bestScore) { bestScore = score; best = a }
  }
  const dx = Math.cos(best) * dist * 1.25
  return { x: n.x + dx, y: n.y + Math.sin(best) * dist }
}
