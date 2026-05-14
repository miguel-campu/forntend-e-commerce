import { apiClient } from '@/lib/axios'
import type { ChartPeriod, DashboardMetrics, RevenueDataPoint, CategorySales, TopProduct } from '@/types/analytics'
import { useAuthStore } from '@/store/authStore'
import { 
  MOCK_DASHBOARD_METRICS, 
  getMockRevenueData, 
  MOCK_CATEGORY_SALES, 
  MOCK_TOP_PRODUCTS 
} from '@/mocks/analyticsMocks'

const isMockUser = () => {
  const user = useAuthStore.getState().user
  return user?.email === 'nates@mock.com' || user?.email === 'miguecampo@mock.com'
}

export const analyticsService = {
  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    if (isMockUser()) return MOCK_DASHBOARD_METRICS
    const { data } = await apiClient.get<DashboardMetrics>('/analytics/metrics')
    return data
  },

  getRevenueChart: async (period: ChartPeriod = '30d'): Promise<RevenueDataPoint[]> => {
    if (isMockUser()) return [...getMockRevenueData(period)]
    const { data } = await apiClient.get<RevenueDataPoint[]>('/analytics/revenue', {
      params: { period },
    })
    return data
  },

  getCategorySales: async (): Promise<CategorySales[]> => {
    if (isMockUser()) return [...MOCK_CATEGORY_SALES]
    const { data } = await apiClient.get<CategorySales[]>('/analytics/categories')
    return data
  },

  getTopProducts: async (limit: number = 5): Promise<TopProduct[]> => {
    if (isMockUser()) return [...MOCK_TOP_PRODUCTS].slice(0, limit)
    const { data } = await apiClient.get<TopProduct[]>('/analytics/top-products', {
      params: { limit },
    })
    return data
  },
}
