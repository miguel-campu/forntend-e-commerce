import { apiClient } from '@/lib/axios'
import type { Customer, CustomerFilters } from '@/types/customer'
import type { PaginatedResponse } from '@/types/api'

export const customerService = {
  getAll: async (filters?: CustomerFilters): Promise<PaginatedResponse<Customer>> => {
    const { data } = await apiClient.get<PaginatedResponse<Customer>>('/customers', {
      params: filters,
    })
    return data
  },

  getById: async (id: string): Promise<Customer> => {
    const { data } = await apiClient.get<Customer>(`/customers/${id}`)
    return data
  },
}
