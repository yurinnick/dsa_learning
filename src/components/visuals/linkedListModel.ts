/** Pure helpers for the LinkedList kit: link classification and the aria summary. */

export interface LLNode {
  id: string
  val: string | number
  /** Id of the next node, or null/undefined for the null terminator. */
  next?: string | null
  /** Doubly linked lists only: id of the previous node. */
  prev?: string | null
  /** hot = being processed, dim = ruled out, detached = unlinked, dummy = sentinel. */
  tone?: 'hot' | 'dim' | 'detached' | 'dummy' | 'done'
}

export interface LLList { label?: string; nodes: LLNode[] }

/** How a node's `next` link is drawn. */
export type LinkKind = 'adjacent' | 'null' | 'back' | 'jump'

export interface LinkInfo { kind: LinkKind; to?: string }

/**
 * Classifies each node's next link by display position.
 * adjacent: points at the node drawn right after it (an arrow).
 * null: no next (null terminator). back: points at itself or an earlier node
 * of the same list (cycle). jump: anything else (skips ahead, other list).
 */
export function classifyLinks(lists: LLList[]): Map<string, LinkInfo> {
  const pos = new Map<string, { l: number; i: number }>()
  lists.forEach((list, l) => list.nodes.forEach((n, i) => pos.set(n.id, { l, i })))
  const out = new Map<string, LinkInfo>()
  lists.forEach((list, l) =>
    list.nodes.forEach((n, i) => {
      if (n.next == null) return void out.set(n.id, { kind: 'null' })
      const t = pos.get(n.next)
      if (!t) return void out.set(n.id, { kind: 'null' })
      if (t.l === l && t.i === i + 1) out.set(n.id, { kind: 'adjacent', to: n.next })
      else if (t.l === l && t.i <= i) out.set(n.id, { kind: 'back', to: n.next })
      else out.set(n.id, { kind: 'jump', to: n.next })
    }),
  )
  return out
}

export interface LLPointer { name: string; at: string | null }

/** One-sentence state summary for the diagram's aria-label. */
export function summarize(lists: LLList[], pointers: LLPointer[], doubly: boolean): string {
  const links = classifyLinks(lists)
  const parts = lists.map((list, i) => {
    const seq = list.nodes.map((n) => {
      const l = links.get(n.id)
      const tag = n.tone === 'dummy' ? ' (dummy)' : n.tone === 'detached' ? ' (detached)' : ''
      const tail =
        l?.kind === 'null' ? ' then null' : l?.kind === 'back' ? ` then back to ${l.to}` : l?.kind === 'jump' ? ` then jumps to ${l.to}` : ''
      return `${n.val}${tag}${tail}`
    })
    const name = list.label ?? (lists.length > 1 ? `List ${i + 1}` : 'List')
    return `${name}: ${seq.join(', ') || 'empty'}`
  })
  const byId = new Map(lists.flatMap((l) => l.nodes).map((n) => [n.id, n]))
  const ptrs = pointers.map((p) => `${p.name} at ${p.at == null ? 'null' : (byId.get(p.at)?.val ?? p.at)}`)
  return `${doubly ? 'Doubly' : 'Singly'} linked. ${parts.join('. ')}.${ptrs.length ? ` Pointers: ${ptrs.join(', ')}.` : ''}`
}
