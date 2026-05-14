import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { analyticsService } from '@/services/analyticsService'
import type { ChartPeriod, DashboardMetrics, RevenueDataPoint, CategorySales, TopProduct } from '@/types/analytics'

export function useDashboardMetrics(): UseQueryResult<DashboardMetrics> {
  return useQuery({
    queryKey: ['analytics', 'metrics'],
    queryFn: (): Promise<DashboardMetrics> => analyticsService.getDashboardMetrics(),
    refetchInterval: 1000 * 60 * 5,
  })
}

export function useRevenueChart(period: ChartPeriod = '30d'): UseQueryResult<RevenueDataPoint[]> {
  return useQuery({
    queryKey: ['analytics', 'revenue', period],
    queryFn: (): Promise<RevenueDataPoint[]> => analyticsService.getRevenueChart(period),
  })
}

export function useCategorySales(): UseQueryResult<CategorySales[]> {
  return useQuery({
    queryKey: ['analytics', 'categories'],
    queryFn: (): Promise<CategorySales[]> => analyticsService.getCategorySales(),
  })
}

export function useTopProducts(): UseQueryResult<TopProduct[]> {
  return useQuery({
    queryKey: ['analytics', 'top-products'],
    queryFn: (): Promise<TopProduct[]> => analyticsService.getTopProducts(),
  })
}
