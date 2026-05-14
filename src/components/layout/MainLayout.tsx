import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Box, Toolbar } from '@mui/material'
import type { ReactElement } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useIdleTimeout } from '@/hooks/useIdleTimeout'

const DRAWER_WIDTH = 260
const DRAWER_WIDTH_COLLAPSED = 72

export function MainLayout(): ReactElement {
  useIdleTimeout()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const drawerWidth = collapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH

  const handleDrawerToggle = (): void => {
    setMobileOpen((prev) => !prev)
  }

  const handleCollapse = (): void => {
    setCollapsed((prev) => !prev)
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Topbar drawerWidth={drawerWidth} onMenuClick={handleDrawerToggle} />
      <Sidebar
        drawerWidth={drawerWidth}
        mobileOpen={mobileOpen}
        onClose={handleDrawerToggle}
        collapsed={collapsed}
        onCollapse={handleCollapse}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          bgcolor: 'background.default',
          minHeight: '100vh',
          transition: 'width 0.22s ease',
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}
