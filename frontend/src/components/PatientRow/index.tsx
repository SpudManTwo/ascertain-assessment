import { memo } from 'react'
import type { Patient } from '../../api/types'
import PatientRowView from './PatientRow.view'
export { ROW_HEIGHT, GRID_COLS } from './constants'

const PatientRow = memo(function PatientRow({ patient }: { patient: Patient }) {
  return <PatientRowView patient={patient} />
})

export default PatientRow
