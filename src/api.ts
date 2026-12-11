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

export async function fetchCharacters(signal?: AbortSignal): Promise<Character[]> {
  const response = await fetch(CHARACTERS_URL, { signal })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const page: unknown = await response.json()
  if (!isRecord(page) || !Array.isArray(page.results) || !page.results.every(isCharacter)) {
    throw new Error('Unexpected response format')
  }

  return page.results
}
