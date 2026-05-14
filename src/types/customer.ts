export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
  totalOrders: number
  totalSpent: number
  lastOrderDate?: string
  createdAt: string
}

export interface CustomerFilters {
  search?: string
  page?: number
  limit?: number
}
