import { describe, it, expect } from 'vitest'
import {
  formatCurrency,
  formatCurrencyCompact,
  formatDate,
  formatDateTime,
} from '@/utils/format'

// Reference formatters — match the implementation's exact locale/options
const CURRENCY_FMT     = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const CURRENCY_COMPACT = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', notation: 'compact' })
const DATE_FMT         = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' })
const DATETIME_FMT     = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

// ─── formatCurrency ───────────────────────────────────────────────────────────

describe('formatCurrency', () => {
  const cases: Array<{ value: number }> = [
    { value: 0       },
    { value: 1       },
    { value: 999.99  },
    { value: 1000    },
    { value: 50000   },
    { value: -250    },
    { value: 1234567 },
  ]

  it.each(cases)('matches Intl output for value=$value', ({ value }) => {
    expect(formatCurrency(value)).toBe(CURRENCY_FMT.format(value))
  })

  it('returns a non-empty string', () => {
    expect(formatCurrency(100)).toBeTruthy()
  })
})

// ─── formatCurrencyCompact ────────────────────────────────────────────────────

describe('formatCurrencyCompact', () => {
  const cases: Array<{ value: number }> = [
    { value: 0         },
    { value: 500       },
    { value: 1_000     },
    { value: 1_500     },
    { value: 10_000    },
    { value: 100_000   },
    { value: 1_000_000 },
    { value: -2_000    },
  ]

  it.each(cases)('matches Intl compact output for value=$value', ({ value }) => {
    expect(formatCurrencyCompact(value)).toBe(CURRENCY_COMPACT.format(value))
  })
})

// ─── formatDate ───────────────────────────────────────────────────────────────

describe('formatDate', () => {
  const cases: Array<{ iso: string }> = [
    { iso: '2025-01-01T12:00:00.000Z' },
    { iso: '2025-06-15T08:30:00.000Z' },
    { iso: '2024-12-31T23:59:59.000Z' },
    { iso: '2025-07-04T00:00:00.000Z' },
  ]

  it.each(cases)('matches Intl date output for $iso', ({ iso }) => {
    expect(formatDate(iso)).toBe(DATE_FMT.format(new Date(iso)))
  })

  it('returns a string', () => {
    expect(typeof formatDate('2025-03-10T00:00:00.000Z')).toBe('string')
  })
})

// ─── formatDateTime ───────────────────────────────────────────────────────────

describe('formatDateTime', () => {
  const cases: Array<{ iso: string }> = [
    { iso: '2025-01-01T08:00:00.000Z' },
    { iso: '2025-09-20T15:45:00.000Z' },
    { iso: '2025-11-11T23:00:00.000Z' },
  ]

  it.each(cases)('matches Intl datetime output for $iso', ({ iso }) => {
    expect(formatDateTime(iso)).toBe(DATETIME_FMT.format(new Date(iso)))
  })

  it('result contains time information (includes a colon)', () => {
    const result = formatDateTime('2025-05-10T14:30:00.000Z')
    expect(result).toMatch(/:/)
  })
})
