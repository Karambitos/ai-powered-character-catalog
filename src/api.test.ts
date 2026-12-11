import { afterEach, describe, expect, it, vi } from 'vitest'
import { CHARACTERS_URL, fetchCharacters } from './api'
import {
  characterPage,
  characters,
  jsonResponse,
  notFoundResponse,
  rickCharacters,
  rickSearchPage,
} from './testFixtures'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('fetchCharacters', () => {
  it('returns results from the first page', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(characterPage))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchCharacters()).resolves.toEqual(characters)
    expect(fetchMock).toHaveBeenCalledWith(CHARACTERS_URL, expect.anything())
  })

  it('forwards the abort signal to fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(characterPage))
    vi.stubGlobal('fetch', fetchMock)
    const { signal } = new AbortController()

    await fetchCharacters({ signal })
    expect(fetchMock).toHaveBeenCalledWith(CHARACTERS_URL, expect.objectContaining({ signal }))
  })

  it('sends the trimmed name as a query parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(rickSearchPage))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchCharacters({ name: '  Rick ' })).resolves.toEqual(rickCharacters)
    expect(fetchMock).toHaveBeenCalledWith(`${CHARACTERS_URL}?name=Rick`, expect.anything())
  })

  it.each(['', '   '])('sends no name parameter for the name %j', async (name) => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(characterPage))
    vi.stubGlobal('fetch', fetchMock)

    await fetchCharacters({ name })
    expect(fetchMock).toHaveBeenCalledWith(CHARACTERS_URL, expect.anything())
  })

  it('returns an empty list and logs a warning on 404 for a name search', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(notFoundResponse()))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await expect(fetchCharacters({ name: 'zzzqqq' })).resolves.toEqual([])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('HTTP 404'))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('zzzqqq'))
  })

  it('throws on 404 without a name', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(notFoundResponse()))

    await expect(fetchCharacters()).rejects.toThrow('Request failed with status 404')
  })

  it('throws on a non-OK response other than 404 for a name search', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ error: 'x' }, 500)))

    await expect(fetchCharacters({ name: 'Rick' })).rejects.toThrow('Request failed with status 500')
  })

  it('throws on a non-OK response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ error: 'x' }, 500)))

    await expect(fetchCharacters()).rejects.toThrow('Request failed with status 500')
  })

  it.each([
    ['a body without results', { error: 'There is nothing here' }],
    ['a null body', null],
    ['results that are not an array', { results: {} }],
    ['a null item', { results: [characters[0], null] }],
    ['an item without a name', { results: [{ ...characters[0], name: undefined }] }],
    ['an item with an unknown status', { results: [{ ...characters[0], status: 'Zombie' }] }],
  ])('throws on a 200 response with %s', async (_, body) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(body)))

    await expect(fetchCharacters()).rejects.toThrow('Unexpected response format')
  })
})
