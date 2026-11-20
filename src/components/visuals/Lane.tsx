import './Lane.css'
import {
  DEFAULT_ENDS, defaultCaption, describeLane, opSide, orderItems,
  type LaneItem, type LaneKind, type LaneOp,
} from './laneModel'

export type { LaneItem, LaneKind, LaneOp, LaneEnd } from './laneModel'

export interface LaneProps {
  /** Shape of the container. Default 'queue'. Sets the end labels and the "next out" caption. */
  kind?: LaneKind
  /** Heading, e.g. "Frontier: 3 nodes". */
  title?: string
  /** Right-aligned explanation under or beside the title. */
  hint?: string
  /**
   * Items in storage order, left to right (stack: bottom to top; queue/deque: front to back).
   * A 'pq' ignores the order and sorts by `key`, smallest at the front.
   */
  items: LaneItem[]
  /** Overrides the left end label (default depends on kind). */
  leftEnd?: string
  /** Overrides the right end label. */
  rightEnd?: string
  /** What just happened: a push highlights that item; a pop shows a dashed ghost at the exit end. */
  op?: LaneOp
  /** Fixed size: shows "n / capacity", dashed empty slots, and a "full" note. */
  capacity?: number
  /** Text shown when there are no items. Default "empty". */
  emptyText?: string
}

/**
 * Stack, queue, deque or priority queue as a row of chips. Purely presentational: derive every prop
 * from the current trace step. The front/next-out item gets a caption automatically ("top" for a stack).
 * The row scrolls inside its own box on narrow screens.
 *
 * @example
 * <Lane kind="pq" title="Heap" items={[{ id: 'B', key: 4 }, { id: 'A', key: 0, current: true }]}
 *       op={{ type: 'push', id: 'B' }} />
 */
export function Lane({
  kind = 'queue', title = '', hint, items, leftEnd, rightEnd, op, capacity, emptyText = 'empty',
}: LaneProps) {
  const ordered = orderItems(kind, items)
  const n = ordered.length
  const [defL, defR] = DEFAULT_ENDS[kind]
  const popId = op?.type === 'pop' ? op.id : undefined
  const pushId = op?.type === 'push' ? op.id : undefined
  const ghostLeft = popId !== undefined && opSide(kind, op!) === 'left'
  const ghostRight = popId !== undefined && !ghostLeft
  const slots = capacity ? Math.max(0, capacity - n) : 0

  const ghost = popId !== undefined && (
    <div className="lane-item lane-item--ghost" key="ghost">
      <span className="chipn">{popId}</span>
      <span className="lane-cap lane-cap--op">popped</span>
      <span className="lane-sub" />
    </div>
  )

  return (
    <div className="lane" role="group" aria-label={describeLane(kind, title, ordered, op, capacity)}>
      {(title || hint || capacity) && (
        <div className="lane-head">
          <b>{title}{capacity ? <span className="lane-count"> {n} / {capacity}</span> : null}</b>
          {hint && <span>{hint}</span>}
        </div>
      )}
      <div className="lane-track" tabIndex={0} role="region" aria-label={`${title || 'Lane'} (scrollable)`}>
        <span className="lane-end">{leftEnd ?? defL}</span>
        <div className="lane-items">
          {ghostLeft && ghost}
          {ordered.map((it, i) => {
            const pushed = pushId !== undefined && it.id === pushId
            const cap = it.caption ?? (pushed ? 'pushed' : defaultCaption(kind, i, n))
            const sub = it.sub ?? (kind === 'pq' && it.key !== undefined ? String(it.key) : '')
            return (
              <div className={`lane-item${pushed ? ' lane-item--push' : ''}`} key={`${it.id}${i}`}>
                <span className={`chipn${it.current ? ' chipn--cur' : ''}`}>{it.id}</span>
                <span className="lane-cap">{cap}</span>
                <span className="lane-sub">{sub}</span>
              </div>
            )
          })}
          {Array.from({ length: slots }, (_, i) => (
            <div className="lane-item lane-item--slot" key={`slot${i}`} aria-hidden="true">
              <span className="chipn" />
            </div>
          ))}
          {ghostRight && ghost}
          {n === 0 && !capacity && !popId && <span className="lane-empty">{emptyText}</span>}
        </div>
        <span className="lane-end">{rightEnd ?? defR}</span>
      </div>
    </div>
  )
}
