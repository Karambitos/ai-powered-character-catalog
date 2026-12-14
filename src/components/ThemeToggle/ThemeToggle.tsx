import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import { useColorScheme } from '@mui/material/styles'

export default function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme()

  if (!mode) {
    return null
  }

  const resolvedMode = mode === 'system' ? systemMode : mode

  return (
    <FormControlLabel
      control={
        <Switch
          checked={resolvedMode === 'dark'}
          onChange={(_, checked) => setMode(checked ? 'dark' : 'light')}
        />
      }
      label="Dark mode"
    />
  )
}
