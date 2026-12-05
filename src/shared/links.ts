export const REPOSITORY =
  'https://github.com/Stanislas-Poisson/devtools-resize-fix'

// The address of a new issue to tell of a mistake in a translation. It is a link that the person opens and sends with their
// own account: the extension sends nothing. It holds the code of the language and nothing about the person.
export function translationReportUrl(code: string): string {
  const query = new URLSearchParams({
    template: 'translation.yml',
    title: `[Translation] ${code}`,
    language: code,
  })

  return `${REPOSITORY}/issues/new?${query.toString()}`
}

// The file of the texts of a language, open for editing: a person who speaks the language corrects it there and proposes the
// change.
export const translationFileUrl = (code: string): string =>
  `${REPOSITORY}/edit/main/src/locales/${code}.json`
