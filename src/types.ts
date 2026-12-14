export type CharacterStatus = 'Alive' | 'Dead' | 'unknown'

export interface CharacterPlace {
  name: string
}

export interface Character {
  id: number
  name: string
  status: CharacterStatus
  species: string
  image: string
  type?: string
  gender?: string
  origin?: CharacterPlace
  location?: CharacterPlace
}

export interface CharacterPage {
  info: {
    count: number
    pages: number
    next: string | null
    prev: string | null
  }
  results: Character[]
}
