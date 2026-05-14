import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles'
import { useThemeStore } from '@/store/themeStore'
import { getDesignTokens } from './tokens'

interface ThemeContextValue {
  toggleColorMode: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  toggleColorMode: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { mode, toggleMode } = useThemeStore()

  const theme = useMemo(
    () => createTheme(getDesignTokens(mode)),
    [mode],
  )

  return (
    <ThemeContext.Provider value={{ toggleColorMode: toggleMode }}>
      <MuiThemeProvider theme={theme}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  )
}

export const useThemeContext = () => useContext(ThemeContext)
