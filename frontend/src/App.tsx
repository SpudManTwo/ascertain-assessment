import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'

// Each route is its own chunk, loaded on first visit.
const Dashboard = lazy(() => import('./pages/Dashboard'))
const PatientsPage = lazy(() => import('./pages/PatientsPage'))
const PatientDetail = lazy(() => import('./pages/PatientDetail'))
const PatientFormPage = lazy(() => import('./pages/PatientFormPage'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="patients/new" element={<PatientFormPage />} />
        <Route path="patients/:id" element={<PatientDetail />} />
        <Route path="patients/:id/edit" element={<PatientFormPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
