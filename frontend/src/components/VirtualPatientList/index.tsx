import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { Patient } from '../../api/types'
import { ROW_HEIGHT } from '../PatientRow'
import VirtualPatientListView from './VirtualPatientList.view'

export default function VirtualPatientList({ patients }: { patients: Patient[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: patients.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 6,
    initialRect: { width: 0, height: 640 },
  })

  return (
    <VirtualPatientListView patients={patients} scrollRef={scrollRef} virtualizer={virtualizer} />
  )
}
