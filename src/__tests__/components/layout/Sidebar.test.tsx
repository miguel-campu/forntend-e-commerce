import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Sidebar } from '@/components/layout/Sidebar'
import { useAuthStore } from '@/store/authStore'

const theme = createTheme()
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })

interface RenderOpts {
  initialPath?: string
  collapsed?: boolean
  onCollapse?: () => void
}

function renderSidebar({ initialPath = '/dashboard', collapsed = false, onCollapse = vi.fn() }: RenderOpts = {}) {
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Sidebar
            drawerWidth={260}
            collapsed={collapsed}
            onCollapse={onCollapse}
          />
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

const ADMIN_USER = { id: '1', email: 'admin@test.com', name: 'Admin', role: 'admin' as const }

beforeEach(() => {
  vi.clearAllMocks()
  useAuthStore.setState({ user: ADMIN_USER, isAuthenticated: true })
})

// ─── nav item labels ──────────────────────────────────────────────────────────

describe('Sidebar — nav items', () => {
  const navItems = ['Dashboard', 'Analíticas', 'Usuarios', 'Productos', 'Órdenes']

  it.each(navItems)('renders nav item "%s"', (label) => {
    renderSidebar()
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('renders section headings when expanded', () => {
    renderSidebar()
    expect(screen.getByText('PANORAMA')).toBeInTheDocument()
    expect(screen.getByText('GESTIÓN')).toBeInTheDocument()
  })
})

// ─── active state ─────────────────────────────────────────────────────────────

describe('Sidebar — active state', () => {
  it('renders Dashboard nav button on /dashboard route', () => {
    renderSidebar({ initialPath: '/dashboard' })
    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument()
  })

  it('renders Analíticas nav button on /analytics route', () => {
    renderSidebar({ initialPath: '/analytics' })
    expect(screen.getByRole('link', { name: /analíticas/i })).toBeInTheDocument()
  })
})

// ─── collapse ─────────────────────────────────────────────────────────────────

describe('Sidebar — collapse behavior', () => {
  it('hides section titles when collapsed', () => {
    renderSidebar({ collapsed: true })
    expect(screen.queryByText('PANORAMA')).not.toBeInTheDocument()
    expect(screen.queryByText('GESTIÓN')).not.toBeInTheDocument()
  })

  it('calls onCollapse when collapse button is clicked', async () => {
    const onCollapse = vi.fn()
    renderSidebar({ collapsed: false, onCollapse })
    const toggle = screen.getByLabelText(/toggle sidebar/i)
    await userEvent.click(toggle)
    expect(onCollapse).toHaveBeenCalledOnce()
  })
})

