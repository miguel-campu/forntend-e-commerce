import { describe, it, expect, vi, beforeEach } from 'vitest'
import { productService } from '@/services/productService'

vi.mock('@/lib/axios', () => ({
  apiClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

import { apiClient } from '@/lib/axios'

const mockedGet    = vi.mocked(apiClient.get)
const mockedPost   = vi.mocked(apiClient.post)
const mockedPut    = vi.mocked(apiClient.put)
const mockedDelete = vi.mocked(apiClient.delete)

const PAGE: import('@/types/api').PaginatedResponse<import('@/types/product').Product> = {
  items: [], total: 0, page: 1, limit: 10,
}

beforeEach(() => vi.clearAllMocks())

// ─── getAll ───────────────────────────────────────────────────────────────────

describe('productService.getAll', () => {
  const filterCases: Array<{ label: string; filters?: import('@/types/product').ProductFilters }> = [
    { label: 'no filters',   filters: undefined      },
    { label: 'with search',  filters: { search: 'nike', page: 1, limit: 10 } },
  ]

  it.each(filterCases)('calls GET /products ($label)', async ({ filters }) => {
    mockedGet.mockResolvedValueOnce({ data: PAGE })
    const result = await productService.getAll(filters)
    expect(mockedGet).toHaveBeenCalledWith('/products', { params: filters })
    expect(result).toEqual(PAGE)
  })
})

// ─── getById ──────────────────────────────────────────────────────────────────

describe('productService.getById', () => {
  const idCases: Array<{ id: string }> = [
    { id: 'prod-001' },
    { id: 'prod-999' },
  ]

  it.each(idCases)('calls GET /products/$id', async ({ id }) => {
    const fake = { id, name: 'Product' }
    mockedGet.mockResolvedValueOnce({ data: fake })
    const result = await productService.getById(id)
    expect(mockedGet).toHaveBeenCalledWith(`/products/${id}`)
    expect(result).toEqual(fake)
  })
})

// ─── create ───────────────────────────────────────────────────────────────────

describe('productService.create', () => {
  it('calls POST /products with payload', async () => {
    const dto = { name: 'New', price: 99, stock: 10, categoryId: 'cat-1', sku: 'SKU-1' }
    const created = { id: 'p-new', ...dto }
    mockedPost.mockResolvedValueOnce({ data: created })
    const result = await productService.create(dto as never)
    expect(mockedPost).toHaveBeenCalledWith('/products', dto)
    expect(result).toEqual(created)
  })
})

// ─── update ───────────────────────────────────────────────────────────────────

describe('productService.update', () => {
  const updateCases: Array<{ id: string; field: string; value: unknown }> = [
    { id: 'p-001', field: 'price', value: 199 },
    { id: 'p-002', field: 'name',  value: 'Updated' },
  ]

  it.each(updateCases)('calls PUT /products/$id with $field', async ({ id, field, value }) => {
    const patch = { [field]: value }
    mockedPut.mockResolvedValueOnce({ data: { id, ...patch } })
    await productService.update(id, patch as never)
    expect(mockedPut).toHaveBeenCalledWith(`/products/${id}`, patch)
  })
})

// ─── delete ───────────────────────────────────────────────────────────────────

describe('productService.delete', () => {
  const deleteCases: Array<{ id: string }> = [
    { id: 'p-001' },
    { id: 'p-777' },
  ]

  it.each(deleteCases)('calls DELETE /products/$id', async ({ id }) => {
    mockedDelete.mockResolvedValueOnce({})
    await productService.delete(id)
    expect(mockedDelete).toHaveBeenCalledWith(`/products/${id}`)
  })
})
