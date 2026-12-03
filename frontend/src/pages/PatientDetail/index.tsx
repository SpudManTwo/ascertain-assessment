import { useNotesView, useSummaryView, usePatientDetail } from './usePatientDetail'
import { NotesView, SummaryView, PatientDetailView } from './PatientDetail.view'

export function Notes({ id }: { id: number }) {
  return <NotesView {...useNotesView({ id })} />
}

export function Summary({ id }: { id: number }) {
  return <SummaryView {...useSummaryView({ id })} />
}

export default function PatientDetail() {
  return <PatientDetailView {...usePatientDetail()} Notes={Notes} Summary={Summary} />
}
