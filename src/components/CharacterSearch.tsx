import TextField from '@mui/material/TextField'

interface CharacterSearchProps {
  value: string
  onChange: (value: string) => void
}

export default function CharacterSearch({ value, onChange }: CharacterSearchProps) {
  return (
    <TextField
      type="search"
      label="Search by name"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      fullWidth
      sx={{ mb: 3 }}
    />
  )
}
