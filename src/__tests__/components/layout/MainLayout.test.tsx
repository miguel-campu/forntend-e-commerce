import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MainLayout } from '@/components/layout/MainLayout'

vi.mock('@/components/layout/Sidebar', () => ({
  Sidebar: ({ collapsed, onCollapse }: { collapsed: boolean; onCollapse: () => void }) => (
    <nav data-testid="sidebar" data-collapsed={String(collapsed)}>
      <button onClick={onCollapse}>toggle</button>
    </nav>
  ),
}))

vi.mock('@/components/layout/Topbar', () => ({
  Topbar: ({ drawerWidth }: { drawerWidth: number }) => (
    <header data-testid="topbar" data-width={drawerWidth} />
  ),
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn().mockReturnValue({
    user: { name: 'Test', email: 'test@test.com', id: 'u-1', role: 'admin' },
    isAuthenticated: true,
    clearAuth: vi.fn(),
  }),
}))

const theme = createTheme()

function renderLayout() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<div data-testid="outlet-content">Dashboard</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

// ─── structure ────────────────────────────────────────────────────────────────

describe('MainLayout — structure', () => {
  it('renders Topbar', () => {
    renderLayout()
    expect(screen.getByTestId('topbar')).toBeInTheDocument()
  })

  it('renders Sidebar', () => {
    renderLayout()
    expect(screen.getByTestId('sidebar')).toBeInTheDocument()
  })

  it('renders outlet content', () => {
    renderLayout()
    expect(screen.getByTestId('outlet-content')).toBeInTheDocument()
  })
})

// ─── collapse toggle ──────────────────────────────────────────────────────────

describe('MainLayout — sidebar collapse', () => {
  it('starts expanded (collapsed=false)', () => {
    renderLayout()
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-collapsed', 'false')
  })

  it('toggles collapsed state on button click', async () => {
    renderLayout()
    await userEvent.click(screen.getByRole('button', { name: 'toggle' }))
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-collapsed', 'true')
  })

  it('passes reduced drawer width to Topbar when collapsed', async () => {
    renderLayout()
    await userEvent.click(screen.getByRole('button', { name: 'toggle' }))
    expect(screen.getByTestId('topbar')).toHaveAttribute('data-width', '72')
  })
})
