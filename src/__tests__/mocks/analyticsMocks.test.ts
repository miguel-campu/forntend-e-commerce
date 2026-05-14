import { describe, it, expect } from 'vitest'
import {
  MOCK_DASHBOARD_METRICS,
  getMockRevenueData,
  MOCK_CATEGORY_SALES,
  MOCK_TOP_PRODUCTS,
} from '@/mocks/analyticsMocks'
import type { ChartPeriod } from '@/types/analytics'

// ─── MOCK_DASHBOARD_METRICS ───────────────────────────────────────────────────

describe('MOCK_DASHBOARD_METRICS', () => {
  const numericFields: Array<keyof typeof MOCK_DASHBOARD_METRICS> = [
    'totalRevenue', 'revenueChange', 'totalOrders', 'ordersChange',
    'totalCustomers', 'customersChange', 'totalProducts', 'lowStockCount',
  ]

  it.each(numericFields)('%s is a finite number', (field) => {
    expect(typeof MOCK_DASHBOARD_METRICS[field]).toBe('number')
    expect(Number.isFinite(MOCK_DASHBOARD_METRICS[field])).toBe(true)
  })

  it('lowStockCount is a non-negative integer', () => {
    expect(MOCK_DASHBOARD_METRICS.lowStockCount).toBeGreaterThanOrEqual(0)
    expect(Number.isInteger(MOCK_DASHBOARD_METRICS.lowStockCount)).toBe(true)
  })

  it('totalRevenue is positive', () => {
    expect(MOCK_DASHBOARD_METRICS.totalRevenue).toBeGreaterThan(0)
  })
})

// ─── getMockRevenueData ───────────────────────────────────────────────────────

describe('getMockRevenueData', () => {
  const periodCases: Array<{ period: ChartPeriod; minPoints: number; maxPoints: number }> = [
    { period: '7d',  minPoints:  7, maxPoints:  7 },
    { period: '30d', minPoints: 30, maxPoints: 30 },
    { period: '90d', minPoints:  8, maxPoints: 14 },
    { period: '1y',  minPoints: 12, maxPoints: 12 },
  ]

  it.each(periodCases)(
    'period=$period returns between $minPoints and $maxPoints points',
    ({ period, minPoints, maxPoints }) => {
      const data = getMockRevenueData(period)
      expect(data.length).toBeGreaterThanOrEqual(minPoints)
      expect(data.length).toBeLessThanOrEqual(maxPoints)
    },
  )

  it.each(['7d', '30d', '90d', '1y'] as ChartPeriod[])(
    'every point for period=%s has date, revenue, orders',
    (period) => {
      getMockRevenueData(period).forEach((point) => {
        expect(typeof point.date).toBe('string')
        expect(point.date.length).toBeGreaterThan(0)
        expect(typeof point.revenue).toBe('number')
        expect(point.revenue).toBeGreaterThan(0)
        expect(typeof point.orders).toBe('number')
        expect(point.orders).toBeGreaterThan(0)
      })
    },
  )

  it('returns data with consistent length across calls', () => {
    const a = getMockRevenueData('30d')
    const b = getMockRevenueData('30d')
    expect(a.length).toBe(b.length)
    expect(a[0]).toEqual(b[0])
  })
})

// ─── MOCK_CATEGORY_SALES ──────────────────────────────────────────────────────

describe('MOCK_CATEGORY_SALES', () => {
  it('contains at least 3 categories', () => {
    expect(MOCK_CATEGORY_SALES.length).toBeGreaterThanOrEqual(3)
  })

  it('every entry has category, sales and percentage', () => {
    MOCK_CATEGORY_SALES.forEach(({ category, sales, percentage }) => {
      expect(typeof category).toBe('string')
      expect(sales).toBeGreaterThan(0)
      expect(percentage).toBeGreaterThan(0)
      expect(percentage).toBeLessThanOrEqual(100)
    })
  })

  it('percentages sum approximately to 100', () => {
    const total = MOCK_CATEGORY_SALES.reduce((acc, c) => acc + c.percentage, 0)
    expect(total).toBeCloseTo(100, 0)
  })
})

// ─── MOCK_TOP_PRODUCTS ────────────────────────────────────────────────────────

describe('MOCK_TOP_PRODUCTS', () => {
  it('contains at least 3 products', () => {
    expect(MOCK_TOP_PRODUCTS.length).toBeGreaterThanOrEqual(3)
  })

  it('every product has id, name, sales, revenue', () => {
    MOCK_TOP_PRODUCTS.forEach(({ id, name, sales, revenue }) => {
      expect(typeof id).toBe('string')
      expect(typeof name).toBe('string')
      expect(sales).toBeGreaterThan(0)
      expect(revenue).toBeGreaterThan(0)
    })
  })

  it('product ids are unique', () => {
    const ids = MOCK_TOP_PRODUCTS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
