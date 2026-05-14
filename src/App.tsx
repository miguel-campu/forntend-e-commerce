import { RouterProvider } from 'react-router-dom'
import { CssBaseline } from '@mui/material'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { router } from '@/router'

export default function App() {
  return (
    <ThemeProvider>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  )
}
