/** Pure geometry and description helpers for GraphView. */

export interface Pt { x: number; y: number }

export interface EdgeGeometry {
  /** Line start, trimmed to the source node's rim. */
  x1: number; y1: number
  /** Line end, trimmed to the target rim (and to the arrow base when directed). */
  x2: number; y2: number
  /** Where to put the weight label. */
  mid: Pt
  /** Arrowhead polygon points as an SVG `points` string; empty when undirected. */
  arrow: string
  /** False when the nodes are too close for a line (shorter than the two rims plus the arrowhead). */
  visible: boolean
}

/**
 * Straight edge between two node centres.
 * `offset` shifts the line sideways (use it to separate a->b from b->a).
 * `head` is the arrowhead length; 0 means undirected.
 */
export function edgeGeometry(a: Pt, b: Pt, radius: number, head = 0, offset = 0): EdgeGeometry {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy)
  const len = dist || 1
  const ux = dx / len
  const uy = dy / len
  const nx = -uy * offset
  const ny = ux * offset
  const x1 = a.x + ux * radius + nx
  const y1 = a.y + uy * radius + ny
  const tipX = b.x - ux * radius + nx
  const tipY = b.y - uy * radius + ny
  const baseX = tipX - ux * head
  const baseY = tipY - uy * head
  const half = head * 0.45
  const arrow = head > 0
    ? [tipX, tipY, baseX - uy * half, baseY + ux * half, baseX + uy * half, baseY - ux * half]
        .map((n) => Math.round(n * 100) / 100).join(',')
    : ''
  const [px, py] = head > 0 ? [baseX, baseY] : [tipX, tipY]
  return { x1, y1, x2: px, y2: py, mid: { x: (a.x + b.x) / 2 + nx * 2, y: (a.y + b.y) / 2 + ny * 2 }, arrow, visible: dist > 2 * radius + head }
}

/** Per-edge sideways offsets: opposite directed edges (a->b and b->a) are pushed apart. */
export function edgeOffsets(edges: { from: string; to: string }[], directed: boolean, gap = 7): number[] {
  if (!directed) return edges.map(() => 0)
  const has = new Set(edges.map((e) => `${e.from}>${e.to}`))
  return edges.map((e) => (has.has(`${e.to}>${e.from}`) ? gap : 0))
}

export interface DescNode { id: string; state?: string; label?: string; badge?: string; role?: string }
export interface DescEdge { from: string; to: string; state?: string; weight?: number | string }

/** One-sentence summary for the diagram's aria-label. */
export function describeGraph(nodes: DescNode[], edgeCount: number, directed: boolean, pathEdges = 0, edges: DescEdge[] = []): string {
  const named = (s: string) => nodes.filter((n) => n.state === s).map((n) => n.id)
  const parts = [`${directed ? 'Directed' : 'Undirected'} graph with ${nodes.length} nodes and ${edgeCount} edges`]
  const add = (label: string, ids: string[]) => { if (ids.length) parts.push(`${label}: ${ids.join(', ')}`) }
  add('current', named('current'))
  add('source', named('source'))
  add('target', named('target'))
  add('in play', named('waiting'))
  add('done', named('done'))
  const text = nodes
    .filter((n) => n.label || n.badge || n.role)
    .map((n) => `${n.id}${n.role ? ` (${n.role})` : ''}${n.label ? ` ${n.label}` : ''}${n.badge ? ` [${n.badge}]` : ''}`)
  if (text.length) parts.push(`values: ${text.join(', ')}`)
  const sep = directed ? '>' : '-'
  const listed = edges
    .filter((e) => (e.state && e.state !== 'plain') || e.weight !== undefined)
    .map((e) => `${e.from}${sep}${e.to}${e.weight !== undefined ? ` ${e.weight}` : ''}${e.state && e.state !== 'plain' ? ` ${e.state}` : ''}`)
  if (listed.length) parts.push(`edges: ${listed.join(', ')}`)
  if (pathEdges && !listed.length) parts.push(`${pathEdges} highlighted ${pathEdges === 1 ? 'edge' : 'edges'}`)
  return parts.join('. ')
}
