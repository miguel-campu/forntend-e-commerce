export const APP_ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PRODUCTS: '/products',
  ORDERS: '/orders',
  USERS: '/users',
  CUSTOMERS: '/users',
  PROFILE: '/profile',
  CHECKOUT: '/checkout',
  ANALYTICS: '/analytics',
} as const

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES]
