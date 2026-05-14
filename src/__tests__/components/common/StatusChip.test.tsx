import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { StatusChip } from '@/components/common/StatusChip'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import type { OrderStatus } from '@/types/order'

describe('StatusChip', () => {
  const statusCases: Array<{ status: OrderStatus; label: string }> = [
    { status: 'pending',    label: 'Pendiente'  },
    { status: 'processing', label: 'Procesando' },
    { status: 'shipped',    label: 'Enviado'    },
    { status: 'delivered',  label: 'Entregado'  },
    { status: 'cancelled',  label: 'Cancelado'  },
  ]

  it.each(statusCases)(
    'status=$status renders label "$label"',
    ({ status, label }) => {
      renderWithProviders(<StatusChip status={status} />)
      expect(screen.getByText(label)).toBeInTheDocument()
    },
  )

  it('renders as a chip element', () => {
    renderWithProviders(<StatusChip status="pending" />)
    // MUI Chip renders with role="button" when clickable; otherwise as a span/div
    const el = screen.getByText('Pendiente')
    expect(el).toBeInTheDocument()
  })

  it('renders all 5 statuses without throwing', () => {
    const statuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
    statuses.forEach((status) => {
      expect(() => renderWithProviders(<StatusChip status={status} />)).not.toThrow()
    })
  })
})
