import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { Bits } from '../../components/visuals/Bits'
import type { VisualProps } from '../types'
import type { BitModel } from './model'
import './bit-manipulation.css'

export default function Visual({ model, step }: VisualProps<BitModel>) {
  const { nums } = model
  const cells: ArrayCell[] | null = nums && nums.map((v, i) => {
    const done = step.line === 4 || i < step.at
    return { value: String(v), state: done ? 'dim' : i === step.at ? 'hot' : undefined }
  })
  return (
    <div className="bit-manipulation-visual">
      {cells && <ArrayStrip cells={cells} label="Numbers to XOR, the one being read is highlighted" pointerLines={0} />}
      <Bits words={step.words} subset={step.subset} label={model.label} />
      {step.out && <Collected out={step.out} />}
    </div>
  )
}

function Collected({ out }: { out: string[] }) {
  return (
    <div className="bit-manipulation-out">
      <span className="label">out</span>
      {out.length === 0
        ? <span className="bit-manipulation-empty">empty so far</span>
        : <ul aria-label={`Subsets collected: ${out.join(', ')}`}>{out.map((s, i) => <li key={i} className="chip chip--soft">{s}</li>)}</ul>}
    </div>
  )
}
