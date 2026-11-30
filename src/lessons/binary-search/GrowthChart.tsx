import { useState } from 'react'
import { Segmented } from '../../components/trace/Segmented'

const SCALES = [100, 1000, 1000000]
const W = 640
const H = 300
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const rounds = (n: number) => (n <= 0 ? 0 : Math.ceil(Math.log2(n + 1)))
const pct = (x: number) => `${(x * 100).toFixed(2)}%`
const TABLE = [[10, 4], [100, 7], [1000, 10], [10000, 14], [1000000, 20]]

/** Worst-case rounds for one-by-one (orange line) vs binary search (blue line) as n grows. */
export function GrowthChart() {
  const [max, setMax] = useState(100)
  const [at, setAt] = useState(0.5)
  const n = Math.max(1, Math.round(at * max))
  const b = rounds(n)
  const ratio = Math.round(n / b)

  let path = ''
  for (let i = 0; i <= 100; i++) {
    const x = ((i / 100) * W).toFixed(1)
    const y = (H - (rounds(Math.round((i / 100) * max)) / max) * H).toFixed(2)
    path += `${i === 0 ? 'M' : ' L'} ${x} ${y}`
  }
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => fmt(Math.round(f * max)))
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => fmt(Math.round(f * max)))

  return (
    <div className="growth">
      <div className="growth-top">
        <Segmented
          label="Chart range" className="seg--chart" value={max} onPick={setMax}
          items={SCALES.map((v) => ({ key: v, label: `Up to ${fmt(v)}` }))}
        />
        <div className="growth-key">
          <span><i />One by one, O(n)</span>
          <span><i className="log" />Binary search, O(log n)</span>
        </div>
      </div>
      <div className="growth-plot">
        <div className="growth-y" aria-hidden="true">{ticks.map((t, i) => <span key={i}>{t}</span>)}</div>
        <div className="growth-main">
          <div
            className="growth-area"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setAt(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)))
            }}
          >
            <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
              {[0, 75, 150, 225].map((y) => <line key={y} x1="0" y1={y} x2={W} y2={y} />)}
              {[160, 320, 480, 640].map((x) => <line key={x} x1={x} y1="0" x2={x} y2={H} />)}
              <path d={`M 0 ${H} L ${W} 0`} stroke="var(--orange)" />
              <path d={path} stroke="var(--blue)" />
            </svg>
            <div aria-hidden="true" className="growth-cross" style={{ left: pct(at) }} />
            <div aria-hidden="true" className="growth-dot" style={{ left: pct(at), top: pct(1 - n / max), background: 'var(--orange)' }} />
            <div aria-hidden="true" className="growth-dot" style={{ left: pct(at), top: pct(1 - b / max), background: 'var(--blue)' }} />
            <div aria-hidden="true" className="growth-tag growth-tag--top"><i />one by one: n rounds</div>
            <div aria-hidden="true" className="growth-tag growth-tag--base"><i className="log" />binary search: barely moves</div>
          </div>
          <div className="growth-x" aria-hidden="true">{xTicks.map((t, i) => <span key={i}>{t}</span>)}</div>
          <div className="growth-axis"><span>Rounds needed, worst case</span><span>Items in the list, n</span></div>
        </div>
      </div>
      <div className="growth-readout" aria-live="polite">
        With {fmt(n)} items, binary search needs {b} {b === 1 ? 'round' : 'rounds'} and checking one by one needs up to {fmt(n)}. That is {ratio >= 2 ? `about ${fmt(ratio)} times as many.` : 'about the same.'}
      </div>
      <label className="growth-slider">
        <span>Move along the chart, or hover it</span>
        <input type="range" min={0} max={1000} value={Math.round(at * 1000)} aria-label="Number of items n" onChange={(e) => setAt(Number(e.target.value) / 1000)} />
      </label>
      <details className="growth-details">
        <summary>Show the numbers as a table</summary>
        <div className="hand-scroll" tabIndex={0} role="region" aria-label="Growth numbers table, scrollable">
          <div className="growth-table">
            <div className="growth-th">ITEMS (n)</div><div className="growth-th">BINARY SEARCH</div><div className="growth-th">ONE BY ONE</div>
            {TABLE.flatMap(([items, r]) => [
              <div key={`n${items}`}>{fmt(items)}</div>,
              <div key={`b${items}`}>{r} rounds</div>,
              <div key={`l${items}`}>up to {fmt(items)} rounds</div>,
            ])}
          </div>
        </div>
      </details>
    </div>
  )
}
