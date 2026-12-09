import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import Typography from '@mui/material/Typography'

export default function App() {
  return (
    <>
      <CssBaseline />
      <Box component="main" sx={{ p: 4 }}>
        <Typography component="h1" variant="h4">
          Character Catalog
        </Typography>
      </Box>
    </>
  )
}
