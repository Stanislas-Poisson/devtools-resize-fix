import { describe, expect, it } from 'vitest'
import { type Root, applyAppearance } from '../../src/shared/appearance'
import {
  DEFAULT_SETTINGS,
  NUDGE_PX,
  clampNumber,
  normalizeSettings,
} from '../../src/shared/settings'

function fakeRoot() {
  const attributes: Record<string, string> = {}
  const properties: Record<string, string> = {}
  const root: Root = {
    setAttribute: (name, value) => {
      attributes[name] = value
    },
    removeAttribute: (name) => {
      delete attributes[name]
    },
    style: {
      fontSize: '',
      setProperty: (name, value) => {
        properties[name] = value
      },
    },
  }

  return { root, attributes, properties }
}

describe('appearance', () => {
  it('writes the choices on the root element', () => {
    const { root, attributes, properties } = fakeRoot()

    applyAppearance(root, {
      ...DEFAULT_SETTINGS,
      theme: 'dark',
      vision: 'monochrome',
      textScale: 125,
      textSpacing: 'wcag',
    })

    expect(attributes).toMatchObject({
      'data-theme': 'dark',
      'data-skin': 'dark',
      'data-vision': 'monochrome',
      'data-contrast': 'auto',
    })

    expect(root.style.fontSize).toBe('125%')
    expect(properties['--ext-line-height']).toBe('1.5')
    expect(properties['--ext-letter-spacing']).toBe('0.12em')
  })

  it('leaves the theme to the system when it is "auto"', () => {
    const { root, attributes } = fakeRoot()

    attributes['data-theme'] = 'dark'
    applyAppearance(root, DEFAULT_SETTINGS)
    expect(attributes).not.toHaveProperty('data-theme')
    expect(attributes).not.toHaveProperty('data-skin')
  })

  it('writes the base of a theme that is built on another, and the theme itself', () => {
    const { root, attributes } = fakeRoot()

    applyAppearance(root, { ...DEFAULT_SETTINGS, theme: 'light' })

    expect(attributes).toMatchObject({
      'data-theme': 'light',
      'data-skin': 'light',
    })
  })

  it('keeps the usual line height when the spacing is the default', () => {
    const { root, properties } = fakeRoot()

    applyAppearance(root, DEFAULT_SETTINGS)
    expect(properties['--ext-line-height']).toBe('normal')
  })

  it('gives the default to a value that is not one of the choices', () => {
    const settings = normalizeSettings({
      vision: 'purple' as never,
      textScale: 133,
      theme: 'dark',
    })

    expect(settings.vision).toBe('standard')
    expect(settings.textScale).toBe(100)
    expect(settings.theme).toBe('dark')
  })

  it('holds the numbers of the fix between their bounds', () => {
    expect(clampNumber('15', NUDGE_PX, 3)).toBe(15)
    expect(clampNumber('0', NUDGE_PX, 3)).toBe(1)
    expect(clampNumber(500, NUDGE_PX, 3)).toBe(50)
    expect(clampNumber('', NUDGE_PX, 3)).toBe(3)
    expect(clampNumber('abc', NUDGE_PX, 3)).toBe(3)
    expect(clampNumber(2.6, NUDGE_PX, 3)).toBe(3)
  })
})
