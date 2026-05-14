import { apiClient } from '@/lib/axios'
import type { Order, OrderFilters, OrderStatus } from '@/types/order'
import type { PaginatedResponse } from '@/types/api'

export const orderService = {
  getAll: async (filters?: OrderFilters): Promise<PaginatedResponse<Order>> => {
    const { data } = await apiClient.get<PaginatedResponse<Order>>('/orders', {
      params: filters,
    })
    return data
  },

  getById: async (id: string): Promise<Order> => {
    const { data } = await apiClient.get<Order>(`/orders/${id}`)
    return data
  },

  create: async (order: Partial<Order>): Promise<Order> => {
    const { data } = await apiClient.post<Order>('/orders', order)
    return data
  },

  pay: async (id: string): Promise<void> => {
    await apiClient.post(`/orders/${id}/pay`)
  },

  updateStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    const { data } = await apiClient.patch<Order>(`/orders/${id}/status`, { status })
    return data
  },
}
