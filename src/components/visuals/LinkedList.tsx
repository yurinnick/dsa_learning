import './LinkedList.css'
import { classifyLinks, summarize, type LLList, type LLNode, type LLPointer } from './linkedListModel'

export type { LLList, LLNode, LLPointer } from './linkedListModel'

export interface LinkedListProps {
  /** One or more lists (merge/reorder show several). Node display order = array order. */
  lists: LLList[]
  /** Named pointers (prev, cur, next, slow, fast, head, tail, dummy...). `at: null` means pointing at null. */
  pointers?: LLPointer[]
  /** Pointer names drawn orange (current/hot); others blue. Default: none. */
  hotPointers?: string[]
  /** Pointer names drawn below the nodes instead of above. Default: `next`, `tail`. */
  below?: string[]
  /** Doubly linked: draws a second (prev) arrow on every link whose `prev` matches. */
  doubly?: boolean
  /** Links being rewired, as node ids; the `next` link leaving each node is highlighted orange. */
  hotLinks?: string[]
  /** Doubly only: the reverse arrow drawn right after node X is X's successor's `prev` link, so list the successor's id. */
  hotPrevLinks?: string[]
  /** Overrides the generated aria-label. */
  ariaLabel?: string
}

/**
 * Presentational singly/doubly linked list built from a step snapshot.
 * Adjacent nodes get an arrow; a `next` that points backwards (cycle) or
 * elsewhere (skip, other list) gets a labelled jump badge under the node; no
 * `next` draws a null terminator. A `next` pointing at the node just before
 * (in-place reversal) is a left-pointing arrow, not a cycle badge. Tone
 * `detached`/`dummy` render dashed. Rows never wrap: a long list scrolls
 * horizontally inside the visual (focusable), so no arrow dangles. Pointer chips and badges are
 * absolutely positioned, so they never change node alignment.
 *
 * @example
 * <LinkedList
 *   lists={[{ nodes: [
 *     { id: 'a', val: 1, next: 'b' }, { id: 'b', val: 2, next: 'c' },
 *     { id: 'c', val: 3, next: 'b' } ] }]}
 *   pointers={[{ name: 'slow', at: 'b' }, { name: 'fast', at: 'c' }]}
 *   hotPointers={['fast']}
 * />
 */
export function LinkedList({
  lists, pointers = [], hotPointers = [], below = ['next', 'tail'], doubly = false,
  hotLinks = [], hotPrevLinks = [], ariaLabel,
}: LinkedListProps) {
  const links = classifyLinks(lists)
  const ids = new Set(lists.flatMap((l) => l.nodes.map((n) => n.id)))
  const nullPtrs = pointers.filter((p) => p.at == null || !ids.has(p.at))
  const hotL = new Set(hotLinks)
  const hotPrevL = new Set(hotPrevLinks)
  const hotP = new Set(hotPointers)
  const belowSet = new Set(below)
  const extra = [
    hotLinks.length ? ` Rewiring: next of ${hotLinks.map((id) => byVal(lists, id)).join(', ')}.` : '',
    hotPointers.length ? ` Active pointers: ${hotPointers.join(', ')}.` : '',
  ].join('')
  const label = ariaLabel ?? summarize(lists, pointers, doubly) + extra

  const chips = (id: string, side: 'above' | 'below') =>
    pointers
      .filter((p) => p.at === id && (belowSet.has(p.name) ? 'below' : 'above') === side)
      .map((p) => <PointerChip key={p.name} name={p.name} hot={hotP.has(p.name)} />)

  const renderNode = (n: LLNode, list: LLList, i: number) => {
    const info = links.get(n.id)
    const nextNode = list.nodes[i + 1]
    const nextInfo = nextNode ? links.get(nextNode.id) : undefined
    // next node's `next` points back at this node: reversed link, drawn in this gap
    const reversed = !!nextNode && nextInfo?.kind === 'back' && nextInfo.to === n.id
    const isReversedSelf = info?.kind === 'back' && info.to === list.nodes[i - 1]?.id
    const prevBack = doubly && !!nextNode && nextNode.prev === n.id && info?.kind !== 'null'
    const hot = hotL.has(n.id)
    const nodeCls = `linkedlist-node${n.tone ? ` linkedlist-node--${n.tone}` : ''}`
    const badge = info && (info.kind === 'jump' || (info.kind === 'back' && !isReversedSelf))
    return (
      <li className="linkedlist-item" key={n.id}>
        <div className="linkedlist-cell">
          <div className="linkedlist-ptrs linkedlist-ptrs--above">{chips(n.id, 'above')}</div>
          <div className={nodeCls}>{n.val}</div>
          <div className="linkedlist-ptrs linkedlist-ptrs--below">
            {chips(n.id, 'below')}
            {badge && (
              <span className={`linkedlist-jump linkedlist-jump--${info.kind}${hot ? ' linkedlist-jump--hot' : ''}`}>
                {info.kind === 'back' ? 'loops to' : 'next to'} {byVal(lists, info.to!)}
              </span>
            )}
          </div>
        </div>
        {(info?.kind === 'adjacent' || info?.kind === 'null' || nextNode) && (
          <div className="linkedlist-link" aria-hidden="true">
            <span className={`linkedlist-arrow${info?.kind === 'adjacent' || info?.kind === 'null' ? '' : ' linkedlist-arrow--gap'}${hot ? ' linkedlist-arrow--hot' : ''}`} />
            {info?.kind === 'null' && <span className="linkedlist-null">null</span>}
            {reversed && <span className={`linkedlist-arrow linkedlist-arrow--rev${hotL.has(nextNode.id) ? ' linkedlist-arrow--hot' : ''}`} />}
            {prevBack && <span className={`linkedlist-arrow linkedlist-arrow--rev${hotPrevL.has(nextNode.id) ? ' linkedlist-arrow--hot' : ''}`} />}
          </div>
        )}
      </li>
    )
  }

  return (
    <div className="linkedlist" role="img" aria-label={label} tabIndex={0}>
      {lists.map((list, li) => (
        <div className="linkedlist-list" key={li}>
          {list.label && <div className="linkedlist-label">{list.label}</div>}
          <ul className="linkedlist-row">
            {list.nodes.map((n, i) => renderNode(n, list, i))}
            {list.nodes.length === 0 && <li className="linkedlist-empty">empty</li>}
          </ul>
        </div>
      ))}
      {nullPtrs.length > 0 && (
        <div className="linkedlist-nullptrs">
          {nullPtrs.map((p) => <PointerChip key={p.name} name={`${p.name} = null`} hot={hotP.has(p.name)} />)}
        </div>
      )}
    </div>
  )
}

function PointerChip({ name, hot }: { name: string; hot: boolean }) {
  return <span className={`linkedlist-ptr${hot ? ' linkedlist-ptr--hot' : ''}`}>{name}</span>
}

function byVal(lists: LLList[], id: string) {
  for (const l of lists) for (const n of l.nodes) if (n.id === id) return String(n.val)
  return id
}
