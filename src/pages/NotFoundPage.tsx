import { Box, Typography, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        gap: 2,
      }}
    >
      <Typography variant="h1" fontWeight={700} color="primary">
        404
      </Typography>
      <Typography variant="h5">Página no encontrada</Typography>
      <Typography color="text.secondary">
        La página que buscas no existe o fue movida.
      </Typography>
      <Button variant="contained" onClick={() => navigate('/dashboard')}>
        Volver al Dashboard
      </Button>
    </Box>
  )
}
