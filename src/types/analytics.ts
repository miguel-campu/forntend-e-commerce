export type ChartPeriod = '7d' | '30d' | '90d' | '1y'

export const CHART_PERIODS = ['7d', '30d', '90d', '1y'] as const satisfies readonly ChartPeriod[]

export interface DashboardMetrics {
  totalRevenue: number
  revenueChange: number
  totalOrders: number
  ordersChange: number
  totalCustomers: number
  customersChange: number
  totalProducts: number
  lowStockCount: number
  avgTicket: number
}

export interface RevenueDataPoint {
  date: string
  revenue: number
  orders: number
}

export interface CategorySales {
  category: string
  sales: number
  percentage: number
}

export interface TopProduct {
  id: string
  name: string
  sales: number
  revenue: number
}
