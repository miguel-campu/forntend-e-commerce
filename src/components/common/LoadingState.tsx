import { Box, CircularProgress, Typography } from '@mui/material'

interface Props {
  message?: string
}

export function LoadingState({ message = 'Cargando...' }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
      <CircularProgress />
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  )
}
