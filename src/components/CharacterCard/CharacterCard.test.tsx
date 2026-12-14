import { ThemeProvider } from '@mui/material/styles'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { rickCharacters } from '../../testFixtures'
import { theme } from '../../theme'
import CharacterCard from './CharacterCard'

afterEach(() => {
  cleanup()
})

describe('CharacterCard', () => {
  it('shows the species in the secondary text color of the theme', () => {
    render(
      <ThemeProvider theme={theme} noSsr>
        <CharacterCard character={rickCharacters[0]} onSelect={() => {}} />
      </ThemeProvider>,
    )

    const species = screen.getByText('Species: Human')
    expect(getComputedStyle(species).color).toBe(theme.palette.text.secondary)
  })
})
