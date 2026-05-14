import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DashboardPage } from '@/pages/DashboardPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import type { DashboardMetrics } from '@/types/analytics'

vi.mock('@/hooks/useAnalytics', () => ({
  useDashboardMetrics: vi.fn(),
  useRevenueChart:     vi.fn(),
  useCategorySales:    vi.fn(),
}))

vi.mock('@/hooks/useProducts', () => ({
  useProducts: vi.fn(),
}))

vi.mock('@/hooks/useOrders', () => ({
  useOrders: vi.fn(),
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

import { useDashboardMetrics, useRevenueChart, useCategorySales } from '@/hooks/useAnalytics'
import { useProducts } from '@/hooks/useProducts'
import { useOrders } from '@/hooks/useOrders'
import { useAuthStore } from '@/store/authStore'

const METRICS: DashboardMetrics = {
  totalRevenue: 98750,
  revenueChange: 12.4,
  totalOrders: 9990,
  ordersChange: 8.2,
  totalCustomers: 3247,
  customersChange: 4.6,
  totalProducts: 284,
  lowStockCount: 7,
}

const REVENUE_DATA = [
  { date: 'Jan', revenue: 10000, orders: 100 },
  { date: 'Feb', revenue: 12000, orders: 120 },
]

const CATEGORY_DATA = {
  topProducts: [
    { name: 'Product A', sales: 100, revenue: 1000 },
  ]
}

const mockRefetch = vi.fn()

function setupMocks(overrides: {
  metricsLoading?: boolean
  metricsError?: boolean
  metrics?: DashboardMetrics | undefined
} = {}) {
  const { metricsLoading = false, metricsError = false, metrics = METRICS } = overrides

  vi.mocked(useAuthStore).mockReturnValue({ user: { name: 'Nate S.', role: 'admin' } } as never)

  vi.mocked(useDashboardMetrics).mockReturnValue({
    data: metrics,
    isLoading: metricsLoading,
    isError: metricsError,
    refetch: mockRefetch,
  } as never)

  vi.mocked(useRevenueChart).mockReturnValue({
    data: REVENUE_DATA,
    isLoading: false,
  } as never)

  vi.mocked(useCategorySales).mockReturnValue({
    data: CATEGORY_DATA,
    isLoading: false,
  } as never)

  vi.mocked(useProducts).mockReturnValue({
    data: { data: [] },
    isLoading: false,
  } as never)

  vi.mocked(useOrders).mockReturnValue({
    data: { data: [] },
    isLoading: false,
  } as never)
}

beforeEach(() => {
  vi.clearAllMocks()
  setupMocks()
})

// ─── loading state ────────────────────────────────────────────────────────────

describe('DashboardPage — loading', () => {
  it('renders LoadingState while metrics are loading', () => {
    setupMocks({ metricsLoading: true, metrics: undefined })
    renderWithProviders(<DashboardPage />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})

// ─── error state ─────────────────────────────────────────────────────────────

describe('DashboardPage — error', () => {
  it('renders ErrorState when metrics fail', () => {
    setupMocks({ metricsError: true, metrics: undefined })
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText(/error/i)).toBeInTheDocument()
  })

  it('calls refetch when retry button is clicked', async () => {
    setupMocks({ metricsError: true, metrics: undefined })
    renderWithProviders(<DashboardPage />)
    const retryBtn = screen.getByRole('button', { name: /reintentar/i })
    await userEvent.click(retryBtn)
    expect(mockRefetch).toHaveBeenCalledOnce()
  })
})

// ─── success state ────────────────────────────────────────────────────────────

describe('DashboardPage — success', () => {
  it('renders greeting with user name', () => {
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText(/nate s\./i)).toBeInTheDocument()
  })

  it('renders all four metric card titles', () => {
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText('Ingresos Totales')).toBeInTheDocument()
    expect(screen.getByText('Pedidos Activos')).toBeInTheDocument()
    expect(screen.getByText('Clientes')).toBeInTheDocument()
    expect(screen.getByText('Ticket Promedio')).toBeInTheDocument()
  })

  it('renders quick summary section', () => {
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText('Actividad Reciente de Ventas')).toBeInTheDocument()
  })

  it('shows welcome message content', () => {
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText(/hoy es un gran día para tu negocio/i)).toBeInTheDocument()
  })
})

// ─── period toggle ────────────────────────────────────────────────────────────

describe('DashboardPage — period toggle', () => {
  it('renders Dashboard content correctly', () => {
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText('Catálogo Destacado')).toBeInTheDocument()
  })
})
