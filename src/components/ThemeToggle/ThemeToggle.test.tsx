import { ThemeProvider } from '@mui/material/styles'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { theme } from '../../theme'
import ThemeToggle from './ThemeToggle'

const STORAGE_KEY = 'mui-mode'

function renderToggle() {
  return render(
    <ThemeProvider theme={theme} noSsr>
      <ThemeToggle />
    </ThemeProvider>,
  )
}

function getSwitch() {
  return screen.getByRole('switch', { name: 'Dark mode' }) as HTMLInputElement
}

function resetColorScheme() {
  localStorage.clear()
  document.documentElement.classList.remove('light', 'dark')
}

beforeEach(resetColorScheme)

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  resetColorScheme()
})

describe('ThemeToggle', () => {
  it('shows an unchecked "Dark mode" switch when no theme is stored and the system is light', () => {
    stubSystemColorScheme('light')
    renderToggle()

    expect(getSwitch().checked).toBe(false)
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  it('switches to dark and back to light, and stores each choice', () => {
    renderToggle()

    fireEvent.click(getSwitch())
    expect(getSwitch().checked).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.classList.contains('light')).toBe(false)

    fireEvent.click(getSwitch())
    expect(getSwitch().checked).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light')
    expect(document.documentElement.classList.contains('light')).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('keeps the chosen theme after a reload', () => {
    const { unmount } = renderToggle()
    fireEvent.click(getSwitch())
    unmount()
    document.documentElement.classList.remove('light', 'dark')

    renderToggle()

    expect(getSwitch().checked).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('applies a stored light theme even when the system prefers dark', () => {
    stubSystemColorScheme('dark')
    localStorage.setItem(STORAGE_KEY, 'light')

    renderToggle()

    expect(getSwitch().checked).toBe(false)
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  it('follows the system dark preference when no theme is stored', () => {
    stubSystemColorScheme('dark')

    renderToggle()

    expect(getSwitch().checked).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})

function stubSystemColorScheme(scheme: 'light' | 'dark') {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === `(prefers-color-scheme: ${scheme})`,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}
