import { StrictMode } from 'react'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { characterPage, characters, jsonResponse } from './testFixtures'

const statusLabels = { Alive: 'Alive', Dead: 'Dead', unknown: 'Unknown' } as const

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('App', () => {
  it('shows a loading indicator while the request is pending', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
    render(<App />)

    expect(screen.getByRole('progressbar', { name: 'Loading characters' })).toBeTruthy()
  })

  it('renders 20 character cards with image, name, status and species', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(characterPage)))
    render(<App />)

    const cards = await screen.findAllByRole('article')
    expect(cards).toHaveLength(20)
    expect(screen.queryByRole('progressbar')).toBeNull()

    cards.forEach((card, index) => {
      const character = characters[index]
      const scope = within(card)
      const image = scope.getByRole('img', { name: character.name }) as HTMLImageElement
      expect(image.src).toBe(character.image)
      expect(scope.getByRole('heading', { name: character.name })).toBeTruthy()
      expect(scope.getByText(statusLabels[character.status])).toBeTruthy()
      expect(scope.getByText(`Species: ${character.species}`)).toBeTruthy()
    })
  })

  it('shows an error message when the response is not OK', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)))
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Failed to load characters')
    expect(alert.textContent).not.toContain('500')
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('shows an error message when a 200 response has an unexpected body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ error: 'There is nothing here' })))
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Failed to load characters')
    expect(screen.queryByRole('article')).toBeNull()
  })

  it('shows an error message when the network request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Failed to load characters')
    expect(alert.textContent).not.toContain('Failed to fetch')
    expect(console.error).toHaveBeenCalled()
  })

  it('ignores a request that was aborted on unmount', async () => {
    const fetchMock = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('The operation was aborted.', 'AbortError')),
          )
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    // StrictMode mounts, unmounts and remounts the component, so the first request is aborted.
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
    await act(async () => {})

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('progressbar', { name: 'Loading characters' })).toBeTruthy()
    expect(console.error).not.toHaveBeenCalled()
  })
})
