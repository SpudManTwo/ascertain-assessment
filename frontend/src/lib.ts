export const fmtDate = (d: string | null) =>
  d
    ? new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString(undefined, {
        dateStyle: 'medium',
      })
    : '—'
