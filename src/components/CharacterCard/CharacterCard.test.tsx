import { ThemeProvider } from '@mui/material/styles'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

  it('keeps the name heading outside the button, with the button inside the heading', () => {
    const onSelect = vi.fn()
    render(
      <ThemeProvider theme={theme} noSsr>
        <CharacterCard character={rickCharacters[0]} onSelect={onSelect} />
      </ThemeProvider>,
    )

    const heading = screen.getByRole('heading', { level: 2, name: rickCharacters[0].name })
    // Content of a button is presentational: a heading inside one is lost to screen readers.
    expect(heading.closest('button')).toBeNull()

    const button = within(heading).getByRole('button')
    expect(button.textContent).toBe(rickCharacters[0].name)

    fireEvent.click(button)
    expect(onSelect).toHaveBeenCalledWith(rickCharacters[0])
  })
})
