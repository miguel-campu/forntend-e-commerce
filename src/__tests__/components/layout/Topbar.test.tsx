import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Topbar } from '@/components/layout/Topbar'

vi.mock('@/store/themeStore', () => ({
  useThemeStore: vi.fn(),
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('@/hooks/useAuth', () => ({
  useLogout: vi.fn(),
}))

import { useThemeStore } from '@/store/themeStore'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'

const toggleMode = vi.fn()
const setAvatarUrl = vi.fn()
const logoutMutate = vi.fn()

function setupMocks(overrides: { mode?: 'light' | 'dark'; avatarUrl?: string; name?: string } = {}) {
  const { mode = 'light', avatarUrl, name = 'Nate S.' } = overrides
  vi.mocked(useThemeStore).mockReturnValue({ mode, toggleMode } as never)
  vi.mocked(useAuthStore).mockReturnValue({
    user: { id: 'u-1', name, email: 'nates@mock.com', role: 'admin', avatarUrl },
    setAvatarUrl,
  } as never)
  vi.mocked(useLogout).mockReturnValue({ mutate: logoutMutate } as never)
}

const theme = createTheme()

function renderTopbar(onMenuClick = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <Topbar drawerWidth={260} onMenuClick={onMenuClick} />
        </MemoryRouter>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  setupMocks()
})

// ─── render ───────────────────────────────────────────────────────────────────

describe('Topbar — render', () => {
  it('renders theme toggle button', () => {
    renderTopbar()
    expect(screen.getByRole('button', { name: /cambiar tema/i })).toBeInTheDocument()
  })
})

// ─── theme toggle ────────────────────────────────────────────────────────────

describe('Topbar — theme toggle', () => {
  it('calls toggleMode when theme button is clicked in light mode', async () => {
    setupMocks({ mode: 'light' })
    renderTopbar()
    await userEvent.click(screen.getByRole('button', { name: /cambiar tema/i }))
    expect(toggleMode).toHaveBeenCalledOnce()
  })

  it('calls toggleMode when theme button is clicked in dark mode', async () => {
    setupMocks({ mode: 'dark' })
    renderTopbar()
    await userEvent.click(screen.getByRole('button', { name: /cambiar tema/i }))
    expect(toggleMode).toHaveBeenCalledOnce()
  })
})

// ─── avatar ───────────────────────────────────────────────────────────────────

describe('Topbar — avatar', () => {
  it('shows user initial when no avatarUrl', () => {
    setupMocks({ name: 'Nate S.', avatarUrl: undefined })
    renderTopbar()
    expect(screen.getByText('N')).toBeInTheDocument()
  })

  it('opens menu on avatar click', async () => {
    renderTopbar()
    const avatarBtn = screen.getByRole('button', { name: /cuenta de usuario/i })
    await userEvent.click(avatarBtn)
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('shows user name and email in opened menu', async () => {
    renderTopbar()
    await userEvent.click(screen.getByRole('button', { name: /cuenta de usuario/i }))
    expect(screen.getByText('Nate S.')).toBeInTheDocument()
    expect(screen.getByText('nates@mock.com')).toBeInTheDocument()
  })
})

// ─── change picture ───────────────────────────────────────────────────────────

describe('Topbar — change picture', () => {
  it('shows "Cambiar foto de perfil" menu item', async () => {
    renderTopbar()
    await userEvent.click(screen.getByRole('button', { name: /cuenta de usuario/i }))
    expect(screen.getByRole('menuitem', { name: /cambiar foto/i })).toBeInTheDocument()
  })

  it('clicking "Cambiar foto de perfil" closes menu', async () => {
    renderTopbar()
    await userEvent.click(screen.getByRole('button', { name: /cuenta de usuario/i }))
    await userEvent.click(screen.getByRole('menuitem', { name: /cambiar foto/i }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

// ─── logout ───────────────────────────────────────────────────────────────────

describe('Topbar — logout', () => {
  it('calls logout.mutate when "Cerrar sesión" is clicked', async () => {
    renderTopbar()
    await userEvent.click(screen.getByRole('button', { name: /cuenta de usuario/i }))
    await userEvent.click(screen.getByRole('menuitem', { name: /cerrar sesión/i }))
    expect(logoutMutate).toHaveBeenCalledOnce()
  })
})
