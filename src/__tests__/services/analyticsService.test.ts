import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types/auth'

vi.mock('@/lib/axios', () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({ data: {} }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
    patch: vi.fn().mockResolvedValue({ data: {} }),
  },
}))

import { apiClient } from '@/lib/axios'
import { analyticsService } from '@/services/analyticsService'
import type { ChartPeriod } from '@/types/analytics'

const mockedGet = vi.mocked(apiClient.get)

const MOCK_USER: User = {
  id: 'mock-user-001',
  email: 'nates@mock.com',
  name: 'Nate S.',
  role: 'admin',
}

const REAL_USER: User = {
  id: 'real-001',
  email: 'real@backend.com',
  name: 'Real User',
  role: 'viewer',
}

beforeEach(() => {
  vi.clearAllMocks()
  useAuthStore.setState({ user: null, token: null, isAuthenticated: false })
})

// ─── getDashboardMetrics ──────────────────────────────────────────────────────

describe('analyticsService.getDashboardMetrics', () => {
  const mockEmails: Array<{ email: string }> = [
    { email: 'nates@mock.com'      },
    { email: 'miguecampo@mock.com' },
  ]

  it.each(mockEmails)('returns mock metrics for mock session ($email)', async ({ email }) => {
    useAuthStore.setState({ user: { ...MOCK_USER, email }, token: 'tok', isAuthenticated: true })

    const result = await analyticsService.getDashboardMetrics()

    expect(typeof result.totalRevenue).toBe('number')
    expect(typeof result.totalOrders).toBe('number')
    expect(mockedGet).not.toHaveBeenCalled()
  })

  it('calls real API for non-mock session', async () => {
    useAuthStore.setState({ user: REAL_USER, token: 'real-tok', isAuthenticated: true })
    const fakeData = { totalRevenue: 999, totalOrders: 10, revenueChange: 1, ordersChange: 1, totalCustomers: 5, customersChange: 1, totalProducts: 20, lowStockCount: 0 }
    mockedGet.mockResolvedValueOnce({ data: fakeData })

    const result = await analyticsService.getDashboardMetrics()

    expect(mockedGet).toHaveBeenCalledWith('/analytics/metrics')
    expect(result.totalRevenue).toBe(999)
  })
})

// ─── getRevenueChart ──────────────────────────────────────────────────────────

describe('analyticsService.getRevenueChart', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: MOCK_USER, token: 'tok', isAuthenticated: true })
  })

  const periods: Array<{ period: ChartPeriod }> = [
    { period: '7d'  },
    { period: '30d' },
    { period: '90d' },
    { period: '1y'  },
  ]

  it.each(periods)('returns array for period=$period (mock session)', async ({ period }) => {
    const result = await analyticsService.getRevenueChart(period)
    expect(Array.isArray(result)).toBe(true)
    expect(result.length).toBeGreaterThan(0)
    expect(mockedGet).not.toHaveBeenCalled()
  })

  it('calls API with period param for real session', async () => {
    useAuthStore.setState({ user: REAL_USER, token: 'tok', isAuthenticated: true })
    mockedGet.mockResolvedValueOnce({ data: [] })

    await analyticsService.getRevenueChart('30d')

    expect(mockedGet).toHaveBeenCalledWith('/analytics/revenue', { params: { period: '30d' } })
  })
})

// ─── getCategorySales ─────────────────────────────────────────────────────────

describe('analyticsService.getCategorySales', () => {
  it('returns mock category array for mock session', async () => {
    useAuthStore.setState({ user: MOCK_USER, token: 'tok', isAuthenticated: true })
    const result = await analyticsService.getCategorySales()
    expect(Array.isArray(result)).toBe(true)
    expect(result.length).toBeGreaterThan(0)
    expect(mockedGet).not.toHaveBeenCalled()
  })

  it('calls /analytics/categories for real session', async () => {
    useAuthStore.setState({ user: REAL_USER, token: 'tok', isAuthenticated: true })
    mockedGet.mockResolvedValueOnce({ data: [] })

    await analyticsService.getCategorySales()

    expect(mockedGet).toHaveBeenCalledWith('/analytics/categories')
  })
})

// ─── getTopProducts ───────────────────────────────────────────────────────────

describe('analyticsService.getTopProducts', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: MOCK_USER, token: 'tok', isAuthenticated: true })
  })

  const limitCases: Array<{ limit: number }> = [
    { limit: 1 },
    { limit: 3 },
    { limit: 5 },
  ]

  it.each(limitCases)(
    'respects limit=$limit for mock session',
    async ({ limit }) => {
      const result = await analyticsService.getTopProducts(limit)
      expect(result.length).toBeLessThanOrEqual(limit)
    },
  )

  it('uses default limit of 5 for mock session', async () => {
    const result = await analyticsService.getTopProducts()
    expect(result.length).toBeLessThanOrEqual(5)
  })

  it('calls API with limit param for real session', async () => {
    useAuthStore.setState({ user: REAL_USER, token: 'tok', isAuthenticated: true })
    mockedGet.mockResolvedValueOnce({ data: [] })

    await analyticsService.getTopProducts(3)

    expect(mockedGet).toHaveBeenCalledWith('/analytics/top-products', { params: { limit: 3 } })
  })
})
