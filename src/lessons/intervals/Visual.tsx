import { Timeline } from '../../components/visuals/Timeline'
import type { VisualProps } from '../types'
import type { IvModel } from './model'

export default function Visual({ model, step }: VisualProps<IvModel>) {
  return (
    <Timeline
      intervals={step.bars}
      domain={model.domain}
      sweep={step.sweep && { ...step.sweep, label: 'rooms' }}
      events={step.events}
      result={{ label: model.resultLabel, items: step.result, emptyText: 'nothing yet' }}
    />
  )
}
