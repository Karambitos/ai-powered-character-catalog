import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import CssBaseline from '@mui/material/CssBaseline'
import Typography from '@mui/material/Typography'
import CharacterGrid from './components/CharacterGrid'
import CharacterSearch from './components/CharacterSearch'
import { useCharacters } from './hooks/useCharacters'

export default function App() {
  const [query, setQuery] = useState('')
  const { state, retry } = useCharacters(query)

  return (
    <>
      <CssBaseline />
      <Container component="main" maxWidth="xl" sx={{ py: 4 }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Character Catalog
        </Typography>

        <CharacterSearch value={query} onChange={setQuery} />

        {state.status === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress aria-label="Loading characters" />
          </Box>
        )}

        {state.status === 'error' && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={retry}>
                Retry
              </Button>
            }
          >
            Failed to load characters. Please try again later.
          </Alert>
        )}

        {state.status === 'success' && state.characters.length === 0 && (
          <Alert severity="info">
            {state.query ? 'No characters found' : 'No characters available'}
          </Alert>
        )}

        {state.status === 'success' && state.characters.length > 0 && (
          <CharacterGrid characters={state.characters} />
        )}
      </Container>
    </>
  )
}
