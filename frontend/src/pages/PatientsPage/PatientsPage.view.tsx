import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { errorMessage } from '../../api/client'
import { BLOOD_TYPES } from '../../api/constants/bloodTypes'
import { STATUSES } from '../../api/constants/statuses'
import { ErrorBanner, Spinner } from '../../components/ui'
import VirtualPatientList from '../../components/VirtualPatientList'
import { PAGE_SIZES, SORTS } from './usePatientsPage'
import type { usePatientsPage } from './usePatientsPage'

export default function View({
  get,
  update,
  searchInput,
  setSearchInput,
  showFilters,
  setShowFilters,
  sortBy,
  order,
  page,
  pageSize,
  data,
  error,
  isLoading,
  isFetching,
  refetch,
  activeFilters,
  clearAll,
}: ReturnType<typeof usePatientsPage>) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Patients</h1>
        <Link to="/patients/new" className="btn-primary">
          New patient
        </Link>
      </div>

      <div className="card space-y-3">
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-52 flex-1">
            <Search className="absolute top-2.5 left-3 text-slate-400" size={16} />
            <input
              className="input pl-9"
              placeholder="Search name, email or phone…"
              aria-label="Search patients"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <select
            className="input w-auto"
            aria-label="Sort by"
            value={sortBy}
            onChange={(e) => update({ sort_by: e.target.value }, false)}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                Sort: {s.label}
              </option>
            ))}
          </select>
          <button
            className="btn-secondary"
            aria-label={order === 'asc' ? 'Ascending' : 'Descending'}
            onClick={() => update({ order: order === 'asc' ? 'desc' : 'asc' }, false)}
          >
            {order === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
          </button>
          <button className="btn-secondary" onClick={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal size={16} /> Filters{activeFilters ? ` (${activeFilters})` : ''}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 sm:grid-cols-3 lg:grid-cols-5 dark:border-slate-800">
            <select
              className="input"
              aria-label="Status"
              value={get('status')}
              onChange={(e) => update({ status: e.target.value })}
            >
              <option value="">Any status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </select>
            <select
              className="input"
              aria-label="Blood type"
              value={get('blood_type')}
              onChange={(e) => update({ blood_type: e.target.value })}
            >
              <option value="">Any blood type</option>
              {BLOOD_TYPES.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <input
              className="input"
              placeholder="Condition…"
              aria-label="Condition"
              defaultValue={get('condition')}
              onBlur={(e) => update({ condition: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && update({ condition: e.currentTarget.value })}
            />
            <input
              className="input"
              type="number"
              min={0}
              placeholder="Min age"
              aria-label="Minimum age"
              defaultValue={get('min_age')}
              onBlur={(e) => update({ min_age: e.target.value })}
            />
            <input
              className="input"
              type="number"
              min={0}
              placeholder="Max age"
              aria-label="Maximum age"
              defaultValue={get('max_age')}
              onBlur={(e) => update({ max_age: e.target.value })}
            />
          </div>
        )}
      </div>

      {error ? (
        <ErrorBanner message={errorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Spinner />
      ) : data && data.items.length === 0 ? (
        <div className="card py-10 text-center text-slate-500">
          No patients match your criteria.{' '}
          <button className="text-blue-600 underline" onClick={clearAll}>
            Clear filters
          </button>
        </div>
      ) : (
        data && (
          <div className={isFetching ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
            <VirtualPatientList patients={data.items} />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
              <span>
                {data.total} patient{data.total === 1 ? '' : 's'} · page {data.page} of {data.pages}
              </span>
              <div className="flex items-center gap-2">
                <select
                  className="input w-auto"
                  aria-label="Rows per page"
                  value={pageSize}
                  onChange={(e) =>
                    update({ page_size: e.target.value === '20' ? '' : e.target.value })
                  }
                >
                  {PAGE_SIZES.map((n) => (
                    <option key={n} value={n}>
                      {n} / page
                    </option>
                  ))}
                </select>
                <button
                  className="btn-secondary"
                  disabled={page <= 1}
                  onClick={() => update({ page: String(page - 1) }, false)}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button
                  className="btn-secondary"
                  disabled={page >= data.pages}
                  onClick={() => update({ page: String(page + 1) }, false)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  )
}
