import type { ChartPeriod, DashboardMetrics, RevenueDataPoint, CategorySales, TopProduct } from '@/types/analytics'

export const MOCK_DASHBOARD_METRICS: DashboardMetrics = {
  totalRevenue: 98750,
  revenueChange: 12.4,
  totalOrders: 9990,
  ordersChange: 8.2,
  totalCustomers: 3247,
  customersChange: 4.6,
  totalProducts: 284,
  lowStockCount: 7,
}

// [revenue, orders] per day — 30 deterministic points
const RAW_30D: readonly [number, number][] = [
  [2100, 18], [1850, 15], [2400, 20], [1950, 16], [2800, 23],
  [2200, 18], [1700, 14], [3100, 26], [2600, 22], [1900, 16],
  [2500, 21], [3200, 27], [2900, 24], [2100, 18], [2700, 23],
  [1800, 15], [3400, 28], [2300, 19], [2800, 23], [3100, 26],
  [2400, 20], [2700, 23], [3000, 25], [2500, 21], [3200, 27],
  [2800, 23], [3500, 29], [3100, 26], [2900, 24], [3800, 32],
]

const DATES_30D: readonly string[] = [
  '1 Ene', '2 Ene', '3 Ene', '4 Ene', '5 Ene', '6 Ene', '7 Ene',
  '8 Ene', '9 Ene', '10 Ene', '11 Ene', '12 Ene', '13 Ene', '14 Ene',
  '15 Ene', '16 Ene', '17 Ene', '18 Ene', '19 Ene', '20 Ene', '21 Ene',
  '22 Ene', '23 Ene', '24 Ene', '25 Ene', '26 Ene', '27 Ene', '28 Ene',
  '29 Ene', '30 Ene',
]

const REVENUE_30D: readonly RevenueDataPoint[] = RAW_30D.map(([revenue, orders], i) => ({
  date: DATES_30D[i],
  revenue,
  orders,
}))

const REVENUE_7D: readonly RevenueDataPoint[] = REVENUE_30D.slice(0, 7)

// 13 weekly aggregates
const REVENUE_90D: readonly RevenueDataPoint[] = [
  { date: 'Sem 1',  revenue: 14200, orders: 118 },
  { date: 'Sem 2',  revenue: 16800, orders: 140 },
  { date: 'Sem 3',  revenue: 15300, orders: 128 },
  { date: 'Sem 4',  revenue: 18900, orders: 158 },
  { date: 'Sem 5',  revenue: 17200, orders: 144 },
  { date: 'Sem 6',  revenue: 19400, orders: 162 },
  { date: 'Sem 7',  revenue: 21000, orders: 175 },
  { date: 'Sem 8',  revenue: 18500, orders: 154 },
  { date: 'Sem 9',  revenue: 22300, orders: 186 },
  { date: 'Sem 10', revenue: 20100, orders: 168 },
  { date: 'Sem 11', revenue: 23600, orders: 197 },
  { date: 'Sem 12', revenue: 25000, orders: 208 },
  { date: 'Sem 13', revenue: 22800, orders: 190 },
]

// 12 monthly aggregates
const REVENUE_1Y: readonly RevenueDataPoint[] = [
  { date: 'Ene', revenue: 62400, orders: 520 },
  { date: 'Feb', revenue: 58900, orders: 491 },
  { date: 'Mar', revenue: 71200, orders: 593 },
  { date: 'Abr', revenue: 68500, orders: 571 },
  { date: 'May', revenue: 79300, orders: 661 },
  { date: 'Jun', revenue: 74800, orders: 623 },
  { date: 'Jul', revenue: 83200, orders: 693 },
  { date: 'Ago', revenue: 88500, orders: 738 },
  { date: 'Sep', revenue: 82100, orders: 684 },
  { date: 'Oct', revenue: 91400, orders: 762 },
  { date: 'Nov', revenue: 98750, orders: 823 },
  { date: 'Dic', revenue: 105200, orders: 877 },
]

const PERIOD_MAP: Record<ChartPeriod, readonly RevenueDataPoint[]> = {
  '7d':  REVENUE_7D,
  '30d': REVENUE_30D,
  '90d': REVENUE_90D,
  '1y':  REVENUE_1Y,
}

export function getMockRevenueData(period: ChartPeriod): readonly RevenueDataPoint[] {
  return PERIOD_MAP[period]
}

export const MOCK_CATEGORY_SALES: readonly CategorySales[] = [
  { category: 'Electrónica', sales: 3200, percentage: 32   },
  { category: 'Ropa',        sales: 2450, percentage: 24.5 },
  { category: 'Hogar',       sales: 1800, percentage: 18   },
  { category: 'Deportes',    sales: 1550, percentage: 15.5 },
  { category: 'Otros',       sales: 1000, percentage: 10   },
]

export const MOCK_TOP_PRODUCTS: readonly TopProduct[] = [
  { id: 'p-001', name: 'Nike Air Max 270',  sales: 142, revenue: 12840 },
  { id: 'p-002', name: 'Samsung Galaxy S24', sales:  89, revenue: 44500 },
  { id: 'p-003', name: 'Camiseta Oversize',  sales: 215, revenue:  6450 },
  { id: 'p-004', name: 'Auriculares Sony',   sales:  76, revenue:  9120 },
  { id: 'p-005', name: 'Tenis Adidas Ultra', sales: 128, revenue: 11520 },
]
