import type { CSSProperties, ReactNode } from 'react'
import { bitIndexAt, chosenItems, describeWord, toBits, unsignedValue, type BitState, type BitWidth } from './bitsModel'
import './Bits.css'

export type { BitState, BitWidth } from './bitsModel'

export interface BitWord {
  /** Row name, shown above the bits (for example `n`, `mask`, `n & (n-1)`). */
  name: string
  /** The number. Negative values show as two's complement of the configured width. */
  value: number
  /** Per-bit state keyed by bit index (0 = least significant). Missing = plain. */
  states?: Partial<Record<number, BitState>>
  /** Operator symbol in the left gutter (`&`, `|`, `^`, `<<`, `>>`, `~`). */
  op?: string
  /** Draw the rule of hand arithmetic above this row (the result of the rows above). */
  result?: boolean
  /** Decimal annotation at the row's right. `true` (default) shows the unsigned value, `false` hides it, a string replaces it. */
  decimal?: boolean | string
}

export interface BitSubset {
  /** Elements; bit i selects items[i]. */
  items: readonly string[]
  /** Mask whose set bits choose elements. */
  mask: number
  /** Caption above the chips. Default "Subset". */
  label?: string
}

export interface BitsProps {
  /** Words stacked top to bottom like hand arithmetic. */
  words: BitWord[]
  /** Word size. Default 8. 32 scrolls inside the kit's box on narrow screens. */
  width?: BitWidth
  /** Bit index header. Default true. */
  showIndex?: boolean
  /** Bitmask-as-subset view shown under the words. */
  subset?: BitSubset
  /** Accessible name prefix. Default "Bits". */
  label?: string
}

/**
 * Binary words as 0/1 cells (groups of 4) with a bit index header, per-bit states, hand-arithmetic stacking
 * (operator gutter, result rule), decimal annotations and an optional mask-to-subset view.
 * Purely presentational: derive every prop from the current trace step. The
 * role="img" label summarises each word (operator, result flag, flagged bits) and the chosen subset. Wide words scroll inside the box.
 *
 * @example
 * <Bits
 *   words={[
 *     { name: 'n', value: n, states: { [low]: 'set' } },
 *     { name: 'n - 1', value: n - 1, op: '&' },
 *     { name: 'result', value: n & (n - 1), result: true, states: { [low]: 'cleared' } },
 *   ]}
 *   subset={{ items: ['a', 'b', 'c'], mask }}
 * />
 */
const OP_NAMES: Record<string, string> = { '&': 'and', '|': 'or', '^': 'xor', '<<': 'shift left', '>>': 'shift right', '>>>': 'unsigned shift right', '~': 'not' }

/** Wraps cells in groups of 4 so the group gap lives outside the fixed-width tracks. */
function nibbles(cells: ReactNode[]): ReactNode[] {
  const out: ReactNode[] = []
  for (let i = 0; i < cells.length; i += 4) out.push(<div key={i} className="bits__nib">{cells.slice(i, i + 4)}</div>)
  return out
}

export function Bits({ words, width = 8, showIndex = true, subset, label = 'Bits' }: BitsProps) {
  const style = { '--bits-n': width } as CSSProperties
  const summary = [
    ...words.map((w) => {
      const op = w.op ? `${OP_NAMES[w.op] ?? w.op} ` : ''
      return `${w.result ? 'result: ' : ''}${op}${describeWord(w.name, w.value, width, w.states)}`
    }),
    ...(subset ? [`${subset.label ?? 'Subset'}: ${chosenItems(subset.mask, subset.items).join(', ') || 'empty'}`] : []),
  ].join('. ')
  const positions = Array.from({ length: width }, (_, p) => p)
  return (
    <div className="bits">
      <div className="bits__scroll" role="img" tabIndex={0} aria-label={`${label}, ${width} bit. ${summary}`}>
        <div className="bits__table" style={style}>
          {showIndex && (
            <div className="bits__row bits__row--index">
              <span className="bits__gutter" />
              <div className="bits__cells">
                {nibbles(positions.map((p) => <span key={p} className="bits__idx">{bitIndexAt(p, width)}</span>))}
              </div>
            </div>
          )}
          {words.map((w, k) => <WordRow key={k} word={w} width={width} />)}
        </div>
      </div>
      {subset && <SubsetView subset={subset} />}
    </div>
  )
}

function WordRow({ word, width }: { word: BitWord; width: BitWidth }) {
  const bits = toBits(word.value, width)
  const dec = word.decimal === false ? null : typeof word.decimal === 'string' ? word.decimal : `= ${unsignedValue(word.value, width)}`
  return (
    <div className={`bits__row${word.result ? ' bits__row--result' : ''}`}>
      <span className="bits__gutter">{word.op}</span>
      <div className="bits__head">
        <span className="bits__name">{word.name}</span>
        {dec && <span className="bits__dec">{dec}</span>}
      </div>
      <div className="bits__cells">
        {nibbles(bits.map((b, p) => {
          const state = word.states?.[bitIndexAt(p, width)] ?? 'plain'
          return <span key={p} className={`bits__cell bits__cell--${state}`}>{b}</span>
        }))}
      </div>
    </div>
  )
}

function SubsetView({ subset }: { subset: BitSubset }) {
  return (
    <div className="bits__subset">
      <div className="bits__subset-label">{subset.label ?? 'Subset'}</div>
      <ul className="bits__chips">
        {subset.items.map((item, i) => (
          <li key={i} className={`bits__chip${i < 32 && ((subset.mask >>> i) & 1) === 1 ? ' bits__chip--on' : ''}`}>
            <span className="bits__chip-bit">bit {i}</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
