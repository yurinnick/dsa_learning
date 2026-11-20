import type { CSSProperties } from 'react'
import {
  ARROW_GLYPH, cellFontPx, describeGrid, normalizeOutline, outlineBox,
  type GridCell, type GridOutline,
} from './gridModel'
import './Grid.css'

export type { GridCell, GridCellState, GridDir, GridOutline } from './gridModel'

export interface GridBoard {
  cells: GridCell[][]
  /** Sub-rectangle borders (spiral layer, rotate ring, window). */
  outlines?: GridOutline[]
  /** One label per row, or true for 0..rows-1. Default none. */
  rowHeaders?: string[] | boolean
  /** One label per column, or true for 0..cols-1. Default none. */
  colHeaders?: string[] | boolean
  /** Small caption above the grid ("before", "after"). */
  caption?: string
}

export interface GridProps extends GridBoard {
  /** Accessible name. Default "Grid". */
  label?: string
  /** Second grid shown beside the first (stacked when the screen is narrow). */
  second?: GridBoard
  /** Largest cell size in px. Default 56. Cells shrink to fit the width. */
  maxCell?: number
}

/**
 * Matrix of cells with states, optional headers, sub-rectangle outlines, corner arrows and marker glyphs.
 * Purely presentational: derive every prop from the current trace step. Cells are real text; the group's
 * aria-label summarises size, state counts, the current cell and outlines. Scales to fit 390px for ~10x10.
 *
 * Keep values and marks to 1-3 characters; longer text clips inside the square cell.
 *
 * States: plain | wall | visiting | visited | current | frontier | path | answer | dim.
 *
 * @example
 * <Grid
 *   label="Islands"
 *   cells={grid.map((row, r) => row.map((v, c) => ({
 *     value: v,
 *     state: v === 0 ? 'wall' : seen[r][c] ? 'visited' : 'plain',
 *   })))}
 *   outlines={[{ r0: 0, c0: 0, r1: 2, c1: 2, label: 'layer' }]}
 *   second={{ caption: 'after', cells: next }}
 * />
 */
export function Grid({ label = 'Grid', second, maxCell = 56, ...first }: GridProps) {
  const summary = [describeGrid(first.caption ? `${label} ${first.caption}` : label, first.cells, first.outlines)]
  if (second) summary.push(describeGrid(`${label} ${second.caption ?? 'second grid'}`, second.cells, second.outlines))
  return (
    <div className="grid-kit" role="group" tabIndex={0} aria-label={summary.join('. ')} style={{ '--grid-kit-max': `${maxCell}px` } as CSSProperties}>
      <Board board={first} />
      {second && <Board board={second} />}
    </div>
  )
}

function headers(h: string[] | boolean | undefined, n: number): string[] | null {
  if (!h) return null
  return h === true ? Array.from({ length: n }, (_, i) => String(i)) : h
}

function Board({ board }: { board: GridBoard }) {
  const { cells, caption } = board
  const rows = cells.length
  const cols = Math.max(1, ...cells.map(r => r.length))
  const rh = headers(board.rowHeaders, rows)
  const ch = headers(board.colHeaders, cols)
  const outlines = (board.outlines ?? []).map(o => normalizeOutline(o, rows, cols)).filter((o): o is GridOutline => o !== null)
  const style = { '--grid-kit-cols': cols, '--grid-kit-font': `${cellFontPx(cols)}px` } as CSSProperties
  return (
    <div className={'grid-kit__board' + (rh ? ' grid-kit__board--rh' : '')} style={style}>
      {caption && <div className="grid-kit__caption">{caption}</div>}
      <div className="grid-kit__frame">
        {ch && (
          <>
            {rh && <span />}
            <div className="grid-kit__cols" aria-hidden="true">{Array.from({ length: cols }, (_, i) => <span key={i}>{ch[i] ?? ''}</span>)}</div>
          </>
        )}
        {rh && <div className="grid-kit__rows" style={{ '--grid-kit-rows': rows } as CSSProperties} aria-hidden="true">{Array.from({ length: rows }, (_, i) => <span key={i}>{rh[i] ?? ''}</span>)}</div>}
        <div className="grid-kit__area">
          <div className="grid-kit__cells">
            {Array.from({ length: rows * cols }, (_, k) => {
              const r = Math.floor(k / cols), c = k % cols
              return <Cell key={k} cell={cells[r][c]} />
            })}
          </div>
          {outlines.map((o, i) => {
            const b = outlineBox(o, rows, cols)
            return <span key={i} className={`grid-kit__outline grid-kit__outline--${o.kind ?? 'range'}`} aria-hidden="true" style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` }} />
          })}
        </div>
      </div>
    </div>
  )
}

function Cell({ cell }: { cell: GridCell | undefined }) {
  const c = cell ?? {}
  const text = c.mark ?? (c.value === undefined ? '' : String(c.value))
  return (
    <span className={`grid-kit__cell grid-kit__cell--${c.state ?? 'plain'}` + (c.mark ? ' grid-kit__cell--mark' : '')}>
      {text}
      {c.arrow && <span className="grid-kit__arrow" role="img" aria-label={`arrow ${c.arrow}`}>{ARROW_GLYPH[c.arrow]}</span>}
    </span>
  )
}
