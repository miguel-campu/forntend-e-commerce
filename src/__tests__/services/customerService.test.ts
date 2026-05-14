import { describe, it, expect, vi, beforeEach } from 'vitest'
import { customerService } from '@/services/customerService'

vi.mock('@/lib/axios', () => ({
  apiClient: { get: vi.fn() },
}))

import { apiClient } from '@/lib/axios'
import type { CustomerFilters } from '@/types/customer'

const mockedGet = vi.mocked(apiClient.get)

beforeEach(() => vi.clearAllMocks())

// ─── getAll ───────────────────────────────────────────────────────────────────

describe('customerService.getAll', () => {
  const filterCases: Array<{ label: string; filters?: CustomerFilters }> = [
    { label: 'no filters',   filters: undefined },
    { label: 'with search',  filters: { search: 'john', page: 1, limit: 20 } },
    { label: 'page 2',       filters: { page: 2, limit: 10 } },
  ]

  it.each(filterCases)('calls GET /customers ($label)', async ({ filters }) => {
    const page = { data: [], total: 0, page: 1, limit: 10, totalPages: 0 }
    mockedGet.mockResolvedValueOnce({ data: page })
    const result = await customerService.getAll(filters)
    expect(mockedGet).toHaveBeenCalledWith('/customers', { params: filters })
    expect(result).toEqual(page)
  })
})

// ─── getById ──────────────────────────────────────────────────────────────────

describe('customerService.getById', () => {
  const idCases: Array<{ id: string }> = [
    { id: 'cust-001' },
    { id: 'cust-999' },
  ]

  it.each(idCases)('calls GET /customers/$id', async ({ id }) => {
    const fake = { id, name: 'Customer', email: `${id}@test.com` }
    mockedGet.mockResolvedValueOnce({ data: fake })
    const result = await customerService.getById(id)
    expect(mockedGet).toHaveBeenCalledWith(`/customers/${id}`)
    expect(result).toEqual(fake)
  })
})
