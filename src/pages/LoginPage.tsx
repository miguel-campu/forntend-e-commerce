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
  Chip,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import StorefrontIcon from '@mui/icons-material/Storefront'
import { useState, type ReactElement } from 'react'
import { useLogin } from '@/hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { APP_ROUTES } from '@/types/routes'
import type { LoginCredentials } from '@/types/auth'
import { GoogleLogin } from '@react-oauth/google'

const PRIMARY_GREEN = '#00AB55'

const loginSchema = z.object({
  email: z.string().email('Email inválido').min(1, 'El email es requerido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

const BAR_HEIGHTS: readonly number[] = [28, 46, 36, 66, 50, 78, 58, 72, 54, 88]

interface DemoCredential {
  readonly email: string
  readonly role: string
  readonly pass: string
}

const DEMO_CREDENTIALS: readonly DemoCredential[] = [
  { email: 'admin@tiendita.com', role: 'Admin', pass: 'admin123' },
  { email: 'user@tiendita.com',  role: 'User',  pass: 'user123'  },
]

export function LoginPage(): ReactElement {
  const { t } = useTranslation()
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const login = useLogin()
  const navigate = useNavigate()

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = (data: LoginCredentials): void => {
    login.mutate(data)
  }

  const togglePassword = (): void => {
    setShowPassword((prev) => !prev)
  }

  const FEATURES: readonly string[] = [
    t('Experiencia de compra Next-Gen 2026'),
    t('Pagos ultra seguros con tecnología Bio-Crypt'),
    t('Gestión inteligente de inventario IA'),
  ]

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* ── Left Panel ─────────────────── */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '55%',
          bgcolor: '#0B1118',
          flexDirection: 'column',
          justifyContent: 'center',
          p: 8,
          position: 'relative',
          overflow: 'hidden',
          color: '#fff',
        }}
      >
        <Box sx={{ position: 'absolute', top: 48, left: 64, display: 'flex', alignItems: 'center', gap: 2, zIndex: 1 }}>
          <Box sx={{ width: 52, height: 52, borderRadius: 2.5, bgcolor: PRIMARY_GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <StorefrontIcon sx={{ color: '#fff', fontSize: '1.8rem' }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -1 }}>
            TIENDITA PRO <Box component="span" sx={{ color: PRIMARY_GREEN }}>2026</Box>
          </Typography>
        </Box>

        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 520 }}>
          <Chip
            icon={<RocketLaunchIcon sx={{ color: `${PRIMARY_GREEN} !important`, fontSize: '0.9rem' }} />}
            label="Version 4.0"
            size="small"
            sx={{ mb: 4, bgcolor: alpha(PRIMARY_GREEN, 0.1), color: PRIMARY_GREEN, fontWeight: 700 }}
          />
          <Typography variant="h2" sx={{ fontWeight: 900, lineHeight: 1.1, mb: 3 }}>
            {t('welcome')} <br />
            <Box component="span" sx={{ background: `linear-gradient(45deg, ${PRIMARY_GREEN} 30%, #47FFB2 90%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              E-Commerce 2026
            </Box>
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.6)', mb: 5, fontWeight: 400 }}>
            {t('enter_credentials')}
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ position: 'absolute', bottom: 48, left: 64, color: 'rgba(255,255,255,0.3)' }}>
          © 2026 TIENDITA PRO · FUTURE READY OS
        </Typography>
      </Box>

      {/* ── Right Panel ─────────────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: { xs: 3, sm: 8 } }}>
        <Box sx={{ width: '100%', maxWidth: 440 }}>
          <Typography variant="h3" fontWeight={900} gutterBottom>{t('login')}</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 5 }}>
            {t('new_user')} {' '}
            <Typography component="span" variant="body1" onClick={() => navigate(APP_ROUTES.REGISTER)} sx={{ color: PRIMARY_GREEN, fontWeight: 700, cursor: 'pointer' }}>
              {t('start_today')}
            </Typography>
          </Typography>

          {login.isError && (
            <Alert severity="error" variant="filled" sx={{ mb: 4, borderRadius: 2 }}>{t('invalid_credentials')}</Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={3}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label={t('email')} fullWidth error={!!errors.email} helperText={errors.email?.message} />
                )}
              />
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label={t('password')} type={showPassword ? 'text' : 'password'} fullWidth error={!!errors.password} helperText={errors.password?.message}
                    InputProps={{ endAdornment: (
                      <InputAdornment position="end">
                        <IconButton 
                          onClick={togglePassword} 
                          edge="end"
                          aria-label="toggle password visibility"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    )}}
                  />
                )}
              />
              <Button type="submit" fullWidth variant="contained" size="large" loading={login.isPending} sx={{ py: 2, fontWeight: 800, bgcolor: PRIMARY_GREEN }}>
                {t('acceder')}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 4 }}><Typography variant="caption" color="text.disabled">DEMO</Typography></Divider>
          <Stack spacing={1.5}>
            {DEMO_CREDENTIALS.map(({ email, role, pass }) => (
              <Box key={email} sx={{ display: 'flex', justifyContent: 'space-between', p: 2, borderRadius: 2, bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                <Box>
                  <Typography variant="caption" fontWeight={800} display="block">{email}</Typography>
                  <Typography variant="caption" color="text.secondary">Pass: {pass}</Typography>
                </Box>
                <Chip label={role} size="small" />
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </Box>
  )
}
