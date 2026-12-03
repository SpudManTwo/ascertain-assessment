import { Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Activity, LayoutDashboard, Menu, Moon, Plus, Sun, Users, X } from 'lucide-react'
import clsx from 'clsx'
import { Spinner } from '../ui'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/patients', label: 'Patients', icon: Users, end: false },
]

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {nav.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
              isActive
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
            )
          }
        >
          <Icon size={18} /> {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function LayoutView({
  open,
  setOpen,
  theme,
  toggle,
}: {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  theme: string
  toggle: () => void
}) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
        <button
          className="btn-secondary px-2 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 font-semibold"
        >
          <Activity className="text-blue-600" size={20} /> Ascertain
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/patients/new" onClick={() => setOpen(false)} className="btn-primary">
            <Plus size={16} /> <span className="hidden sm:inline">New patient</span>
          </Link>
          <button
            className="btn-secondary px-2"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <aside
        className={clsx(
          'fixed top-14 bottom-0 left-0 z-20 w-56 border-r border-slate-200 bg-white p-3 transition-transform md:translate-x-0 dark:border-slate-800 dark:bg-slate-900',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <NavLinks onNavigate={() => setOpen(false)} />
      </aside>
      {open && (
        <div
          className="fixed inset-0 top-14 z-10 bg-black/30 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      <main className="p-4 md:ml-56 md:p-6">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
