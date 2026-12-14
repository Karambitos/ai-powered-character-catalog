import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { statusColor, statusLabel } from '../../characterStatus'
import type { Character } from '../../types'

const TITLE_ID = 'character-details-title'

interface CharacterDetailsDialogProps {
  character: Character | null
  open: boolean
  onClose: () => void
}

interface DetailRow {
  label: string
  value: ReactNode
}

function hasValue(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function textRow(label: string, value: string | undefined): DetailRow[] {
  return hasValue(value) ? [{ label, value: value.trim() }] : []
}

function detailRows(character: Character): DetailRow[] {
  const { status } = character
  return [
    {
      label: 'Status',
      value: <Chip label={statusLabel[status]} color={statusColor[status] ?? 'default'} size="small" />,
    },
    ...textRow('Species', character.species),
    ...textRow('Type', character.type),
    ...textRow('Gender', character.gender),
    ...textRow('Origin', character.origin?.name),
    ...textRow('Location', character.location?.name),
  ]
}

export default function CharacterDetailsDialog({ character, open, onClose }: CharacterDetailsDialogProps) {
  if (!character) {
    return null
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby={TITLE_ID}>
      <DialogTitle id={TITLE_ID}>{character.name}</DialogTitle>
      <DialogContent>
        <Box
          component="img"
          src={character.image}
          alt={character.name}
          sx={{ display: 'block', width: '100%', aspectRatio: '1 / 1', borderRadius: 1, mb: 2 }}
        />
        <Box
          component="dl"
          sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 1, m: 0 }}
        >
          {detailRows(character).map(({ label, value }) => (
            <Box key={label} sx={{ display: 'contents' }}>
              <Typography component="dt" variant="body2" sx={{ color: 'text.secondary' }}>
                {label}
              </Typography>
              <Typography component="dd" variant="body2" sx={{ m: 0 }}>
                {value}
              </Typography>
            </Box>
          ))}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}
