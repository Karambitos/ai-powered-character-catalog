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
    // The card is the containing block for the button's overlays, so the whole card stays clickable.
    <Card component="article" sx={{ height: '100%', position: 'relative' }}>
      <CardMedia
        component="img"
        image={image}
        alt={name}
        loading="lazy"
        sx={{ aspectRatio: '1 / 1' }}
      />
      <CardContent>
        {/* The button sits inside the heading, not around it: content of a button is
            presentational, so a wrapped h2 would drop out of screen-reader heading navigation. */}
        <Typography component="h2" variant="h6" gutterBottom>
          <CardActionArea
            onClick={() => onSelect(character)}
            sx={{
              // A static button lets its hover, focus and ripple layers fill the card,
              // and the ::after layer stretches the click target over the card.
              position: 'static',
              font: 'inherit',
              letterSpacing: 'inherit',
              '&::after': { content: '""', position: 'absolute', inset: 0 },
            }}
          >
            {name}
          </CardActionArea>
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
    </Card>
  )
}
