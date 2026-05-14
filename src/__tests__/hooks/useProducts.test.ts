import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useProducts, useProduct, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/useProducts'
import { productService } from '@/services/productService'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import React from 'react'

vi.mock('@/services/productService', () => ({
  productService: {
    getAll: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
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

describe('useProducts hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useProducts', () => {
    it('should fetch products', async () => {
      const mockProducts = { items: [{ id: '1', name: 'Product 1' }], total: 1, page: 1, limit: 10 }
      vi.mocked(productService.getAll).mockResolvedValueOnce(mockProducts)

      const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockProducts)
      expect(productService.getAll).toHaveBeenCalled()
    })
  })

  describe('useProduct', () => {
    it('should fetch a single product', async () => {
      const mockProduct = { id: '1', name: 'Product 1' }
      vi.mocked(productService.getById).mockResolvedValueOnce(mockProduct)

      const { result } = renderHook(() => useProduct('1'), { wrapper: createWrapper() })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(result.current.data).toEqual(mockProduct)
      expect(productService.getById).toHaveBeenCalledWith('1')
    })

    it('should not fetch if id is missing', () => {
      const { result } = renderHook(() => useProduct(''), { wrapper: createWrapper() })
      expect(result.current.isLoading).toBe(false)
      expect(productService.getById).not.toHaveBeenCalled()
    })
  })

  describe('useCreateProduct', () => {
    it('should create a product', async () => {
      const newProduct = { name: 'New Product', price: 10, stock: 5, categoryId: 'cat1', sku: 'sku1' }
      vi.mocked(productService.create).mockResolvedValueOnce({ id: '2', ...newProduct })

      const { result } = renderHook(() => useCreateProduct(), { wrapper: createWrapper() })

      result.current.mutate(newProduct as any)

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(productService.create).toHaveBeenCalledWith(newProduct)
    })
  })

  describe('useUpdateProduct', () => {
    it('should update a product', async () => {
      const updateData = { name: 'Updated Product' }
      vi.mocked(productService.update).mockResolvedValueOnce({ id: '1', ...updateData } as any)

      const { result } = renderHook(() => useUpdateProduct(), { wrapper: createWrapper() })

      result.current.mutate({ id: '1', data: updateData })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(productService.update).toHaveBeenCalledWith('1', updateData)
    })
  })

  describe('useDeleteProduct', () => {
    it('should delete a product', async () => {
      vi.mocked(productService.delete).mockResolvedValueOnce(undefined)

      const { result } = renderHook(() => useDeleteProduct(), { wrapper: createWrapper() })

      result.current.mutate('1')

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(productService.delete).toHaveBeenCalledWith('1')
    })
  })
})
