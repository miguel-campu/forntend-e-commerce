import type { ReactElement, ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { APP_ROUTES } from '@/types/routes'

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps): ReactElement {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate to={APP_ROUTES.LOGIN} state={{ from: location }} replace />
    )
  }

  // Role-based redirection: standard users shouldn't access dashboard/analytics
  if (user?.role !== 'admin' && (location.pathname === APP_ROUTES.DASHBOARD || location.pathname === APP_ROUTES.ANALYTICS)) {
    return <Navigate to={APP_ROUTES.PRODUCTS} replace />
  }

  return <>{children}</>
}
