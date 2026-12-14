import { ThemeProvider } from '@mui/material/styles'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { theme } from '../../theme'
import type { Character } from '../../types'
import CharacterDetailsDialog from './CharacterDetailsDialog'

const fullCharacter: Character = {
  id: 7,
  name: 'Abradolf Lincler',
  status: 'unknown',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/7.jpeg',
  type: 'Genetic experiment',
  gender: 'Male',
  origin: { name: 'Earth (Replacement Dimension)' },
  location: { name: 'Testicle Monster Dimension' },
}

function renderDialog(character: Character | null = fullCharacter, open = true) {
  const onClose = vi.fn()
  render(<CharacterDetailsDialog character={character} open={open} onClose={onClose} />)
  return onClose
}

function getDialog(name = fullCharacter.name) {
  return screen.getByRole('dialog', { name })
}

/** Label → value pairs of the details list, in order. */
function detailPairs(dialog: HTMLElement) {
  const labels = dialog.querySelectorAll('dt')
  return Array.from(labels, (label) => [label.textContent, label.nextElementSibling?.textContent])
}

afterEach(() => {
  cleanup()
})

describe('CharacterDetailsDialog', () => {
  it('shows the image, name and all details of the character', () => {
    renderDialog()

    const dialog = getDialog()
    const image = within(dialog).getByRole('img', { name: fullCharacter.name }) as HTMLImageElement
    expect(image.src).toBe(fullCharacter.image)
    expect(within(dialog).getByRole('heading', { name: fullCharacter.name })).toBeTruthy()
    expect(detailPairs(dialog)).toEqual([
      ['Status', 'Unknown'],
      ['Species', 'Human'],
      ['Type', 'Genetic experiment'],
      ['Gender', 'Male'],
      ['Origin', 'Earth (Replacement Dimension)'],
      ['Location', 'Testicle Monster Dimension'],
    ])
  })

  it('shows the API value "unknown" as a real value', () => {
    renderDialog({ ...fullCharacter, gender: 'unknown', origin: { name: 'unknown' } })

    const pairs = detailPairs(getDialog())
    expect(pairs).toContainEqual(['Gender', 'unknown'])
    expect(pairs).toContainEqual(['Origin', 'unknown'])
  })

  it.each(['', '   '])('hides the Type row when the type is %j', (type) => {
    renderDialog({ ...fullCharacter, type })

    const labels = detailPairs(getDialog()).map(([label]) => label)
    expect(labels).toEqual(['Status', 'Species', 'Gender', 'Origin', 'Location'])
  })

  it('hides rows without a value and never shows "undefined" or "null"', () => {
    renderDialog({
      id: 1,
      name: 'Bare Character',
      status: 'Alive',
      species: ' ',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
      origin: { name: '' },
    })

    const dialog = getDialog('Bare Character')
    expect(detailPairs(dialog)).toEqual([['Status', 'Alive']])
    expect(dialog.textContent).not.toMatch(/undefined|null/i)
    dialog.querySelectorAll('dd').forEach((value) => {
      expect(value.textContent?.trim()).not.toBe('')
    })
  })

  it('shows the labels in the secondary text color of the theme', () => {
    render(
      <ThemeProvider theme={theme} noSsr>
        <CharacterDetailsDialog character={fullCharacter} open onClose={() => {}} />
      </ThemeProvider>,
    )

    getDialog()
      .querySelectorAll('dt')
      .forEach((label) => {
        expect(getComputedStyle(label).color).toBe(theme.palette.text.secondary)
      })
  })

  it('calls onClose when the Close button is clicked', () => {
    const onClose = renderDialog()

    fireEvent.click(within(getDialog()).getByRole('button', { name: 'Close' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when Escape is pressed', () => {
    const onClose = renderDialog()

    fireEvent.keyDown(getDialog(), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the area outside the dialog is clicked', () => {
    const onClose = renderDialog()

    // MUI closes the dialog when both mousedown and click land on the container around the paper.
    const outside = getDialog().parentElement as HTMLElement
    fireEvent.mouseDown(outside)
    fireEvent.click(outside)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when the dialog content is clicked', () => {
    const onClose = renderDialog()

    const title = within(getDialog()).getByRole('heading', { name: fullCharacter.name })
    fireEvent.mouseDown(title)
    fireEvent.click(title)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('renders no dialog when it is closed or no character is selected', () => {
    renderDialog(fullCharacter, false)
    expect(screen.queryByRole('dialog')).toBeNull()
    cleanup()

    renderDialog(null, true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
