import { useState } from 'react'
import { useTheme } from '../../store/theme'
import LayoutView from './Layout.view'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { theme, toggle } = useTheme()
  return <LayoutView open={open} setOpen={setOpen} theme={theme} toggle={toggle} />
}
