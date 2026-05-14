import type { PaletteMode, ThemeOptions } from '@mui/material'

export function getDesignTokens(mode: PaletteMode): ThemeOptions {
  return {
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            primary: { main: '#00AB55', light: '#5BE584', dark: '#007B55', contrastText: '#fff' },
            secondary: { main: '#3366FF' },
            background: {
              default: '#F4F6F8',
              paper: '#FFFFFF',
            },
            text: {
              primary: '#212B36',
              secondary: '#637381',
            },
          }
        : {
            primary: { main: '#00AB55', light: '#5BE584', dark: '#007B55', contrastText: '#fff' },
            secondary: { main: '#3366FF' },
            background: {
              default: '#161C24',
              paper: '#212B36',
            },
            text: {
              primary: '#FFFFFF',
              secondary: '#919EAB',
            },
          }),
    },
    typography: {
      fontFamily: '"Public Sans", "Inter", "Roboto", sans-serif',
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { backgroundImage: 'none' },
        },
      },
    },
  }
}
