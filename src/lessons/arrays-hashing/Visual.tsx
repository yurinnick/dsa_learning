import { ArrayStrip } from '../../components/visuals/ArrayStrip'
import { HashTable } from '../../components/visuals/HashTable'
import type { VisualProps } from '../types'
import type { AHModel } from './model'
import './arrays-hashing.css'

export default function Visual({ model, step }: VisualProps<AHModel>) {
  return (
    <div className="arrays-hashing-pic">
      <ArrayStrip label={model.arrayLabel} caption={model.arrayLabel} cells={step.cells} pointerLines={1} />
      <HashTable title={model.tableTitle} buckets={step.buckets} incoming={step.incoming} emptyText="empty so far" />
    </div>
  )
}
