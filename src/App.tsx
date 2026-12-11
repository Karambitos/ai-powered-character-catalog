import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import CssBaseline from '@mui/material/CssBaseline'
import Typography from '@mui/material/Typography'
import { fetchCharacters } from './api'
import CharacterGrid from './components/CharacterGrid'
import type { Character } from './types'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; characters: Character[] }

export default function App() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetchCharacters(controller.signal)
      .then((characters) => setState({ status: 'success', characters }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load characters', error)
        setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [])

  return (
    <>
      <CssBaseline />
      <Container component="main" maxWidth="xl" sx={{ py: 4 }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Character Catalog
        </Typography>

        {state.status === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress aria-label="Loading characters" />
          </Box>
        )}

        {state.status === 'error' && (
          <Alert severity="error">
            Failed to load characters. Please try again later.
          </Alert>
        )}

        {state.status === 'success' && <CharacterGrid characters={state.characters} />}
      </Container>
    </>
  )
}
