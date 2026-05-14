import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Stack,
  alpha,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useState, type ReactElement } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRegister } from '@/hooks/useAuth'
import type { RegisterCredentials } from '@/types/auth'
import { APP_ROUTES } from '@/types/routes'

const PRIMARY_GREEN = '#00AB55'

const registerSchema: z.ZodType<RegisterCredentials> = z.object({
  full_name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Email inválido').min(1, 'El email es requerido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

const FEATURES: readonly string[] = [
  'Gestión de inventario en tiempo real',
  'Analítica avanzada de ventas y clientes',
  'Control total de órdenes y facturación',
]

export function RegisterPage(): ReactElement {
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const register = useRegister()
  const navigate = useNavigate()

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterCredentials>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: '', email: '', password: '' },
  })

  const onSubmit = (data: RegisterCredentials): void => {
    register.mutate(data)
  }

  const togglePassword = (): void => {
    setShowPassword((prev) => !prev)
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* ── Left Panel — branding ──────────────────────────────── */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '58%',
          bgcolor: '#161C24',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 420,
            height: 420,
            borderRadius: '50%',
            bgcolor: alpha(PRIMARY_GREEN, 0.11),
            filter: 'blur(90px)',
            top: -140,
            right: -100,
            pointerEvents: 'none',
          }}
        />

        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              bgcolor: PRIMARY_GREEN,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>
              N.
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>
            E-Commerce Pro
          </Typography>
        </Box>

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="h3" sx={{ color: '#fff', fontWeight: 800, lineHeight: 1.18, mb: 2 }}>
            Comienza tu viaje con nosotros
          </Typography>
          <Stack spacing={1.75}>
            {FEATURES.map((feat) => (
              <Box key={feat} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircleIcon sx={{ color: PRIMARY_GREEN, fontSize: '1.1rem', flexShrink: 0 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  {feat}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', position: 'relative', zIndex: 1 }}>
          © 2025 E-Commerce Pro · Panel de administración
        </Typography>
      </Box>

      {/* ── Right Panel — formulario ──────────────────────────── */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, sm: 6 },
          bgcolor: 'background.default',
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Crear cuenta
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            ¿Ya tienes cuenta?{' '}
            <Typography
              component="span"
              variant="body2"
              onClick={() => navigate(APP_ROUTES.LOGIN)}
              sx={{ color: 'primary.main', fontWeight: 600, cursor: 'pointer' }}
            >
              Iniciar sesión
            </Typography>
          </Typography>

          {register.isError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {register.error instanceof Error ? register.error.message : 'Error al registrar usuario'}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Controller
              name="full_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Nombre completo"
                  fullWidth
                  margin="normal"
                  error={!!errors.full_name}
                  helperText={errors.full_name?.message}
                />
              )}
            />

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  fullWidth
                  margin="normal"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  margin="normal"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton 
                          onClick={togglePassword} 
                          edge="end"
                          aria-label="toggle password visibility"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              loading={register.isPending}
              sx={{ mt: 3, mb: 2, py: 1.5, fontSize: '1rem', borderRadius: 2 }}
            >
              Registrarse
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
