import type { RefObject } from 'react'
import type { Virtualizer } from '@tanstack/react-virtual'
import type { Patient } from '../../api/types'
import PatientRow, { GRID_COLS, ROW_HEIGHT } from '../PatientRow'

export default function VirtualPatientListView({
  patients,
  scrollRef,
  virtualizer,
}: {
  patients: Patient[]
  scrollRef: RefObject<HTMLDivElement | null>
  virtualizer: Virtualizer<HTMLDivElement, Element>
}) {
  return (
    <div className="card overflow-hidden p-0">
      <div
        className={`hidden grid-cols-[2fr_0.6fr_1fr_1fr] gap-3 border-b border-slate-200 px-4 py-2 text-xs font-medium text-slate-500 uppercase sm:grid dark:border-slate-800 ${GRID_COLS}`}
      >
        <span>Name</span>
        <span>Age</span>
        <span>Last visit</span>
        <span>Status</span>
      </div>
      <div
        ref={scrollRef}
        data-testid="patient-list"
        className="max-h-[60vh] overflow-y-auto"
        style={{ height: Math.min(patients.length * ROW_HEIGHT, 640) }}
      >
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map((v) => (
            <div
              key={patients[v.index].id}
              className="absolute top-0 left-0 w-full border-b border-slate-200 dark:border-slate-800"
              style={{ height: v.size, transform: `translateY(${v.start}px)` }}
            >
              <PatientRow patient={patients[v.index]} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
