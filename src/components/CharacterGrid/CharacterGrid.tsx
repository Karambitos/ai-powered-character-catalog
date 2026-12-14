import Grid from '@mui/material/Grid'
import type { Character } from '../../types'
import CharacterCard from '../CharacterCard'

interface CharacterGridProps {
  characters: Character[]
  onSelect: (character: Character) => void
}

export default function CharacterGrid({ characters, onSelect }: CharacterGridProps) {
  return (
    <Grid container spacing={3}>
      {characters.map((character) => (
        <Grid key={character.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <CharacterCard character={character} onSelect={onSelect} />
        </Grid>
      ))}
    </Grid>
  )
}
