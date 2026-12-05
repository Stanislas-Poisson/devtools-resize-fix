import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LOCALE,
  LANGUAGES,
  LANGUAGE_CODES,
  languageOf,
} from '../../src/locales/languages'

describe('the languages', () => {
  it('have the default one, and no code twice', () => {
    expect(languageOf(DEFAULT_LOCALE)).toBeDefined()
    expect(new Set(LANGUAGE_CODES).size).toBe(LANGUAGES.length)
  })

  it('find a language by its code, and nothing for an unknown one', () => {
    expect(languageOf('fr')?.name).toBe('Français')
    expect(languageOf('xx')).toBeUndefined()
  })

  it('write the right-to-left languages with their direction', () => {
    expect(languageOf('ar')?.dir).toBe('rtl')
    expect(languageOf('en')?.dir).toBe('ltr')
  })
})
