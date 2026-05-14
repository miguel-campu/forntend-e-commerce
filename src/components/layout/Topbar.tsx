import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Avatar as MuiAvatar,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
  Typography,
  Badge,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Stack,
  Chip,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import MenuIcon from '@mui/icons-material/Menu'
import NotificationsIcon from '@mui/icons-material/Notifications'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import LogoutIcon from '@mui/icons-material/Logout'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import SecurityIcon from '@mui/icons-material/Security'
import LanguageIcon from '@mui/icons-material/Language'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import WarningIcon from '@mui/icons-material/Warning'
import DarkModeIcon from '@mui/icons-material/Brightness4'
import LightModeIcon from '@mui/icons-material/Brightness7'
import { useState, useRef, type ReactElement, type ChangeEvent, useMemo } from 'react'
import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { useThemeStore } from '@/store/themeStore'
import { useCartStore } from '@/store/cartStore'
import { useLogout } from '@/hooks/useAuth'
import { useOrders } from '@/hooks/useOrders'
import { formatDateTime } from '@/utils/format'
import { CartDrawer } from '../common/CartDrawer'

interface Props {
  drawerWidth: number
  onMenuClick: () => void
}

const LANGUAGES = [
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
]

export function Topbar({ drawerWidth, onMenuClick }: Props) {
  const { t, i18n } = useTranslation()
  const { user, setAvatarUrl } = useAuthStore()
  const { mode, toggleMode } = useThemeStore()
  const navigate = useNavigate()
  const cartItems = useCartStore((state) => state.items)
  const cartTotal = cartItems.reduce((acc, item) => acc + item.quantity, 0)
  const logout = useLogout()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [langAnchorEl, setLangAnchorEl] = useState<null | HTMLElement>(null)
  const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch orders for real notifications
  const { data: ordersData } = useOrders({ limit: 10, customerId: user?.role === 'admin' ? undefined : user?.id, role: user?.role })
  const orders = ordersData?.data ?? []

  const notifications = useMemo(() => {
    return orders.map(order => {
      const isPaid = order.status === 'paid'
      const isAdmin = user?.role === 'admin'
      
      let message = ''
      if (isAdmin) {
        message = isPaid 
          ? t('notifications_admin_paid', { user: order.customerName, number: order.orderNumber })
          : t('notifications_admin_pending', { user: order.customerName, number: order.orderNumber })
      } else {
        message = isPaid
          ? t('notifications_user_paid', { number: order.orderNumber })
          : t('notifications_user_pending', { number: order.orderNumber })
      }

      return {
        id: order.id,
        message,
        type: isPaid ? 'success' : 'warning',
        time: order.createdAt
      }
    })
  }, [orders, t, user?.role])

  const handleAvatarClick = (e: MouseEvent<HTMLButtonElement>): void => setAnchorEl(e.currentTarget)
  const handleLangClick = (e: MouseEvent<HTMLButtonElement>): void => setLangAnchorEl(e.currentTarget)
  const handleNotifClick = (e: MouseEvent<HTMLButtonElement>): void => setNotifAnchorEl(e.currentTarget)

  const handleClose = (): void => {
    setAnchorEl(null)
    setLangAnchorEl(null)
    setNotifAnchorEl(null)
  }

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code)
    handleClose()
  }

  const handleProfileClick = (): void => {
    handleClose()
    navigate('/profile')
  }

  const handleChangePicture = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const url = event.target?.result as string
        setAvatarUrl(url)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { lg: `calc(100% - ${drawerWidth}px)` },
        ml: { lg: `${drawerWidth}px` },
        bgcolor: 'background.default',
        color: 'text.primary',
        borderBottom: '1px dashed',
        borderColor: 'divider',
        backdropFilter: 'blur(6px)',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
        <IconButton
          color="inherit"
          onClick={onMenuClick}
          sx={{ mr: 2, display: { lg: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" spacing={1.5} alignItems="center">
          {/* Theme Toggle */}
          <IconButton onClick={toggleMode} size="small" sx={{ width: 40, height: 40 }} aria-label="cambiar tema">
            {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>

          {/* Language Selector */}
          <IconButton onClick={handleLangClick} size="small" sx={{ width: 40, height: 40 }} aria-label="idioma">
            <LanguageIcon fontSize="small" />
          </IconButton>

          {/* Notifications */}
          <IconButton onClick={handleNotifClick} size="small" sx={{ width: 40, height: 40 }} aria-label="notificaciones">
            <Badge badgeContent={notifications.length} color="error">
              <NotificationsIcon fontSize="small" />
            </Badge>
          </IconButton>

          {/* Cart */}
          <IconButton onClick={() => setCartOpen(true)} size="small" sx={{ width: 40, height: 40 }} aria-label="carrito">
            <Badge badgeContent={cartTotal} color="primary">
              <ShoppingCartIcon fontSize="small" />
            </Badge>
          </IconButton>

          {/* User Profile */}
          <IconButton
            onClick={handleAvatarClick}
            aria-label="cuenta de usuario"
            sx={{
              p: 0,
              border: (theme) => `2px solid ${alpha(theme.palette.primary.main, 0.24)}`,
            }}
          >
            <MuiAvatar
              src={user?.avatarUrl}
              alt={user?.name || 'User'}
              sx={{ width: 36, height: 36, fontWeight: 700, fontSize: '0.875rem' }}
            >
              {user?.name ? user.name.charAt(0) : 'U'}
            </MuiAvatar>
          </IconButton>
        </Stack>

        {/* Language Menu */}
        <Menu
          anchorEl={langAnchorEl}
          open={Boolean(langAnchorEl)}
          onClose={handleClose}
          PaperProps={{ sx: { width: 160, mt: 1.5, borderRadius: 2 } }}
        >
          {LANGUAGES.map((lang) => (
            <MenuItem 
              key={lang.code} 
              onClick={() => changeLanguage(lang.code)}
              selected={i18n.language.startsWith(lang.code)}
            >
              <Typography variant="body2" sx={{ mr: 2 }}>{lang.flag}</Typography>
              <Typography variant="body2" fontWeight={600}>{lang.label}</Typography>
            </MenuItem>
          ))}
        </Menu>

        {/* Notifications Menu */}
        <Menu
          anchorEl={notifAnchorEl}
          open={Boolean(notifAnchorEl)}
          onClose={handleClose}
          PaperProps={{ sx: { width: 320, mt: 1.5, borderRadius: 2, maxHeight: 400 } }}
        >
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle1" fontWeight={700}>{t('notifications')}</Typography>
            <Chip label={notifications.length} size="small" color="primary" />
          </Box>
          <Divider />
          <List sx={{ p: 0 }}>
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <ListItem key={n.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <ListItemAvatar>
                    <MuiAvatar sx={{ bgcolor: n.type === 'success' ? alpha('#00AB55', 0.1) : alpha('#FFAB00', 0.1), color: n.type === 'success' ? '#00AB55' : '#FFAB00' }}>
                      {n.type === 'success' ? <CheckCircleIcon fontSize="small" /> : <WarningIcon fontSize="small" />}
                    </MuiAvatar>
                  </ListItemAvatar>
                  <ListItemText 
                    primary={<Typography variant="body2" fontWeight={600}>{n.message}</Typography>}
                    secondary={<Typography variant="caption" color="text.disabled">{formatDateTime(n.time)}</Typography>}
                  />
                </ListItem>
              ))
            ) : (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">{t('no_notifications')}</Typography>
              </Box>
            )}
          </List>
        </Menu>

        {/* Profile Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          PaperProps={{ sx: { width: 220, mt: 1.5, borderRadius: 2 } }}
        >
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" noWrap fontWeight={700}>{user?.name}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>{user?.email}</Typography>
          </Box>
          
          <Divider />

          <MenuItem onClick={handleProfileClick}>
            <SecurityIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
            {t('security_profile')}
          </MenuItem>

          <MenuItem onClick={() => {
            fileInputRef.current?.click()
            handleClose()
          }}>
            <PhotoCameraIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
            {t('change_avatar')}
          </MenuItem>
          <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleChangePicture} />

          <Divider />

          <MenuItem 
            onClick={() => {
              logout.mutate()
              handleClose()
            }} 
            sx={{ color: 'error.main' }}
          >
            <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
            {t('logout')}
          </MenuItem>
        </Menu>
      </Toolbar>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </AppBar>
  )
}
