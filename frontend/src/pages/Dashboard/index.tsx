import { useDashboard } from './useDashboard'
import View from './Dashboard.view'

export default function Dashboard() {
  return <View {...useDashboard()} />
}
