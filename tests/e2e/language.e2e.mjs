// The language setting, in a real browser: the choice is written, read again after a reload, and the page follows it
// (lang and dir of the page, the notice of a translation nobody checked). A right-to-left language and two others that
// are not written in Latin letters are tried, and axe is asked again on each one.
//
//   E2E_SCREENSHOTS=<folder> keeps a picture of the page in each language.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { By } from 'selenium-webdriver'

import { browser, launch, openPage, quitBrowser, waitFor } from './lib.mjs'

const AXE = fs.readFileSync(
  path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../node_modules/axe-core/axe.min.js',
  ),
  'utf8',
)
const LANGUAGES = [
  { code: 'ar', lang: 'ar', dir: 'rtl' },
  { code: 'ja', lang: 'ja', dir: 'ltr' },
  { code: 'hi', lang: 'hi', dir: 'ltr' },
]
const PAGE = 'options/index.html'
const READY = 'main h2'

describe(`language in ${browser}`, { timeout: 300_000 }, () => {
  let driver
  let base

  before(async () => {
    ;({ driver, base } = await launch())
  })

  after(async () => quitBrowser(driver))

  const root = (attribute) =>
    driver.executeScript(
      `return document.documentElement.getAttribute(arguments[0])`,
      attribute,
    )

  async function violations() {
    await driver.executeScript(AXE)
    const found = await driver.executeAsyncScript(`
      const done = arguments[arguments.length - 1];
      axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })
        .then((result) => done(result.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, targets: v.nodes.map((n) => n.target.join(' ')) }))));
    `)

    return found.map(
      (v) => `${v.id} (${v.impact}): ${v.help} - ${v.targets.join(' | ')}`,
    )
  }

  for (const { code, lang, dir } of LANGUAGES) {
    test(`${code}: the choice is kept, and the page follows it`, async () => {
      await openPage(driver, `${base}${PAGE}`, READY)

      await driver
        .findElement(By.css(`#locale option[value="${code}"]`))
        .click()

      await waitFor(async () => (await root('lang')) === lang, {
        message: `lang ${lang}`,
      })

      assert.equal(await root('dir'), dir)

      // Read again from the storage, not from the page that was just changed.
      await driver.navigate().refresh()

      await waitFor(
        async () =>
          await driver.executeScript(
            `return !!document.querySelector(arguments[0])`,
            READY,
          ),
        { message: 'the page to draw again' },
      )

      assert.equal(await root('lang'), lang)
      assert.equal(await root('dir'), dir)

      assert.equal(
        await driver.findElement(By.css('#locale')).getAttribute('value'),
        code,
      )

      // The notice of a translation that nobody checked, with its two links.
      const links = await driver.findElements(
        By.css('#language-unreviewed a[href]'),
      )

      assert.equal(links.length, 2)
      const hrefs = await Promise.all(links.map((a) => a.getAttribute('href')))

      assert.match(hrefs[0], /\/issues\/new\?.*language=/)
      assert.ok(hrefs[1].endsWith(`/src/locales/${code}.json`), hrefs[1])
    })

    test(`${code}: axe finds nothing`, async () => {
      await openPage(driver, `${base}${PAGE}`, READY)
      assert.equal(await root('lang'), lang)
      assert.deepEqual(await violations(), [])

      if (process.env.E2E_SCREENSHOTS) {
        fs.mkdirSync(process.env.E2E_SCREENSHOTS, { recursive: true })

        fs.writeFileSync(
          path.join(process.env.E2E_SCREENSHOTS, `options-${code}.png`),
          await driver.takeScreenshot(),
          'base64',
        )
      }
    })
  }

  // The knob of a switch is moved by a transform: it goes the way of the reading, so to the left in a right-to-left page.
  test('the knob of a switch stays in its track in a right-to-left page', async () => {
    const knobShift = () =>
      driver.executeScript(`
        const sw = document.querySelector('input.switch[name="enabled"]');
        const transform = getComputedStyle(sw, '::before').transform;
        return transform === 'none' ? 0 : new DOMMatrix(transform).m41;
      `)

    await openPage(driver, `${base}${PAGE}`, READY)

    // Without the transition of the knob, the style that is read is the final one, not one on the way.
    await driver.executeScript(`
      const style = document.createElement('style');
      style.textContent = '*, *::before { transition: none !important; }';
      document.head.append(style);
    `)

    assert.equal(
      await driver
        .findElement(By.css('input.switch[name="enabled"]'))
        .isSelected(),
      true,
    )

    const right = await knobShift()

    assert.ok(right > 0, `the knob does not move to the right (${right})`)

    await driver.findElement(By.css('#locale option[value="ar"]')).click()

    await waitFor(async () => (await root('dir')) === 'rtl', {
      message: 'dir rtl',
    })

    const left = await knobShift()

    assert.ok(left < 0, `the knob does not move to the left (${left})`)

    await driver.findElement(By.css('#locale option[value="auto"]')).click()

    await waitFor(async () => (await root('dir')) === 'ltr', {
      message: 'dir ltr',
    })
  })

  test('the setting goes back to following the browser', async () => {
    await openPage(driver, `${base}${PAGE}`, READY)
    await driver.findElement(By.css('#locale option[value="auto"]')).click()

    await waitFor(async () => (await root('dir')) === 'ltr', {
      message: 'dir ltr',
    })

    await driver.navigate().refresh()

    await waitFor(async () => (await root('lang')) !== null, {
      message: 'the page to draw again',
    })

    assert.equal(
      await driver.findElement(By.css('#locale')).getAttribute('value'),
      'auto',
    )
  })
})
