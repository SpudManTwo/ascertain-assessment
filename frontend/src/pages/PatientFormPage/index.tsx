import { usePatientFormPage } from './usePatientFormPage'
import View from './PatientFormPage.view'

export default function PatientFormPage() {
  return <View {...usePatientFormPage()} />
}
