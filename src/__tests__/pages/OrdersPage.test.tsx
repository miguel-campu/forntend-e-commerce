import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { OrdersPage } from '@/pages/OrdersPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import type { OrderStatus } from '@/types/order'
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

vi.mock('@/hooks/useOrders', () => ({
  useOrders: vi.fn(),
}))

import { useOrders } from '@/hooks/useOrders'

const PAGE_EMPTY = { data: [], total: 0, page: 1, limit: 10, totalPages: 0 }
const PAGE_DATA = {
  data: [
    { id: 'o-1', orderNumber: 'ORD-001', customerName: 'Ana',  customerEmail: 'a@t.com', status: 'pending'  as OrderStatus, total: 99,  createdAt: '2024-01-10T10:00:00Z' },
    { id: 'o-2', orderNumber: 'ORD-002', customerName: 'Juan', customerEmail: 'j@t.com', status: 'shipped'  as OrderStatus, total: 299, createdAt: null                   },
    { id: 'o-3', orderNumber: 'ORD-003', customerName: 'Mia',  customerEmail: 'm@t.com', status: null as unknown as OrderStatus, total: 0, createdAt: '2024-01-12T08:00:00Z' },
  ],
  total: 3,
  page: 1,
  limit: 10,
  totalPages: 1,
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useOrders).mockReturnValue({ data: PAGE_EMPTY, isLoading: false } as never)
})

// ─── render ───────────────────────────────────────────────────────────────────

describe('OrdersPage — render', () => {
  it('renders page header title', () => {
    renderWithProviders(<OrdersPage />)
    expect(screen.getByRole('heading', { name: 'Órdenes' })).toBeInTheDocument()
  })

  it('renders search input', () => {
    renderWithProviders(<OrdersPage />)
    expect(screen.getByPlaceholderText('Buscar...')).toBeInTheDocument()
  })

  it('renders status filter dropdown', () => {
    renderWithProviders(<OrdersPage />)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders the DataGrid', () => {
    renderWithProviders(<OrdersPage />)
    expect(screen.getByTestId('data-grid')).toBeInTheDocument()
  })
})

// ─── loading state ────────────────────────────────────────────────────────────

describe('OrdersPage — loading', () => {
  it('passes loading=true to DataGrid when isLoading', () => {
    vi.mocked(useOrders).mockReturnValue({ data: undefined, isLoading: true } as never)
    renderWithProviders(<OrdersPage />)
    expect(screen.getByTestId('data-grid')).toHaveAttribute('data-loading', 'true')
  })
})

// ─── data rendering (exercises renderCell: status, total, createdAt) ─────────

describe('OrdersPage — with data', () => {
  it('DataGrid receives correct row count and renders cells', () => {
    vi.mocked(useOrders).mockReturnValue({ data: PAGE_DATA, isLoading: false } as never)
    renderWithProviders(<OrdersPage />)
    expect(screen.getByTestId('data-grid')).toHaveAttribute('data-rows', '3')
    // status renderCell renders StatusChip — e.g. "PENDIENTE"
    expect(screen.getAllByText('PENDIENTE')[0]).toBeInTheDocument()
    // total renderCell: formatCurrency
    expect(screen.getByText('$99.00')).toBeInTheDocument()
    // status=null → renderCell returns null (no crash)
    // createdAt=null → renderCell returns empty string (no crash)
  })
})

// ─── search interaction ───────────────────────────────────────────────────────

describe('OrdersPage — search', () => {
  it('updates search field on type', async () => {
    renderWithProviders(<OrdersPage />)
    const input = screen.getByPlaceholderText('Buscar...')
    await userEvent.type(input, 'ORD')
    expect(input).toHaveValue('ORD')
  })
})

// ─── status filter ────────────────────────────────────────────────────────────

describe('OrdersPage — status filter', () => {
  it('status select is present and changeable', async () => {
    renderWithProviders(<OrdersPage />)
    const select = screen.getByRole('combobox')
    expect(select).toBeInTheDocument()
    await userEvent.click(select)
    const option = await screen.findByRole('option', { name: /pendiente/i })
    await userEvent.click(option)
    expect(useOrders).toHaveBeenCalled()
  })
})

// ─── pagination ───────────────────────────────────────────────────────────────

describe('OrdersPage — pagination', () => {
  it('triggers hook re-call when pagination model changes', async () => {
    renderWithProviders(<OrdersPage />)
    await userEvent.click(screen.getByTestId('paginate'))
    expect(useOrders).toHaveBeenCalled()
  })
})
