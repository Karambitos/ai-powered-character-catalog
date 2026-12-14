import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import { statusColor, statusLabel } from '../../characterStatus'
import type { Character } from '../../types'

interface CharacterCardProps {
  character: Character
  onSelect: (character: Character) => void
}

export default function CharacterCard({ character, onSelect }: CharacterCardProps) {
  const { name, image, status, species } = character

  return (
    <Card component="article" sx={{ height: '100%' }}>
      <CardActionArea
        onClick={() => onSelect(character)}
        // ButtonBase centers its content; keep the card layout top-aligned and full-width.
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
        }}
      >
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
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Species: {species}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
