/**
 * Sidebar Component for Tiendita 2026
 */
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Tooltip,
  Avatar as MuiAvatar,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import PeopleIcon from '@mui/icons-material/People'
import InventoryIcon from '@mui/icons-material/Inventory'
import BarChartIcon from '@mui/icons-material/BarChart'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import StorefrontIcon from '@mui/icons-material/Storefront'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { APP_ROUTES, type AppRoute } from '@/types/routes'
import { useAuthStore } from '@/store/authStore'

interface NavItem {
  readonly label: string
  readonly path?: AppRoute
  readonly icon: React.ReactElement
  readonly isAdminOnly?: boolean
}

interface NavSection {
  readonly title: string
  readonly items: readonly NavItem[]
}

const PRIMARY_GREEN = '#00AB55'

interface SidebarProps {
  drawerWidth: number
  collapsed: boolean
  onCollapse: () => void
}

export function Sidebar({ drawerWidth, collapsed, onCollapse }: SidebarProps) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const isAdmin = user?.role === 'admin'

  const NAV_SECTIONS: readonly NavSection[] = [
    {
      title: t('overview'),
      items: [
        { label: t('dashboard'), icon: <DashboardIcon />, path: APP_ROUTES.DASHBOARD, isAdminOnly: true },
        { label: t('analytics'), icon: <BarChartIcon />, path: APP_ROUTES.ANALYTICS, isAdminOnly: true },
      ],
    },
    {
      title: t('management'),
      items: [
        { label: t('users'),    icon: <PeopleIcon />,       path: APP_ROUTES.USERS, isAdminOnly: true },
        { label: t('products'), icon: <InventoryIcon />,    path: APP_ROUTES.PRODUCTS  },
        { label: t('orders'),   icon: <ShoppingCartIcon />, path: APP_ROUTES.ORDERS    },
      ],
    },
  ]

  return (
    <Box component="nav" sx={{ width: { lg: collapsed ? 88 : drawerWidth }, flexShrink: { lg: 0 } }}>
      <Drawer
        variant="permanent"
        sx={{
          '& .MuiDrawer-paper': {
            width: collapsed ? 88 : drawerWidth,
            boxSizing: 'border-box',
            bgcolor: '#161C24',
            color: '#fff',
            borderRight: '1px dashed rgba(145, 158, 171, 0.24)',
            transition: 'width 0.22s ease',
            overflowX: 'hidden',
          },
        }}
        open
      >
        <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between' }}>
          {!collapsed && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ width: 32, height: 32, bgcolor: PRIMARY_GREEN, borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <StorefrontIcon sx={{ fontSize: '1.2rem' }} />
              </Box>
              <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: -0.5 }}>
                TIENDITA 2026
              </Typography>
            </Box>
          )}
          <IconButton 
            onClick={onCollapse} 
            sx={{ color: 'rgba(255,255,255,0.5)' }}
            aria-label="toggle sidebar"
          >
            <ChevronLeftIcon sx={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
          </IconButton>
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2 }}>
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter(item => !item.isAdminOnly || isAdmin)
            if (visibleItems.length === 0) return null

            return (
              <Box key={section.title} sx={{ mb: 3 }}>
                {!collapsed && (
                  <Typography variant="overline" sx={{ px: 2, color: 'rgba(255,255,255,0.3)', fontWeight: 700, fontSize: '0.65rem' }}>
                    {section.title}
                  </Typography>
                )}
                <List sx={{ mt: 1 }}>
                  {visibleItems.map((item) => (
                    <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
                      <Tooltip title={collapsed ? item.label : ''} placement="right">
                        <ListItemButton
                          component={NavLink}
                          to={item.path || '#'}
                          sx={{
                            borderRadius: 1.5,
                            px: 2,
                            py: 1.25,
                            color: 'rgba(255,255,255,0.5)',
                            '&.active': {
                              color: PRIMARY_GREEN,
                              bgcolor: alpha(PRIMARY_GREEN, 0.08),
                              '& .MuiListItemIcon-root': { color: PRIMARY_GREEN },
                            },
                            '&:hover': {
                              bgcolor: 'rgba(255,255,255,0.04)',
                            },
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                            {item.icon}
                          </ListItemIcon>
                          {!collapsed && (
                            <ListItemText 
                              primary={item.label} 
                              primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }} 
                            />
                          )}
                        </ListItemButton>
                      </Tooltip>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )
          })}
        </Box>

        {!collapsed && (
          <Box sx={{ p: 2, m: 2, bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <MuiAvatar src={user?.avatarUrl} sx={{ width: 40, height: 40 }}>
              {user?.name ? user.name.charAt(0) : 'U'}
            </MuiAvatar>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap fontWeight={700}>
                {user?.name || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>
                {isAdmin ? 'Admin' : 'User'}
              </Typography>
            </Box>
          </Box>
        )}
      </Drawer>
    </Box>
  )
}
