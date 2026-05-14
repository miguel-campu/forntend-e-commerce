import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'

const IDLE_TIMEOUT = 5 * 60 * 1000 // 5 minutes

export const useIdleTimeout = () => {
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const resetTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      if (isAuthenticated) {
        clearAuth()
        window.location.href = '/login'
      }
    }, IDLE_TIMEOUT)
  }

  useEffect(() => {
    if (!isAuthenticated) return

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']
    
    const handleEvent = () => {
      resetTimeout()
    }

    events.forEach((event) => {
      window.addEventListener(event, handleEvent)
    })

    resetTimeout()

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      events.forEach((event) => {
        window.removeEventListener(event, handleEvent)
      })
    }
  }, [isAuthenticated, clearAuth])
}
