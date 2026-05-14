import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import InventoryIcon from '@mui/icons-material/Inventory'
import { MetricCard } from '@/components/common/MetricCard'
import type { SparklinePoint } from '@/components/common/MetricCard'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

const ICON = <InventoryIcon data-testid="metric-icon" />

// ─── title + value ────────────────────────────────────────────────────────────

describe('MetricCard — title and value', () => {
  const cases: Array<{ title: string; value: string | number }> = [
    { title: 'Productos',    value: 284          },
    { title: 'Ingresos',     value: '$1.2K'      },
    { title: 'Clientes',     value: 3247         },
    { title: 'Órdenes',      value: 0            },
    { title: 'Largo título que debería renderizarse', value: '99,999' },
  ]

  it.each(cases)('renders title="$title" and value=$value', ({ title, value }) => {
    renderWithProviders(<MetricCard title={title} value={value} icon={ICON} />)
    expect(screen.getByText(title)).toBeInTheDocument()
    expect(screen.getByText(String(value))).toBeInTheDocument()
  })
})

// ─── change indicator ─────────────────────────────────────────────────────────

describe('MetricCard — change indicator', () => {
  it('does NOT render change chip when change is undefined', () => {
    renderWithProviders(<MetricCard title="T" value={0} icon={ICON} />)
    expect(screen.queryByText(/la semana pasada/i)).not.toBeInTheDocument()
  })

  const changeCases: Array<{ change: number; sign: string }> = [
    { change:   12.4,  sign: '+' },
    { change:    0.0,  sign: '+' },
    { change:   -5.6,  sign: ''  },
    { change:  100.0,  sign: '+' },
    { change:  -99.9,  sign: ''  },
  ]

  it.each(changeCases)(
    'change=$change shows $sign prefix in chip',
    ({ change, sign }) => {
      renderWithProviders(<MetricCard title="T" value={0} change={change} icon={ICON} />)
      const chip = screen.getByText(new RegExp(`${sign === '+' ? '\\+' : ''}${Math.abs(change).toFixed(1)}%`))
      expect(chip).toBeInTheDocument()
    },
  )

  it('renders custom changeLabel', () => {
    renderWithProviders(
      <MetricCard title="T" value={0} change={5} changeLabel="este mes" icon={ICON} />,
    )
    expect(screen.getByText('este mes')).toBeInTheDocument()
  })
})

// ─── sparkline ────────────────────────────────────────────────────────────────

describe('MetricCard — sparkline', () => {
  const sparklineData: SparklinePoint[] = [
    { value: 100 }, { value: 120 }, { value: 90 },
    { value: 150 }, { value: 130 }, { value: 180 },
  ]

  it('renders without crashing when sparklineData is provided', () => {
    renderWithProviders(
      <MetricCard title="T" value={0} icon={ICON} sparklineData={sparklineData} />,
    )
    // The title must still appear regardless of sparkline
    expect(screen.getByText('T')).toBeInTheDocument()
  })

  it('renders without crashing when sparklineData is empty', () => {
    expect(() =>
      renderWithProviders(
        <MetricCard title="T" value={0} icon={ICON} sparklineData={[]} />,
      ),
    ).not.toThrow()
  })

  it('renders without crashing when sparklineData is undefined', () => {
    expect(() =>
      renderWithProviders(<MetricCard title="T" value={0} icon={ICON} />),
    ).not.toThrow()
  })
})
