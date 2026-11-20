import './Timeline.css'
import {
  assignLanes, describeTimeline, domainOf, pct, ticksOf,
  type BarState, type TimelineInterval,
} from './timelineModel'

export type { BarState, TimelineInterval } from './timelineModel'

export interface TimelineEvent {
  x: number
  /** +1 = start (meeting begins), -1 = end. */
  delta: 1 | -1
  /** Marks the event being processed now (orange). */
  current?: boolean
}

export interface TimelineResultItem { text: string; state?: BarState }

export interface TimelineProps {
  /** Interval bars. Lanes are packed automatically unless `lane` is set. */
  intervals: TimelineInterval[]
  /** Axis range [min, max]; must cover every interval (values outside are clamped). Default: spans all intervals, events and the sweep. */
  domain?: [number, number]
  /** Tick spacing. Default 1 (thinned to at most 12 ticks). */
  tickStep?: number
  /** Vertical sweep line at x with a live counter shown at its top. */
  sweep?: { x: number; count?: number; label?: string }
  /** +1/-1 markers drawn on the axis (sweep-line / meeting-rooms). */
  events?: TimelineEvent[]
  /** Result row under the axis, e.g. merged intervals, chosen set, rooms assigned. */
  result?: { label: string; items: TimelineResultItem[]; emptyText?: string }
  /** Heading above the diagram. */
  title?: string
}

/**
 * Interval timeline: axis with ticks, labelled bars on stacked lanes, optional sweep line with a counter,
 * +1/-1 event markers and a result row. Purely presentational: derive every prop from the current trace
 * step. Scales to the box width (percent layout); long labels are truncated on the bar but the aria-label
 * of the diagram lists every state.
 *
 * Bar states: plain (neutral), active (blue, in play), merged / chosen (ink, finished),
 * removed (dim, struck through), conflict (orange, the overlap being resolved).
 *
 * @example
 * <Timeline intervals={[{ id: 'A', start: 1, end: 3, state: 'merged' }, { id: 'B', start: 2, end: 6, state: 'active' }]}
 *           sweep={{ x: 2, count: 2 }} result={{ label: 'Merged', items: [{ text: '[1,6]' }] }} />
 */
export function Timeline({ intervals, domain, tickStep = 1, sweep, events = [], result, title }: TimelineProps) {
  const dom = domain ?? domainOf([
    ...intervals.flatMap((i) => [i.start, i.end]), ...events.map((e) => e.x), ...(sweep ? [sweep.x] : []),
  ])
  const lanes = assignLanes(intervals)
  const laneCount = Math.max(1, ...lanes.map((l) => l + 1))
  const ticks = ticksOf(dom, tickStep)
  const sweepPct = sweep ? pct(sweep.x, dom) : 0
  const plain = intervals.filter((i) => !i.state || i.state === 'plain')
  const cur = events.filter((e) => e.current)
  const fmt = (e: TimelineEvent) => `${e.delta > 0 ? '+1' : '-1'} at ${e.x}`
  const label = [
    describeTimeline(intervals.map((i) => ({ ...i, state: i.state ?? 'plain' })), sweep, result),
    plain.length ? `plain: ${plain.map((i) => `${i.id} [${i.start},${i.end}]`).join(', ')}` : '',
    events.length ? `events: ${events.map(fmt).join(', ')}${cur.length ? ` (current: ${cur.map(fmt).join(', ')})` : ''}` : '',
  ].filter(Boolean).join('. ')
  // Events closer than ~28px (about 9% of a phone-width plot) go on separate rows so markers never overlap.
  const rowEnds: number[] = []
  const eventRows: number[] = new Array(events.length)
  events.map((e, i) => i).sort((a, b) => events[a].x - events[b].x || a - b).forEach((i) => {
    const p = pct(events[i].x, dom)
    let r = rowEnds.findIndex((end) => p - end >= 9)
    if (r === -1) r = rowEnds.length
    rowEnds[r] = p
    eventRows[i] = r
  })
  const eventRowCount = Math.max(1, rowEnds.length)
  const badge = sweep ? `${sweep.label ?? (sweep.count !== undefined ? 'count' : `x=${sweep.x}`)}${sweep.count !== undefined ? ` ${sweep.count}` : ''}` : ''

  return (
    <div className="timeline">
      {title && <div className="timeline-title">{title}</div>}
      <div className="timeline-plot" role="img" aria-label={`${title ? title + '. ' : ''}${label}`}>
        <div className="timeline-area" style={{ ['--tl-lanes' as string]: laneCount }}>
          {sweep && (
            <>
              <div className="timeline-sweep" style={{ left: `${sweepPct}%` }} />
              <div className={`timeline-count${sweepPct > 60 ? ' timeline-count--left' : ''}`} style={{ left: `${sweepPct}%` }}>
                {badge}
              </div>
            </>
          )}
          {intervals.map((it, i) => {
            const left = pct(it.start, dom), right = pct(it.end, dom)
            return (
              <div
                key={`${it.id}-${i}`}
                className={`timeline-bar timeline-bar--${it.state ?? 'plain'}`}
                style={{ left: `${left}%`, width: `max(${right - left}%, 14px)`, top: `calc(${lanes[i]} * var(--tl-lane-h))` }}
                title={`${it.id} [${it.start}, ${it.end}]`}
              >
                <span>{it.label ?? `[${it.start},${it.end}]`}</span>
              </div>
            )
          })}
        </div>
        <div className="timeline-axis">
          {ticks.map((t) => (
            <span key={t} className="timeline-tick" style={{ left: `${pct(t, dom)}%` }}><i />{t}</span>
          ))}
        </div>
        {events.length > 0 && (
          <div className="timeline-events" style={{ ['--tl-ev-rows' as string]: eventRowCount }}>
            {events.map((e, i) => (
              <span
                key={`${e.x}${e.delta}${i}`}
                className={`timeline-event timeline-event--${e.delta > 0 ? 'up' : 'down'}${e.current ? ' timeline-event--cur' : ''}`}
                style={{ left: `${pct(e.x, dom)}%`, top: `${eventRows[i] * 22 + 2}px` }}
              >{e.delta > 0 ? '+1' : '-1'}</span>
            ))}
          </div>
        )}
      </div>
      {result && (
        <div className="timeline-result" role="group" aria-label={result.label}>
          <b>{result.label}</b>
          {result.items.length === 0 && <span className="timeline-empty">{result.emptyText ?? 'none yet'}</span>}
          {result.items.map((r, i) => (
            <span key={`${r.text}${i}`} className={`timeline-chip timeline-bar--${r.state ?? 'plain'}`}>{r.text}</span>
          ))}
        </div>
      )}
    </div>
  )
}
