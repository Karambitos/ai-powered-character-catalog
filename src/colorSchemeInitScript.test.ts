import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import indexHtml from '../index.html?raw'

const STORAGE_KEY = 'mui-mode'

function getInitScript() {
  const scripts = new DOMParser()
    .parseFromString(indexHtml, 'text/html')
    .querySelectorAll('script:not([src])')
  expect(scripts).toHaveLength(1)
  return scripts[0].textContent ?? ''
}

function runInitScript() {
  new Function(getInitScript())()
}

function stubSystemColorScheme(scheme: 'light' | 'dark') {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: query === `(prefers-color-scheme: ${scheme})`, media: query })),
  )
}

function htmlClasses() {
  return Array.from(document.documentElement.classList)
}

function reset() {
  localStorage.clear()
  document.documentElement.classList.remove('light', 'dark')
}

beforeEach(reset)

afterEach(() => {
  vi.unstubAllGlobals()
  reset()
})

describe('color scheme init script in index.html', () => {
  it('applies a stored dark theme before the app loads, even when the system is light', () => {
    stubSystemColorScheme('light')
    localStorage.setItem(STORAGE_KEY, 'dark')

    runInitScript()

    expect(htmlClasses()).toEqual(['dark'])
  })

  it('applies a stored light theme even when the system is dark', () => {
    stubSystemColorScheme('dark')
    localStorage.setItem(STORAGE_KEY, 'light')

    runInitScript()

    expect(htmlClasses()).toEqual(['light'])
  })

  it('follows the system theme when the stored mode is "system" or missing', () => {
    stubSystemColorScheme('dark')
    localStorage.setItem(STORAGE_KEY, 'system')
    runInitScript()
    expect(htmlClasses()).toEqual(['dark'])

    reset()
    stubSystemColorScheme('light')
    runInitScript()
    expect(htmlClasses()).toEqual(['light'])
  })

  it('falls back to light when matchMedia is not available', () => {
    runInitScript()

    expect(htmlClasses()).toEqual(['light'])
  })
})
