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
