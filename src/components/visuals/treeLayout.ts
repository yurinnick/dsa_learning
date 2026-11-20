/** Pure layout for the Tree kit: leaves take consecutive slots, parents sit centred over their children. */

export interface TreeNodeData {
  /** Unique across the whole forest; state maps are keyed by it. */
  id: string
  /** Text inside the node (defaults to the id). */
  label?: string
  /** Small second line inside the node, e.g. a segment-tree range "[0,3]". */
  sub?: string
  /** Label on the edge from the parent, e.g. a trie character. */
  edgeLabel?: string
  /** Trie end-of-word marker (double ring). */
  terminal?: boolean
  /**
   * Children left to right. A `null` keeps an empty slot so a lone binary-tree
   * child leans left or right; it only takes room when a sibling exists.
   */
  children?: (TreeNodeData | null)[]
}

export interface LayoutOptions {
  nodeW: number
  nodeH: number
  gapX: number
  gapY: number
  /** Outer padding. */
  pad?: number
}

export interface PlacedNode {
  id: string
  data: TreeNodeData
  parent: string | null
  depth: number
  /** Centre of the node. */
  x: number
  y: number
}

export interface PlacedEdge { from: string; to: string; label?: string }

export interface TreeLayout {
  nodes: PlacedNode[]
  edges: PlacedEdge[]
  width: number
  height: number
}

export function layoutTree(roots: TreeNodeData[], o: LayoutOptions): TreeLayout {
  const pad = o.pad ?? 8
  const slotW = o.nodeW + o.gapX
  const stepY = o.nodeH + o.gapY
  const nodes: PlacedNode[] = []
  const edges: PlacedEdge[] = []
  const seen = new Set<string>()
  let slot = 0
  let maxDepth = 0

  /** Returns the node's x in slot units. */
  function place(n: TreeNodeData, parent: string | null, depth: number): number {
    if (seen.has(n.id)) throw new Error(`Duplicate tree node id: ${n.id}`)
    seen.add(n.id)
    maxDepth = Math.max(maxDepth, depth)
    const kids = n.children ?? []
    const real = kids.filter((k): k is TreeNodeData => k !== null)
    let x: number
    const placed: PlacedNode = { id: n.id, data: n, parent, depth, x: 0, y: 0 }
    nodes.push(placed)
    if (real.length === 0) {
      x = slot++
    } else {
      const xs: number[] = []
      for (const k of kids) {
        if (k === null) {
          xs.push(slot++) // reserved gap (real.length > 0 here)
        } else {
          xs.push(place(k, n.id, depth + 1))
          edges.push({ from: n.id, to: k.id, label: k.edgeLabel })
        }
      }
      x = (xs[0] + xs[xs.length - 1]) / 2
    }
    placed.x = x
    return x
  }

  for (const r of roots) place(r, null, 0)

  const slots = Math.max(slot, 1)
  for (const p of nodes) {
    p.x = pad + o.nodeW / 2 + p.x * slotW
    p.y = pad + o.nodeH / 2 + p.depth * stepY
  }
  return {
    nodes,
    edges,
    width: pad * 2 + slots * o.nodeW + (slots - 1) * o.gapX,
    height: pad * 2 + (maxDepth + 1) * o.nodeH + maxDepth * o.gapY,
  }
}

/** Ids in breadth-first order over the children (nulls skipped): index i is the heap array slot for a complete tree. */
export function levelOrder(layout: TreeLayout): string[] {
  const kids = new Map<string | null, string[]>()
  for (const n of layout.nodes) kids.set(n.parent, [...(kids.get(n.parent) ?? []), n.id])
  const out: string[] = []
  const queue = [...(kids.get(null) ?? [])]
  for (let i = 0; i < queue.length; i++) {
    out.push(queue[i])
    queue.push(...(kids.get(queue[i]) ?? []))
  }
  return out
}
