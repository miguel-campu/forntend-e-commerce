const CURRENCY_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

const CURRENCY_COMPACT_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  notation: 'compact',
})

const DATE_FORMATTER = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' })

const DATETIME_FORMATTER = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatCurrency(value: number): string {
  return CURRENCY_FORMATTER.format(value)
}

export function formatCurrencyCompact(value: number): string {
  return CURRENCY_COMPACT_FORMATTER.format(value)
}

export function formatDate(isoString: string): string {
  return DATE_FORMATTER.format(new Date(isoString))
}

export function formatDateTime(isoString: string): string {
  return DATETIME_FORMATTER.format(new Date(isoString))
}
