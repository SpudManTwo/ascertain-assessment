import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { PatientQuery, SortField } from '../../api/types'
import { usePatients } from '../../hooks/queries'

export const PAGE_SIZES = [20, 50, 100]
export const SORTS: { value: SortField; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'age', label: 'Age' },
  { value: 'last_visit', label: 'Last visit' },
  { value: 'status', label: 'Status' },
  { value: 'created_at', label: 'Recently added' },
]
const FILTER_KEYS = ['status', 'blood_type', 'condition', 'min_age', 'max_age'] as const

export function usePatientsPage() {
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const [searchInput, setSearchInput] = useState(get('search'))
  const [showFilters, setShowFilters] = useState(FILTER_KEYS.some((k) => params.get(k)))

  const update = (changes: Record<string, string>, resetPage = true) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(changes)) {
          if (v) next.set(k, v)
          else next.delete(k)
        }
        if (resetPage) next.delete('page')
        return next
      },
      { replace: true },
    )

  // Debounce typing so the list only refetches after the user pauses.
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== get('search')) update({ search: searchInput })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const sortBy = (get('sort_by') || 'name') as SortField
  const order = (get('order') || 'asc') as 'asc' | 'desc'
  const page = Math.max(1, Number(get('page')) || 1)
  const requestedSize = Number(get('page_size'))
  const pageSize = PAGE_SIZES.includes(requestedSize) ? requestedSize : PAGE_SIZES[0]

  const query: PatientQuery = {
    page,
    page_size: pageSize,
    search: get('search'),
    status: get('status'),
    blood_type: get('blood_type'),
    condition: get('condition'),
    min_age: get('min_age'),
    max_age: get('max_age'),
    sort_by: sortBy,
    order,
  }
  const { data, error, isLoading, isFetching, refetch } = usePatients(query)
  const activeFilters = FILTER_KEYS.filter((k) => get(k)).length

  const clearAll = () => {
    setSearchInput('')
    setParams({}, { replace: true })
  }

  return {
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
  }
}
