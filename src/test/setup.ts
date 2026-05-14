import '@testing-library/jest-dom'
import { beforeEach, vi } from 'vitest'

// ── i18next mock ─────────────────────────────────────────────────────────────
const esTranslations = {
  'overview': 'PANORAMA',
  'management': 'GESTIÓN',
  'dashboard': 'Dashboard',
  'analytics': 'Analíticas',
  'users': 'Usuarios',
  'products': 'Productos',
  'orders': 'Órdenes',
  'profile': 'Perfil',
  'checkout': 'Pago',
  'logout': 'Cerrar sesión',
  'notifications': 'Notificaciones',
  'welcome_back': 'Bienvenido de nuevo',
  'search': 'Buscar...',
  'language': 'Idioma',
  'paid': 'PAGADO',
  'pending': 'PENDIENTE',
  'total_revenue': 'Ingresos Totales',
  'active_orders': 'Pedidos Activos',
  'customers': 'Clientes',
  'avg_ticket': 'Ticket Promedio',
  'recent_activity': 'Actividad Reciente de Ventas',
  'top_products': 'Top Productos Real',
  'pay_now': 'Pagar Ahora',
  'no_notifications': 'No hay notificaciones nuevas',
  'view_all': 'Ver todas',
  'settings': 'Ajustes',
  'security_profile': 'Seguridad y Perfil',
  'change_avatar': 'Cambiar foto de perfil',
  'login': 'Iniciar sesión',
  'register': 'Registrarse',
  'welcome': 'Bienvenido',
  'enter_credentials': 'Ingresa tus credenciales para acceder al futuro del comercio',
  'new_user': '¿Nuevo usuario?',
  'start_today': 'Comienza hoy',
  'acceder': 'ACCEDER',
  'create_account': 'Crear cuenta',
  'already_have_account': '¿Ya tienes cuenta?',
  'full_name': 'Nombre Completo',
  'email': 'Correo Electrónico',
  'password': 'Contraseña',
  'confirm_password': 'Confirmar Contraseña',
  'invalid_credentials': 'correo o contraseña inválidos',
  'la semana pasada': 'la semana pasada'
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => (esTranslations as any)[key] || key,
    i18n: {
      changeLanguage: () => Promise.resolve(),
      language: 'es',
    },
  }),
  initReactI18next: {
    type: '3rdParty',
    init: () => {},
  },
}))

// ── localStorage mock (jsdom 29 + Vitest 4 may expose a broken localStorage) ──
const _store = new Map<string, string>()

const localStorageMock: Storage = {
  getItem: (key: string): string | null => _store.get(key) ?? null,
  setItem: (key: string, value: string): void => { _store.set(key, String(value)) },
  removeItem: (key: string): void => { _store.delete(key) },
  clear: (): void => { _store.clear() },
  get length(): number { return _store.size },
  key: (index: number): string | null => [..._store.keys()][index] ?? null,
}

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
})

// Clear storage between every test so Zustand persist doesn't leak state
beforeEach(() => { _store.clear() })

// ── ResizeObserver mock (required by Recharts ResponsiveContainer) ────────────
class ResizeObserverMock implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

globalThis.ResizeObserver = ResizeObserverMock
