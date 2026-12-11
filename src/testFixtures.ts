import type { Character, CharacterPage } from './types'

const statuses = ['Alive', 'Dead', 'unknown'] as const

export const characters: Character[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  name: `Character ${index + 1}`,
  status: statuses[index % statuses.length],
  species: index % 2 === 0 ? 'Human' : 'Alien',
  image: `https://rickandmortyapi.com/api/character/avatar/${index + 1}.jpeg`,
}))

export const characterPage: CharacterPage = {
  info: { count: 826, pages: 42, next: 'https://rickandmortyapi.com/api/character?page=2', prev: null },
  results: characters,
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export const rickCharacters: Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  },
  {
    id: 8,
    name: 'Adjudicator Rick',
    status: 'Dead',
    species: 'Human',
    image: 'https://rickandmortyapi.com/api/character/avatar/8.jpeg',
  },
]

export const rickSearchPage: CharacterPage = {
  info: { count: 2, pages: 1, next: null, prev: null },
  results: rickCharacters,
}

export function notFoundResponse(): Response {
  return jsonResponse({ error: 'There is nothing here' }, 404)
}
