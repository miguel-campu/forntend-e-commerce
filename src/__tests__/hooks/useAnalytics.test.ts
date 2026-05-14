import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useDashboardMetrics, useRevenueChart, useCategorySales, useTopProducts } from '@/hooks/useAnalytics'
import { analyticsService } from '@/services/analyticsService'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import React from 'react'

vi.mock('@/services/analyticsService', () => ({
  analyticsService: {
    getDashboardMetrics: vi.fn(),
    getRevenueChart: vi.fn(),
    getCategorySales: vi.fn(),
    getTopProducts: vi.fn(),
  },
}))

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return ({ children }: { children: ReactNode }) => (
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  )
}

describe('useAnalytics hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useDashboardMetrics', () => {
    it('should fetch dashboard metrics', async () => {
      const mockMetrics = { totalRevenue: 1000, totalOrders: 50, totalCustomers: 20, activeProducts: 10, revenueGrowth: 5, ordersGrowth: 2, customersGrowth: 1, productsGrowth: 0 }
      vi.mocked(analyticsService.getDashboardMetrics).mockResolvedValueOnce(mockMetrics as any)

      const { result } = renderHook(() => useDashboardMetrics(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockMetrics)
      expect(analyticsService.getDashboardMetrics).toHaveBeenCalled()
    })
  })

  describe('useRevenueChart', () => {
    it('should fetch revenue chart data', async () => {
      const mockData = [{ date: '2023-01-01', revenue: 100 }]
      vi.mocked(analyticsService.getRevenueChart).mockResolvedValueOnce(mockData as any)

      const { result } = renderHook(() => useRevenueChart('7d'), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockData)
      expect(analyticsService.getRevenueChart).toHaveBeenCalledWith('7d')
    })
  })

  describe('useCategorySales', () => {
    it('should fetch category sales', async () => {
      const mockData = [{ category: 'Electronics', sales: 500 }]
      vi.mocked(analyticsService.getCategorySales).mockResolvedValueOnce(mockData as any)

      const { result } = renderHook(() => useCategorySales(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockData)
      expect(analyticsService.getCategorySales).toHaveBeenCalled()
    })
  })

  describe('useTopProducts', () => {
    it('should fetch top products', async () => {
      const mockData = [{ id: '1', name: 'Product 1', sales: 100, revenue: 1000 }]
      vi.mocked(analyticsService.getTopProducts).mockResolvedValueOnce(mockData as any)

      const { result } = renderHook(() => useTopProducts(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockData)
      expect(analyticsService.getTopProducts).toHaveBeenCalled()
    })
  })
})
