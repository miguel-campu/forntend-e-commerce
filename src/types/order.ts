export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  items: OrderItem[]
  status: OrderStatus
  subtotal: number
  shippingCost: number
  total: number
  shippingAddress: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface OrderFilters {
  search?: string
  status?: OrderStatus
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
  customerId?: string
  role?: string
}
