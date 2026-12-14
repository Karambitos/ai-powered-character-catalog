import type { CharacterStatus } from './types'

export const statusColor: Record<CharacterStatus, 'success' | 'error' | 'default'> = {
  Alive: 'success',
  Dead: 'error',
  unknown: 'default',
}

export const statusLabel: Record<CharacterStatus, string> = {
  Alive: 'Alive',
  Dead: 'Dead',
  unknown: 'Unknown',
}
