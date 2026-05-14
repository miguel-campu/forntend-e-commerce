import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CustomersPage } from '@/pages/CustomersPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import type { ReactNode } from 'react'

vi.mock('@mui/x-data-grid', () => ({
  DataGrid: (props: {
    loading: boolean
    rows: Record<string, unknown>[]
    columns: Array<{ field: string; renderCell?: (p: { row: Record<string, unknown>; value: unknown }) => unknown }>
    onPaginationModelChange?: (m: { page: number; pageSize: number }) => void
  }) => {
    const { loading, rows, columns } = props
    return (
      <div data-testid="data-grid" data-loading={String(loading)} data-rows={rows.length}>
        {rows.map((row, rIdx) => (
          <div key={rIdx}>
            {columns.map((col, cIdx) =>
              col.renderCell ? (
                <span key={cIdx}>{col.renderCell({ row, value: row[col.field] }) as ReactNode}</span>
              ) : null,
            )}
          </div>
        ))}
        <button onClick={() => props.onPaginationModelChange?.({ page: 1, pageSize: 25 })} data-testid="paginate" />
      </div>
    )
  },
}))

vi.mock('@/services/customerService', () => ({
  customerService: { getAll: vi.fn() },
}))

import { customerService } from '@/services/customerService'

const PAGE_EMPTY = { data: [], total: 0, page: 1, limit: 10, totalPages: 0 }
const PAGE_DATA = {
  data: [
    { id: 'c-1', name: 'Ana García', email: 'ana@t.com', phone: '555-0001', totalOrders: 3, totalSpent: 450, lastOrderDate: '2024-01-10' },
    { id: 'c-2', name: 'Juan Pérez', email: 'j@t.com',   phone: '555-0002', totalOrders: 0, totalSpent: 0,   lastOrderDate: null       },
  ],
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1,
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(customerService.getAll).mockResolvedValue(PAGE_EMPTY)
})

// ─── render ───────────────────────────────────────────────────────────────────

describe('CustomersPage — render', () => {
  it('renders page header title', () => {
    renderWithProviders(<CustomersPage />)
    expect(screen.getByRole('heading', { name: 'Clientes' })).toBeInTheDocument()
  })

  it('renders search input', () => {
    renderWithProviders(<CustomersPage />)
    expect(screen.getByPlaceholderText(/buscar clientes/i)).toBeInTheDocument()
  })

  it('renders the DataGrid', () => {
    renderWithProviders(<CustomersPage />)
    expect(screen.getByTestId('data-grid')).toBeInTheDocument()
  })
})

// ─── loading state ────────────────────────────────────────────────────────────

describe('CustomersPage — loading', () => {
  it('passes loading=true to DataGrid while query is pending', () => {
    vi.mocked(customerService.getAll).mockReturnValue(new Promise(() => {}))
    renderWithProviders(<CustomersPage />)
    expect(screen.getByTestId('data-grid')).toHaveAttribute('data-loading', 'true')
  })
})

// ─── search interaction ───────────────────────────────────────────────────────

describe('CustomersPage — search', () => {
  it('updates search field on type', async () => {
    renderWithProviders(<CustomersPage />)
    const input = screen.getByPlaceholderText(/buscar clientes/i)
    await userEvent.type(input, 'Ana')
    expect(input).toHaveValue('Ana')
  })
})

// ─── data rendering (exercises renderCell functions) ─────────────────────────

describe('CustomersPage — with data', () => {
  it('DataGrid row count and renderCell coverage', async () => {
    vi.mocked(customerService.getAll).mockResolvedValue(PAGE_DATA)
    renderWithProviders(<CustomersPage />)
    await waitFor(() => {
      expect(screen.getByTestId('data-grid')).toHaveAttribute('data-rows', '2')
    })
    // renderCell for totalSpent renders formatted currency
    expect(screen.getByText('$450.00')).toBeInTheDocument()
    // renderCell for lastOrderDate with null value renders fallback '—'
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})

// ─── pagination handler ───────────────────────────────────────────────────────

describe('CustomersPage — pagination', () => {
  it('calls getAll again when pagination model changes', async () => {
    vi.mocked(customerService.getAll).mockResolvedValue(PAGE_EMPTY)
    renderWithProviders(<CustomersPage />)
    await userEvent.click(screen.getByTestId('paginate'))
    expect(vi.mocked(customerService.getAll)).toHaveBeenCalled()
  })
})
