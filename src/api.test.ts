import { afterEach, describe, expect, it, vi } from 'vitest'
import { CHARACTERS_URL, fetchCharacters } from './api'
import { characterPage, characters, jsonResponse } from './testFixtures'

afterEach(() => {
  vi.unstubAllGlobals()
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

    await fetchCharacters(signal)
    expect(fetchMock).toHaveBeenCalledWith(CHARACTERS_URL, expect.objectContaining({ signal }))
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
