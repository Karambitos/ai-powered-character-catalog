import { useCallback, useEffect, useState } from 'react'
import { fetchCharacters } from '../api'
import type { Character } from '../types'
import { useDebouncedValue } from './useDebouncedValue'

export const SEARCH_DEBOUNCE_MS = 300

export type CharactersState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; characters: Character[]; query: string }

const LOADING: CharactersState = { status: 'loading' }

export function useCharacters(query: string): { state: CharactersState; retry: () => void } {
  const trimmedQuery = query.trim()
  const debouncedQuery = useDebouncedValue(trimmedQuery, SEARCH_DEBOUNCE_MS)
  const [requestState, setRequestState] = useState<CharactersState>(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setRequestState(LOADING)

    fetchCharacters({ name: debouncedQuery, signal: controller.signal })
      .then((characters) => {
        if (controller.signal.aborted) {
          return
        }
        setRequestState({ status: 'success', characters, query: debouncedQuery })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }
        console.error('Failed to load characters', error)
        setRequestState({ status: 'error' })
      })

    return () => controller.abort()
  }, [debouncedQuery, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  // While the debounce is pending, the last result does not match the field, so show loading.
  const state = trimmedQuery === debouncedQuery ? requestState : LOADING

  return { state, retry }
}
