import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import type { Character, CharacterStatus } from '../../types'

const statusColor: Record<CharacterStatus, 'success' | 'error' | 'default'> = {
  Alive: 'success',
  Dead: 'error',
  unknown: 'default',
}

const statusLabel: Record<CharacterStatus, string> = {
  Alive: 'Alive',
  Dead: 'Dead',
  unknown: 'Unknown',
}

interface CharacterCardProps {
  character: Character
}

export default function CharacterCard({ character }: CharacterCardProps) {
  const { name, image, status, species } = character

  return (
    <Card component="article" sx={{ height: '100%' }}>
      <CardMedia
        component="img"
        image={image}
        alt={name}
        loading="lazy"
        sx={{ aspectRatio: '1 / 1' }}
      />
      <CardContent>
        <Typography component="h2" variant="h6" gutterBottom>
          {name}
        </Typography>
        <Chip
          label={statusLabel[status]}
          color={statusColor[status] ?? 'default'}
          size="small"
          sx={{ mb: 1 }}
        />
        <Typography variant="body2" color="text.secondary">
          Species: {species}
        </Typography>
      </CardContent>
    </Card>
  )
}
