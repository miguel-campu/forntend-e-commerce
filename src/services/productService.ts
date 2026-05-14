import { apiClient } from '@/lib/axios'
import type { Product, ProductFilters, CreateProductDto, UpdateProductDto } from '@/types/product'
import type { PaginatedResponse } from '@/types/api'

export const productService = {
  getAll: async (filters?: ProductFilters): Promise<PaginatedResponse<Product>> => {
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', {
      params: filters,
    })
    return data
  },

  getById: async (id: string): Promise<Product> => {
    const { data } = await apiClient.get<Product>(`/products/${id}`)
    return data
  },

  create: async (product: CreateProductDto): Promise<Product> => {
    const { data } = await apiClient.post<Product>('/products', product)
    return data
  },

  update: async (id: string, product: UpdateProductDto): Promise<Product> => {
    const { data } = await apiClient.put<Product>(`/products/${id}`, product)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/products/${id}`)
  },
}
