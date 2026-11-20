import { LinkedList } from '../../components/visuals/LinkedList'
import type { VisualProps } from '../types'
import type { LLModel } from './model'

export default function Visual({ step }: VisualProps<LLModel>) {
  return <LinkedList lists={step.lists} pointers={step.pointers} hotPointers={step.hot} hotLinks={step.hotLinks} />
}
