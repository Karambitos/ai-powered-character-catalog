import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import App from './App'
import { theme } from './theme'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Root element is missing')
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider theme={theme} noSsr>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
