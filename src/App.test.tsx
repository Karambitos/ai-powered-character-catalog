import { StrictMode } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { theme } from './theme'
import {
  characterPage,
  characters,
  jsonResponse,
  notFoundResponse,
  rickCharacters,
  rickSearchPage,
} from './testFixtures'

const CHARACTERS_URL = 'https://rickandmortyapi.com/api/character'

function searchFor(name: string) {
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search by name' }), {
    target: { value: name },
  })
}

function requestedUrls(fetchMock: { mock: { calls: unknown[][] } }) {
  return fetchMock.mock.calls.map(([url]) => url)
}

const statusLabels = { Alive: 'Alive', Dead: 'Dead', unknown: 'Unknown' } as const

async function openDetails(name: string) {
  const heading = await screen.findByRole('heading', { name })
  fireEvent.click(heading.closest('button') as HTMLElement)
  return screen.findByRole('dialog', { name })
}

function detailPairs(dialog: HTMLElement) {
  return Array.from(dialog.querySelectorAll('dt'), (label) => [
    label.textContent,
    label.nextElementSibling?.textContent,
  ])
}

function waitForDialogToClose() {
  return waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.classList.remove('light', 'dark')
  vi.useRealTimers()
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

  describe('search', () => {
    it('shows the search field above the catalog', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(characterPage)))
      render(<App />)

      const search = screen.getByRole('searchbox', { name: 'Search by name' })
      const [firstCard] = await screen.findAllByRole('article')
      expect(
        search.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('shows only the characters returned for the name', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(jsonResponse(characterPage))
        .mockResolvedValueOnce(jsonResponse(rickSearchPage))
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('Rick')

      await screen.findByRole('heading', { name: 'Adjudicator Rick' })
      const cards = screen.getAllByRole('article')
      expect(cards).toHaveLength(rickCharacters.length)
      expect(requestedUrls(fetchMock)).toEqual([CHARACTERS_URL, `${CHARACTERS_URL}?name=Rick`])
    })

    it('debounces typing and sends one search request after 300 ms', async () => {
      vi.useFakeTimers()
      const fetchMock = vi.fn().mockImplementation((url: string) =>
        Promise.resolve(jsonResponse(url.includes('name=') ? rickSearchPage : characterPage)),
      )
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      await act(() => vi.advanceTimersByTimeAsync(0))

      for (const value of ['R', 'Ri', 'Ric', 'Rick']) {
        searchFor(value)
        await act(() => vi.advanceTimersByTimeAsync(100))
      }
      await act(() => vi.advanceTimersByTimeAsync(199))
      expect(requestedUrls(fetchMock)).toEqual([CHARACTERS_URL])

      await act(() => vi.advanceTimersByTimeAsync(1))
      expect(requestedUrls(fetchMock)).toEqual([CHARACTERS_URL, `${CHARACTERS_URL}?name=Rick`])
    })

    it('shows the loading indicator while the search request is pending', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(jsonResponse(characterPage))
        .mockReturnValueOnce(new Promise<Response>(() => {}))
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('Rick')

      expect(await screen.findByRole('progressbar', { name: 'Loading characters' })).toBeTruthy()
      expect(screen.queryByRole('article')).toBeNull()
    })

    it('shows "No characters found" and no error when nothing matches', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValueOnce(jsonResponse(characterPage)).mockResolvedValueOnce(notFoundResponse()),
      )
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('zzzqqq')

      const message = await screen.findByText('No characters found')
      expect(message.closest('[role="alert"]')?.className).toContain('Info')
      expect(screen.queryByText(/Failed to load characters/)).toBeNull()
      expect(screen.queryByRole('article')).toBeNull()
      expect(console.warn).toHaveBeenCalled()
      expect(console.error).not.toHaveBeenCalled()
    })

    it('shows the error alert, not "No characters found", when the search request fails', async () => {
      vi.stubGlobal(
        'fetch',
        vi
          .fn()
          .mockResolvedValueOnce(jsonResponse(characterPage))
          .mockResolvedValueOnce(jsonResponse({}, 500)),
      )
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('Rick')

      const alert = await screen.findByText(/Failed to load characters/)
      expect(alert).toBeTruthy()
      expect(screen.queryByText('No characters found')).toBeNull()
      expect(console.error).toHaveBeenCalled()
    })

    it('shows the first 20 characters again after the field is cleared', async () => {
      const fetchMock = vi.fn().mockImplementation((url: string) =>
        Promise.resolve(jsonResponse(url.includes('name=') ? rickSearchPage : characterPage)),
      )
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('Rick')
      await screen.findByRole('heading', { name: 'Adjudicator Rick' })

      searchFor('')
      await screen.findByRole('heading', { name: characters[19].name })
      expect(screen.getAllByRole('article')).toHaveLength(20)
      expect(requestedUrls(fetchMock)).toEqual([
        CHARACTERS_URL,
        `${CHARACTERS_URL}?name=Rick`,
        CHARACTERS_URL,
      ])
    })

    it('ignores a stale response that resolves after the query changed', async () => {
      vi.useFakeTimers()
      let resolveStale!: (response: Response) => void
      // The first request ignores the abort signal, so it can still resolve after cleanup.
      const fetchMock = vi
        .fn()
        .mockReturnValueOnce(new Promise<Response>((resolve) => (resolveStale = resolve)))
        .mockReturnValueOnce(new Promise<Response>(() => {}))
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)

      searchFor('Rick')
      await act(() => vi.advanceTimersByTimeAsync(300))
      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect((fetchMock.mock.calls[0][1] as RequestInit).signal?.aborted).toBe(true)

      await act(async () => resolveStale(jsonResponse(characterPage)))

      expect(screen.queryAllByRole('article')).toHaveLength(0)
      expect(screen.getByRole('progressbar', { name: 'Loading characters' })).toBeTruthy()
    })

    it('retries the same search after an error when Retry is clicked', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(jsonResponse(characterPage))
        .mockResolvedValueOnce(jsonResponse({}, 500))
        .mockResolvedValueOnce(jsonResponse(rickSearchPage))
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('Rick')
      fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))

      await screen.findByRole('heading', { name: 'Adjudicator Rick' })
      expect(screen.queryByText(/Failed to load characters/)).toBeNull()
      expect(requestedUrls(fetchMock)).toEqual([
        CHARACTERS_URL,
        `${CHARACTERS_URL}?name=Rick`,
        `${CHARACTERS_URL}?name=Rick`,
      ])
    })

    it('shows the loading indicator, not stale results, while the debounce is pending', async () => {
      vi.useFakeTimers()
      const fetchMock = vi.fn().mockImplementation((url: string) =>
        Promise.resolve(jsonResponse(url.includes('name=') ? rickSearchPage : characterPage)),
      )
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      await act(() => vi.advanceTimersByTimeAsync(0))
      expect(screen.getAllByRole('article')).toHaveLength(20)

      searchFor('Rick')

      expect(screen.getByRole('progressbar', { name: 'Loading characters' })).toBeTruthy()
      expect(screen.queryAllByRole('article')).toHaveLength(0)
      expect(fetchMock).toHaveBeenCalledTimes(1)

      await act(() => vi.advanceTimersByTimeAsync(300))
      expect(screen.getAllByRole('article')).toHaveLength(rickCharacters.length)
    })

    it('keeps the results when only surrounding whitespace changes', async () => {
      vi.useFakeTimers()
      const fetchMock = vi.fn().mockImplementation((url: string) =>
        Promise.resolve(jsonResponse(url.includes('name=') ? rickSearchPage : characterPage)),
      )
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      searchFor('Rick')
      await act(() => vi.advanceTimersByTimeAsync(300))

      searchFor('Rick ')

      expect(screen.queryByRole('progressbar')).toBeNull()
      expect(screen.getAllByRole('article')).toHaveLength(rickCharacters.length)
      await act(() => vi.advanceTimersByTimeAsync(300))
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })
  })

  describe('character details', () => {
    it('opens the details of the clicked card without another request', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse(characterPage))
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)

      const dialog = await openDetails(characters[0].name)

      const image = within(dialog).getByRole('img', { name: characters[0].name }) as HTMLImageElement
      expect(image.src).toBe(characters[0].image)
      expect(detailPairs(dialog)).toEqual([
        ['Status', 'Alive'],
        ['Species', 'Human'],
        ['Type', 'Type 1'],
        ['Gender', 'Male'],
        ['Origin', 'Origin 1'],
        ['Location', 'Location 1'],
      ])
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it.each([
      ['the Close button', (dialog: HTMLElement) => fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))],
      ['Escape', (dialog: HTMLElement) => fireEvent.keyDown(dialog, { key: 'Escape' })],
      [
        'a click outside the dialog',
        (dialog: HTMLElement) => {
          const outside = dialog.parentElement as HTMLElement
          fireEvent.mouseDown(outside)
          fireEvent.click(outside)
        },
      ],
    ])('closes the details with %s', async (_, close) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(characterPage)))
      render(<App />)

      close(await openDetails(characters[0].name))

      await waitForDialogToClose()
      expect(screen.getAllByRole('article')).toHaveLength(20)
    })

    it('shows the data of the second character after the first one is closed', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(characterPage)))
      render(<App />)

      const first = await openDetails(characters[0].name)
      fireEvent.click(within(first).getByRole('button', { name: 'Close' }))
      await waitForDialogToClose()

      const second = await openDetails(characters[1].name)

      expect(within(second).getByRole('heading', { name: characters[1].name })).toBeTruthy()
      expect(detailPairs(second)).toEqual([
        ['Status', 'Dead'],
        ['Species', 'Alien'],
        ['Gender', 'Female'],
        ['Origin', 'unknown'],
        ['Location', 'Location 2'],
      ])
      expect(second.textContent).not.toContain(characters[0].name)
      expect(second.textContent).not.toMatch(/undefined|null/i)
    })

    it('opens the details of a search result', async () => {
      vi.stubGlobal(
        'fetch',
        vi
          .fn()
          .mockResolvedValueOnce(jsonResponse(characterPage))
          .mockResolvedValueOnce(jsonResponse(rickSearchPage)),
      )
      render(<App />)
      await screen.findAllByRole('article')

      searchFor('Rick')
      const dialog = await openDetails('Adjudicator Rick')

      expect(detailPairs(dialog)).toEqual([
        ['Status', 'Dead'],
        ['Species', 'Human'],
        ['Gender', 'Male'],
        ['Origin', 'unknown'],
        ['Location', 'Citadel of Ricks'],
      ])
    })
  })

  it('retries the initial load after an error when Retry is clicked', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(characterPage))
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))

    expect(await screen.findAllByRole('article')).toHaveLength(20)
    expect(requestedUrls(fetchMock)).toEqual([CHARACTERS_URL, CHARACTERS_URL])
  })

  it('shows "No characters available", not "No characters found", for an empty catalog', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ ...characterPage, results: [] })))
    render(<App />)

    expect(await screen.findByText('No characters available')).toBeTruthy()
    expect(screen.queryByText('No characters found')).toBeNull()
  })

  it('shows the "Dark mode" switch in the page header', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
    render(
      <ThemeProvider theme={theme} noSsr>
        <App />
      </ThemeProvider>,
    )

    const header = screen.getByRole('heading', { name: 'Character Catalog', level: 1 }).parentElement
    expect(header).toBeTruthy()
    expect(within(header as HTMLElement).getByRole('switch', { name: 'Dark mode' })).toBeTruthy()
  })
})
