import type { CSSProperties, ReactNode } from 'react'
import {
  activeRuns, barPercent, barValue, describeStrip, inRanges, normalizePointers, placeRanges, resolveState, scaleMax,
  type ArrayCell, type ArrayRange,
} from './arrayStripLayout'
import './ArrayStrip.css'

export type { ArrayCell, ArrayRange, CellState, Pointer } from './arrayStripLayout'

export interface ArrayRow {
  cells: ArrayCell[]
  /** Window brackets and ruled-out ranges, inclusive 0-based. */
  ranges?: ArrayRange[]
  /** Small caption above the row (for example the string's name). */
  caption?: string
}

export interface ArrayStripProps extends ArrayRow {
  /** Accessible name of the strip. */
  label?: string
  /** cells (default) or bars: cell height encodes value (sorting, histogram, trapping water, prefix sums). */
  mode?: 'cells' | 'bars'
  /** Bars mode: value mapped to full height. Default: largest bar or line value. */
  max?: number
  /** Bars mode: running-total line drawn over the bars, one value per cell (null skips). Scaled independently of the bars (see `lineMax`). */
  line?: (number | null)[]
  /** Value mapped to full height for the line. Default: the largest line value. */
  lineMax?: number
  /** Minimum number of window lanes to reserve so the strip does not jump when a window appears. Default 0. */
  windowLanes?: number
  /** A second row stacked under the first, aligned by column (two strings for DP, edit distance, KMP). */
  below?: ArrayRow
  /** Index row; labels default to 0..n-1 unless a cell sets `index`. Default true. */
  showIndex?: boolean
  /** Reserve the tag row. Default true. */
  showTags?: boolean
  /** Lines reserved for pointer labels so the strip does not jump between steps. Default 1. */
  pointerLines?: number
}

/**
 * Row of cells (or bars) with named pointers, window brackets, ruled-out ranges, tags and an index row.
 * Purely presentational: derive every prop from the current trace step. Cells are real text; the group's
 * aria-label summarises values, pointers, windows and the current cell. Wide strips scroll inside their own box.
 *
 * @example
 * <ArrayStrip
 *   label="Two pointers"
 *   cells={vals.map((v, i) => ({
 *     value: String(v),
 *     state: i === mid ? 'hot' : undefined,
 *     pointers: [i === l && 'L', i === r && { name: 'R', hot: true }].filter(Boolean),
 *   }))}
 *   ranges={[{ from: l, to: r, label: 'window' }, { from: 0, to: l - 1, kind: 'dim' }]}
 * />
 */
export function ArrayStrip({ label = 'Array', mode = 'cells', max, line, lineMax, windowLanes = 0, below, showIndex = true, showTags = true, pointerLines = 1, ...first }: ArrayStripProps) {
  const n = Math.max(first.cells.length, below?.cells.length ?? 0)
  const bars = mode === 'bars'
  const scale = bars ? scaleMax(first.cells, undefined, max) : 1
  const summary = [describeStrip({ label, cells: first.cells, ranges: allRanges(first) })]
  if (below) summary.push(describeStrip({ label: below.caption ?? 'Second row', cells: below.cells, ranges: allRanges(below) }))
  const lineScale = lineMax && lineMax > 0 ? lineMax : scaleMax([], line)
  const common = { n, showIndex, showTags, pointerLines, windowLanes }
  return (
    <div className="array-strip" role="group" tabIndex={0} aria-label={summary.join('. ')}>
      <Row {...common} row={first} bars={bars} scale={scale} line={line} lineScale={lineScale} />
      {below && <Row {...common} row={below} bars={false} scale={1} />}
    </div>
  )
}

function allRanges(row: ArrayRow): ArrayRange[] {
  return [...activeRuns(row.cells), ...(row.ranges ?? [])]
}

interface RowProps {
  row: ArrayRow
  n: number
  bars: boolean
  scale: number
  line?: (number | null)[]
  lineScale?: number
  windowLanes: number
  showIndex: boolean
  showTags: boolean
  pointerLines: number
}

function Row({ row, n, bars, scale, line, lineScale = 1, windowLanes, showIndex, showTags, pointerLines }: RowProps) {
  const { cells, caption } = row
  const { windows, lanes, dim } = placeRanges(allRanges(row), n)
  const laneRows = Math.max(lanes, windowLanes)
  const cellRow = laneRows + 1
  const style = { '--array-strip-n': n, '--array-strip-ptr-lines': pointerLines } as CSSProperties
  if (windowLanes > 0) style.gridTemplateRows = `repeat(${laneRows}, var(--array-strip-lane-h))`
  return (
    <div className="array-strip__row">
      {caption && <div className="array-strip__caption">{caption}</div>}
      <div className={`array-strip__grid${bars ? ' array-strip__grid--bars' : ''}`} style={style}>
        {windows.map((w, k) => (
          <div
            key={k}
            className={`array-strip__window${w.hot ? ' array-strip__window--hot' : ''}${w.label ? ' array-strip__window--labelled' : ''}`}
            style={{ gridRow: w.lane + 1, gridColumn: `${w.from + 1} / ${w.to + 2}` }}
          >{w.label}</div>
        ))}
        {cells.map((c, i) => {
          const state = resolveState(c, inRanges(i, dim))
          const cls = `array-strip__cell array-strip__cell--${state}${c.mark ? ` array-strip__cell--${c.mark}` : ''}`
          return bars
            ? <Bar key={i} cell={c} cls={cls} pct={barPercent(barValue(c), scale)} col={i + 1} row={cellRow} />
            : <div key={i} className={cls} style={{ gridColumn: i + 1, gridRow: cellRow }}>{c.value}</div>
        })}
        {bars && line && <LineOverlay line={line} n={n} scale={lineScale} row={cellRow} />}
        {showIndex && cells.map((c, i) => (
          <div key={`i${i}`} className="array-strip__idx" style={{ gridColumn: i + 1, gridRow: cellRow + 1 }}>{c.index ?? String(i)}</div>
        ))}
        {cells.map((c, i) => (
          <div key={`n${i}`} className="array-strip__ptrs" style={{ gridColumn: i + 1, gridRow: cellRow + 2 }}>
            {normalizePointers(c).map((p, k) => (
              <span key={`${p.name}${k}`} className={`array-strip__ptr${p.hot ? ' array-strip__ptr--hot' : ''}`}>{p.name}</span>
            ))}
          </div>
        ))}
        {showTags && cells.map((c, i) => (
          <div key={`t${i}`} className={`array-strip__tag${c.tagHot ? ' array-strip__tag--hot' : ''}`} style={{ gridColumn: i + 1, gridRow: cellRow + 3 }}>{c.tag}</div>
        ))}
      </div>
    </div>
  )
}

function Bar({ cell, cls, pct, col, row }: { cell: ArrayCell; cls: string; pct: number; col: number; row: number }) {
  return (
    <div className={`array-strip__bar ${cls}`} style={{ gridColumn: col, gridRow: row }}>
      <Plot>
        <span className="array-strip__barval" style={{ bottom: `${pct}%` }}>{cell.value}</span>
        <div className="array-strip__fill" style={{ height: `${pct}%` }} />
      </Plot>
    </div>
  )
}

function LineOverlay({ line, n, scale, row }: { line: (number | null)[]; n: number; scale: number; row: number }) {
  const pts = line.slice(0, n).flatMap((v, i) => (v == null ? [] : [{ x: ((i + 0.5) / n) * 100, y: 100 - barPercent(v, scale) }]))
  return (
    <div className="array-strip__line" style={{ gridColumn: '1 / -1', gridRow: row }} aria-hidden="true">
      <Plot>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} vectorEffect="non-scaling-stroke" />
        </svg>
        {pts.map((p, k) => <span key={k} className="array-strip__dot" style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
      </Plot>
    </div>
  )
}

function Plot({ children }: { children: ReactNode }) {
  return <div className="array-strip__plot"><div className="array-strip__area">{children}</div></div>
}
