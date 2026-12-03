import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatusChart from './index'

describe('StatusChart', () => {
  it('shows counts and percentages per status', () => {
    render(
      <StatusChart
        stats={{ total: 10, by_status: { active: 5, inactive: 2, critical: 2, discharged: 1 } }}
      />,
    )
    expect(screen.getByRole('img')).toHaveAccessibleName('Patients by status, 10 total')
    expect(screen.getByText('(50%)')).toBeInTheDocument()
    expect(screen.getByText('Critical', { exact: false })).toBeInTheDocument()
  })

  it('handles zero patients', () => {
    render(
      <StatusChart
        stats={{ total: 0, by_status: { active: 0, inactive: 0, critical: 0, discharged: 0 } }}
      />,
    )
    expect(screen.getAllByText('(0%)')).toHaveLength(4)
  })
})
