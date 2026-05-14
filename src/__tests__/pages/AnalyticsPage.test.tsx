import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

vi.mock('@/hooks/useAnalytics', () => ({
  useDashboardMetrics: vi.fn(),
  useRevenueChart:  vi.fn(),
  useCategorySales: vi.fn(),
  useTopProducts:   vi.fn(),
}))

import { useDashboardMetrics, useRevenueChart, useCategorySales, useTopProducts } from '@/hooks/useAnalytics'

const REVENUE_DATA = [
  { date: 'Sem 1', revenue: 10000, orders: 100 },
  { date: 'Sem 2', revenue: 12000, orders: 120 },
]

const CATEGORY_DATA = [
  { category: 'Ropa',    sales: 5000, percentage: 50 },
  { category: 'Calzado', sales: 3000, percentage: 30 },
  { category: 'Bolsos',  sales: 2000, percentage: 20 },
]

const TOP_PRODUCTS = [
  { id: 'p-1', name: 'Camiseta Básica', sales: 350, revenue: 10500 },
  { id: 'p-2', name: 'Tenis Casual',    sales: 280, revenue: 27720 },
  { id: 'p-3', name: 'Bolso de Mano',  sales: 190, revenue: 18050 },
]

function setupLoaded() {
  vi.mocked(useDashboardMetrics).mockReturnValue({ data: {}, isLoading: false } as never)
  vi.mocked(useRevenueChart).mockReturnValue({ data: REVENUE_DATA, isLoading: false } as never)
  vi.mocked(useCategorySales).mockReturnValue({ data: { topProducts: TOP_PRODUCTS }, isLoading: false } as never)
  vi.mocked(useTopProducts).mockReturnValue({ data: TOP_PRODUCTS, isLoading: false } as never)
}

function setupLoading() {
  vi.mocked(useDashboardMetrics).mockReturnValue({ data: undefined, isLoading: true } as never)
  vi.mocked(useRevenueChart).mockReturnValue({ data: undefined, isLoading: true } as never)
  vi.mocked(useCategorySales).mockReturnValue({ data: undefined, isLoading: true } as never)
  vi.mocked(useTopProducts).mockReturnValue({ data: undefined, isLoading: true } as never)
}

beforeEach(() => {
  vi.clearAllMocks()
  setupLoaded()
})

// ─── render ───────────────────────────────────────────────────────────────────

describe('AnalyticsPage — render', () => {
  it('renders page header title', () => {
    renderWithProviders(<AnalyticsPage />)
    expect(screen.getByRole('heading', { name: 'Analíticas' })).toBeInTheDocument()
  })

  it('renders all three chart section headings', () => {
    renderWithProviders(<AnalyticsPage />)
    expect(screen.getByText('Tendencia de Ingresos')).toBeInTheDocument()
    expect(screen.getByText('Inventario por Categoría')).toBeInTheDocument()
    expect(screen.getByText('Top Productos Real')).toBeInTheDocument()
  })
})

// ─── loading state ────────────────────────────────────────────────────────────

describe('AnalyticsPage — loading', () => {
  it('shows loading spinners while data is loading', () => {
    setupLoading()
    renderWithProviders(<AnalyticsPage />)
    expect(screen.getAllByRole('progressbar').length).toBeGreaterThanOrEqual(1)
  })
})

// ─── top products list ────────────────────────────────────────────────────────

describe('AnalyticsPage — top products', () => {
  it.each(TOP_PRODUCTS)('renders product $name', ({ name }) => {
    renderWithProviders(<AnalyticsPage />)
    expect(screen.getByText(name)).toBeInTheDocument()
  })

  it('renders rank numbers 1–3', () => {
    renderWithProviders(<AnalyticsPage />)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })
})
