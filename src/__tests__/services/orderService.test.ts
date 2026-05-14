import { describe, it, expect, vi, beforeEach } from 'vitest'
import { orderService } from '@/services/orderService'

vi.mock('@/lib/axios', () => ({
  apiClient: { get: vi.fn(), patch: vi.fn() },
}))

import { apiClient } from '@/lib/axios'
import type { OrderStatus } from '@/types/order'

const mockedGet   = vi.mocked(apiClient.get)
const mockedPatch = vi.mocked(apiClient.patch)

beforeEach(() => vi.clearAllMocks())

// ─── getAll ───────────────────────────────────────────────────────────────────

describe('orderService.getAll', () => {
  it('calls GET /orders with no filters', async () => {
    mockedGet.mockResolvedValueOnce({ data: { items: [], total: 0, page: 1, limit: 10 } })
    await orderService.getAll()
    expect(mockedGet).toHaveBeenCalledWith('/orders', { params: undefined })
  })

  it('calls GET /orders with filters', async () => {
    const filters = { status: 'pending' as OrderStatus, page: 1, limit: 10 }
    mockedGet.mockResolvedValueOnce({ data: { items: [], total: 0, page: 1, limit: 10 } })
    await orderService.getAll(filters)
    expect(mockedGet).toHaveBeenCalledWith('/orders', { params: filters })
  })
})

// ─── getById ──────────────────────────────────────────────────────────────────

describe('orderService.getById', () => {
  const idCases: Array<{ id: string }> = [
    { id: 'ord-001' },
    { id: 'ord-XYZ' },
  ]

  it.each(idCases)('calls GET /orders/$id', async ({ id }) => {
    const fake = { id, status: 'pending' }
    mockedGet.mockResolvedValueOnce({ data: fake })
    const result = await orderService.getById(id)
    expect(mockedGet).toHaveBeenCalledWith(`/orders/${id}`)
    expect(result).toEqual(fake)
  })
})

// ─── updateStatus ─────────────────────────────────────────────────────────────

describe('orderService.updateStatus', () => {
  const statusCases: Array<{ id: string; status: OrderStatus }> = [
    { id: 'ord-001', status: 'processing' },
    { id: 'ord-002', status: 'shipped'    },
    { id: 'ord-003', status: 'delivered'  },
    { id: 'ord-004', status: 'cancelled'  },
  ]

  it.each(statusCases)(
    'calls PATCH /orders/$id/status with status=$status',
    async ({ id, status }) => {
      mockedPatch.mockResolvedValueOnce({ data: { id, status } })
      const result = await orderService.updateStatus(id, status)
      expect(mockedPatch).toHaveBeenCalledWith(`/orders/${id}/status`, { status })
      expect(result).toEqual({ id, status })
    },
  )
})
