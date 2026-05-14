import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthLayout } from '@/components/layout/AuthLayout'

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

import { useAuthStore } from '@/store/authStore'

const theme = createTheme()

function renderInRouter(isAuthenticated: boolean, initialPath = '/login') {
  vi.mocked(useAuthStore).mockReturnValue({ isAuthenticated } as never)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<div>Login page</div>} />
            </Route>
            <Route path="/dashboard" element={<div>Dashboard page</div>} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

// ─── unauthenticated ─────────────────────────────────────────────────────────

describe('AuthLayout — unauthenticated', () => {
  it('renders child route when not authenticated', () => {
    renderInRouter(false)
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('does not redirect to dashboard', () => {
    renderInRouter(false)
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument()
  })
})

// ─── authenticated ────────────────────────────────────────────────────────────

describe('AuthLayout — authenticated', () => {
  it('redirects to /dashboard when already logged in', () => {
    renderInRouter(true)
    expect(screen.getByText('Dashboard page')).toBeInTheDocument()
  })

  it('does not render login page when authenticated', () => {
    renderInRouter(true)
    expect(screen.queryByText('Login page')).not.toBeInTheDocument()
  })
})
