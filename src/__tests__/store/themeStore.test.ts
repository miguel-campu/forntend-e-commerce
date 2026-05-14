import { describe, it, expect, beforeEach } from 'vitest'
import { useThemeStore } from '@/store/themeStore'

const resetStore = (): void => {
  useThemeStore.setState({ mode: 'light' })
}

describe('themeStore', () => {
  beforeEach(resetStore)

  it('initial mode is light', () => {
    expect(useThemeStore.getState().mode).toBe('light')
  })

  it('toggleMode switches from light to dark', () => {
    useThemeStore.getState().toggleMode()
    expect(useThemeStore.getState().mode).toBe('dark')
  })

  it('toggleMode switches from dark back to light', () => {
    useThemeStore.setState({ mode: 'dark' })
    useThemeStore.getState().toggleMode()
    expect(useThemeStore.getState().mode).toBe('light')
  })

  it('two consecutive toggles return to original mode', () => {
    const initial = useThemeStore.getState().mode
    useThemeStore.getState().toggleMode()
    useThemeStore.getState().toggleMode()
    expect(useThemeStore.getState().mode).toBe(initial)
  })

  const toggleSequences: Array<{ times: number; expected: 'light' | 'dark' }> = [
    { times: 1, expected: 'dark'  },
    { times: 2, expected: 'light' },
    { times: 3, expected: 'dark'  },
    { times: 4, expected: 'light' },
  ]

  it.each(toggleSequences)(
    'after $times toggle(s) mode is $expected',
    ({ times, expected }) => {
      for (let i = 0; i < times; i++) useThemeStore.getState().toggleMode()
      expect(useThemeStore.getState().mode).toBe(expected)
    },
  )
})
