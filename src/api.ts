import type { Character, CharacterPlace, CharacterStatus } from './types'

export const CHARACTERS_URL = 'https://rickandmortyapi.com/api/character'

const CHARACTER_STATUSES: readonly CharacterStatus[] = ['Alive', 'Dead', 'unknown']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toPlace(value: unknown): CharacterPlace | undefined {
  return isRecord(value) && typeof value.name === 'string' ? { name: value.name } : undefined
}

// Core fields are required. Detail fields are optional: a missing or malformed one is dropped.
function toCharacter(value: unknown): Character | null {
  if (
    !isRecord(value) ||
    typeof value.id !== 'number' ||
    typeof value.name !== 'string' ||
    typeof value.species !== 'string' ||
    typeof value.image !== 'string' ||
    !CHARACTER_STATUSES.includes(value.status as CharacterStatus)
  ) {
    return null
  }

  const character: Character = {
    id: value.id,
    name: value.name,
    status: value.status as CharacterStatus,
    species: value.species,
    image: value.image,
  }
  if (typeof value.type === 'string') {
    character.type = value.type
  }
  if (typeof value.gender === 'string') {
    character.gender = value.gender
  }
  const origin = toPlace(value.origin)
  if (origin) {
    character.origin = origin
  }
  const location = toPlace(value.location)
  if (location) {
    character.location = location
  }
  return character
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
  if (!isRecord(page) || !Array.isArray(page.results)) {
    throw new Error('Unexpected response format')
  }

  const results: Character[] = []
  for (const item of page.results) {
    const character = toCharacter(item)
    if (!character) {
      throw new Error('Unexpected response format')
    }
    results.push(character)
  }

  return results
}
