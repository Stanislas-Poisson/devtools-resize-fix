import { describe, expect, it } from 'vitest'
import {
  REPOSITORY,
  translationFileUrl,
  translationReportUrl,
} from '../../src/shared/links'

describe('links', () => {
  it('opens a new issue with the form of the translations, for the language', () => {
    const url = new URL(translationReportUrl('zh_CN'))

    expect(url.origin + url.pathname).toBe(`${REPOSITORY}/issues/new`)
    expect(url.searchParams.get('template')).toBe('translation.yml')
    expect(url.searchParams.get('language')).toBe('zh_CN')
    expect(url.searchParams.get('title')).toBe('[Translation] zh_CN')
  })

  it('holds the code of the language and nothing else', () => {
    const url = new URL(translationReportUrl('fr'))

    expect([...url.searchParams.keys()].sort()).toEqual([
      'language',
      'template',
      'title',
    ])
  })

  it('opens the file of the language for editing', () => {
    expect(translationFileUrl('pt_BR')).toBe(
      `${REPOSITORY}/edit/main/src/locales/pt_BR.json`,
    )
  })
})
