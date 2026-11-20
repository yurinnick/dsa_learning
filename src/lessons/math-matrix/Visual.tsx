import { Grid } from '../../components/visuals/Grid'
import type { VisualProps } from '../types'
import type { MatrixModel } from './model'

export default function Visual({ step }: VisualProps<MatrixModel>) {
  return <Grid label={`Matrix, ${step.label}`} cells={step.cells} outlines={step.outlines} caption={step.caption} rowHeaders colHeaders />
}
