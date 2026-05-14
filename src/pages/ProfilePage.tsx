import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  Divider,
  InputAdornment,
  IconButton,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import SecurityIcon from '@mui/icons-material/Security'
import PersonIcon from '@mui/icons-material/Person'
import { useState, type ReactElement } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { useAuthStore } from '@/store/authStore'
import { authService } from '@/services/authService'
import { useMutation } from '@tanstack/react-query'

export function ProfilePage(): ReactElement {
  const { user } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [success, setSuccess] = useState(false)

  const updatePasswordMutation = useMutation({
    mutationFn: (newPassword: string) => 
      authService.changePassword(user?.id || '', newPassword),
    onSuccess: () => {
      setSuccess(true)
      setPassword('')
      setConfirmPassword('')
      setTimeout(() => setSuccess(false), 5000)
    },
    onError: (error: any) => {
      alert(`Error: ${error.response?.data?.error || 'No se pudo actualizar la contraseña'}`)
    }
  })

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres')
      return
    }
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden')
      return
    }
    updatePasswordMutation.mutate(password)
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <PageHeader
        title="Mi Cuenta"
        subtitle="Gestiona tu información personal y seguridad"
      />

      <Stack spacing={4} sx={{ mt: 3 }}>
        {/* Basic Info (Read Only Email) */}
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <PersonIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>Información Personal</Typography>
            </Box>
            
            <Stack spacing={3}>
              <TextField
                label="Nombre Completo"
                fullWidth
                value={user?.name || ''}
                InputProps={{ readOnly: true }}
                helperText="El nombre es gestionado por el administrador"
              />
              <TextField
                label="Correo Electrónico"
                fullWidth
                value={user?.email || ''}
                InputProps={{ readOnly: true }}
                helperText="El correo electrónico no puede ser modificado por seguridad"
              />
            </Stack>
          </CardContent>
        </Card>

        {/* Security Section */}
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <SecurityIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>Seguridad</Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Cambia tu contraseña para mantener tu cuenta segura. Se recomienda una mezcla de letras, números y símbolos.
            </Typography>

            {success && (
              <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                ¡Contraseña actualizada con éxito!
              </Alert>
            )}

            <Box component="form" onSubmit={handlePasswordSubmit}>
              <Stack spacing={3}>
                <TextField
                  label="Nueva Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton 
                          onClick={() => setShowPassword(!showPassword)} 
                          edge="end"
                          aria-label="toggle password visibility"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Confirmar Nueva Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  sx={{ py: 1.5, borderRadius: 2, width: 'fit-content' }}
                  loading={updatePasswordMutation.isPending}
                >
                  Actualizar Contraseña
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  )
}
