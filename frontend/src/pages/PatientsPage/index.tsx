import { usePatientsPage } from './usePatientsPage'
import View from './PatientsPage.view'

export default function PatientsPage() {
  return <View {...usePatientsPage()} />
}
