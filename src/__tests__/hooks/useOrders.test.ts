import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useOrders, useOrder, useUpdateOrderStatus, useCreateOrder, usePayOrder } from '@/hooks/useOrders'
import { orderService } from '@/services/orderService'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import React from 'react'

vi.mock('@/services/orderService', () => ({
  orderService: {
    getAll: vi.fn(),
    getById: vi.fn(),
    updateStatus: vi.fn(),
    create: vi.fn(),
    pay: vi.fn(),
  },
}))

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return ({ children }: { children: ReactNode }) => (
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  )
}

describe('useOrders hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useOrders', () => {
    it('should fetch orders when filters.role is present', async () => {
      const mockOrders = { items: [{ id: '1', orderNumber: 'ORD-1' }], total: 1, page: 1, limit: 10 }
      vi.mocked(orderService.getAll).mockResolvedValueOnce(mockOrders)

      const filters = { role: 'admin' }
      const { result } = renderHook(() => useOrders(filters), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockOrders)
      expect(orderService.getAll).toHaveBeenCalledWith(filters)
    })

    it('should not fetch if role is missing', () => {
      const { result } = renderHook(() => useOrders({} as any), { wrapper: createWrapper() })
      expect(result.current.isLoading).toBe(false)
      expect(orderService.getAll).not.toHaveBeenCalled()
    })
  })

  describe('useOrder', () => {
    it('should fetch a single order', async () => {
      const mockOrder = { id: '1', orderNumber: 'ORD-1' }
      vi.mocked(orderService.getById).mockResolvedValueOnce(mockOrder)

      const { result } = renderHook(() => useOrder('1'), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockOrder)
      expect(orderService.getById).toHaveBeenCalledWith('1')
    })
  })

  describe('useUpdateOrderStatus', () => {
    it('should update order status', async () => {
      vi.mocked(orderService.updateStatus).mockResolvedValueOnce({ id: '1', status: 'shipped' } as any)

      const { result } = renderHook(() => useUpdateOrderStatus(), { wrapper: createWrapper() })

      result.current.mutate({ id: '1', status: 'shipped' })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(orderService.updateStatus).toHaveBeenCalledWith('1', 'shipped')
    })
  })

  describe('useCreateOrder', () => {
    it('should create an order', async () => {
      const newOrder = { customerName: 'Test Customer' }
      vi.mocked(orderService.create).mockResolvedValueOnce({ id: '2', ...newOrder } as any)

      const { result } = renderHook(() => useCreateOrder(), { wrapper: createWrapper() })

      result.current.mutate(newOrder as any)

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(orderService.create).toHaveBeenCalledWith(newOrder)
    })
  })

  describe('usePayOrder', () => {
    it('should pay an order', async () => {
      vi.mocked(orderService.pay).mockResolvedValueOnce(undefined)

      const { result } = renderHook(() => usePayOrder(), { wrapper: createWrapper() })

      result.current.mutate('1')

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(orderService.pay).toHaveBeenCalledWith('1')
    })
  })
})
