import type { Character, CharacterStatus } from './types'

export const CHARACTERS_URL = 'https://rickandmortyapi.com/api/character'

const CHARACTER_STATUSES: readonly CharacterStatus[] = ['Alive', 'Dead', 'unknown']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.species === 'string' &&
    typeof value.image === 'string' &&
    CHARACTER_STATUSES.includes(value.status as CharacterStatus)
  )
}

interface FetchCharactersOptions {
  name?: string
  signal?: AbortSignal
}

export async function fetchCharacters({
  name,
  signal,
}: FetchCharactersOptions = {}): Promise<Character[]> {
  const url = new URL(CHARACTERS_URL)
  const trimmedName = name?.trim()
  if (trimmedName) {
    url.searchParams.set('name', trimmedName)
  }

  const response = await fetch(url.href, { signal })

  // The API answers 404 when no character matches the name filter.
  if (trimmedName && response.status === 404) {
    console.warn(`No characters found for name "${trimmedName}" (HTTP 404: ${url.href})`)
    return []
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const page: unknown = await response.json()
  if (!isRecord(page) || !Array.isArray(page.results) || !page.results.every(isCharacter)) {
    throw new Error('Unexpected response format')
  }

  return page.results
}
