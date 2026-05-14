import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { PageHeader } from '@/components/common/PageHeader'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

describe('PageHeader', () => {
  // ─── title ───────────────────────────────────────────────────────────────

  const titleCases: Array<{ title: string }> = [
    { title: 'Dashboard'         },
    { title: 'Gestión de Órdenes' },
    { title: 'Analíticas'         },
    { title: 'Productos'          },
  ]

  it.each(titleCases)('renders title="$title"', ({ title }) => {
    renderWithProviders(<PageHeader title={title} />)
    expect(screen.getByText(title)).toBeInTheDocument()
  })

  // ─── subtitle ─────────────────────────────────────────────────────────────

  it('renders subtitle when provided', () => {
    renderWithProviders(<PageHeader title="T" subtitle="Resumen de la tienda" />)
    expect(screen.getByText('Resumen de la tienda')).toBeInTheDocument()
  })

  it('does NOT render subtitle section when omitted', () => {
    renderWithProviders(<PageHeader title="T" />)
    expect(screen.queryByText('Resumen de la tienda')).not.toBeInTheDocument()
  })

  // ─── breadcrumbs ──────────────────────────────────────────────────────────

  it('does NOT render breadcrumbs when omitted', () => {
    renderWithProviders(<PageHeader title="T" />)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('renders breadcrumb items', () => {
    renderWithProviders(
      <PageHeader
        title="Detalle"
        breadcrumbs={[
          { label: 'Inicio', href: '/' },
          { label: 'Órdenes', href: '/orders' },
          { label: 'Detalle' },
        ]}
      />,
    )
    expect(screen.getByText('Inicio')).toBeInTheDocument()
    expect(screen.getByText('Órdenes')).toBeInTheDocument()
    expect(screen.getAllByText('Detalle').length).toBeGreaterThanOrEqual(1)
  })

  it('breadcrumb items with href render as links', () => {
    renderWithProviders(
      <PageHeader
        title="T"
        breadcrumbs={[{ label: 'Inicio', href: '/' }]}
      />,
    )
    const link = screen.getByRole('link', { name: 'Inicio' })
    expect(link).toBeInTheDocument()
  })

  // ─── action slot ──────────────────────────────────────────────────────────

  it('renders action content when provided', () => {
    renderWithProviders(
      <PageHeader title="T" action={<button>Nuevo</button>} />,
    )
    expect(screen.getByRole('button', { name: 'Nuevo' })).toBeInTheDocument()
  })
})
