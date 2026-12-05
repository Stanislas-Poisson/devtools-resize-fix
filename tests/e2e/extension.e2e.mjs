// The pages of the extension in a real browser: they draw, a setting is kept in the storage, the version and the links
// are the right ones.
import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'

import { By } from 'selenium-webdriver'

import {
  browser,
  buildVersion,
  launch,
  openPage,
  quitBrowser,
  waitFor,
} from './lib.mjs'

describe(`the pages in ${browser}`, { timeout: 300_000 }, () => {
  let driver
  let base

  before(async () => {
    ;({ driver, base } = await launch())
  })

  after(async () => quitBrowser(driver))

  const stored = () =>
    driver.executeAsyncScript(`
      const done = arguments[arguments.length - 1];
      chrome.storage.local.get(null).then(done);
    `)

  test('the options page draws its title and its views', async () => {
    await openPage(driver, `${base}options/index.html`, 'main h2')

    assert.ok(
      (await driver.findElement(By.css('main h2')).getText()).length > 0,
    )

    assert.equal((await driver.findElements(By.css('header nav a'))).length, 4)
  })

  test('the current view is marked for a screen reader', async () => {
    const current = await driver.findElement(
      By.css('header nav a[aria-current="page"]'),
    )

    assert.ok((await current.getText()).length > 0)
  })

  test('the defaults are shown', async () => {
    assert.equal(
      await driver
        .findElement(By.css('input[name="nudgePx"]'))
        .getAttribute('value'),
      '3',
    )

    assert.equal(
      await driver
        .findElement(By.css('input[name="restoreDelayMs"]'))
        .getAttribute('value'),
      '150',
    )

    assert.equal(
      await driver.findElement(By.css('input[name="enabled"]')).isSelected(),
      true,
    )
  })

  test('a number is written when the field is left, and held between its bounds', async () => {
    const nudge = await driver.findElement(By.css('input[name="nudgePx"]'))

    await nudge.clear()
    await nudge.sendKeys('500', '\t')

    await waitFor(async () => (await stored()).nudgePx === 50, {
      message: 'the number to be held to its maximum',
    })

    assert.equal(await nudge.getAttribute('value'), '50')
  })

  test('the settings are reset to the defaults', async () => {
    const buttons = await driver.findElements(By.css('main button'))

    await buttons[0].click()

    await waitFor(async () => (await stored()).nudgePx === 3, {
      message: 'the reset',
    })
  })

  test('the about view says the version and has the links', async () => {
    const links = await driver.findElements(By.css('header nav a'))

    await links[links.length - 1].click()

    await waitFor(
      async () =>
        (await driver.findElement(By.css('main')).getText()).includes(
          `v${buildVersion()}`,
        ),
      { message: 'the version' },
    )

    const hrefs = await Promise.all(
      (await driver.findElements(By.css('main a'))).map((a) =>
        a.getAttribute('href'),
      ),
    )

    assert.ok(
      hrefs.includes(
        'https://github.com/Stanislas-Poisson/devtools-resize-fix',
      ),
    )

    assert.ok(
      hrefs.includes(
        'https://github.com/Stanislas-Poisson/devtools-resize-fix/blob/main/PRIVACY.md',
      ),
    )
  })

  test('the log is on by default, and it can be turned off and on again', async () => {
    await openPage(driver, `${base}options/index.html#/debug`, 'main h2')
    const record = () =>
      driver.findElement(By.css('input[name="debugEnabled"]'))

    assert.equal(await record().isSelected(), true)

    await record().click()

    await waitFor(async () => (await stored()).debugEnabled === false, {
      message: 'the log to be turned off in the storage',
    })

    await driver.navigate().refresh()

    await waitFor(async () => (await record().isSelected()) === false, {
      message: 'the switch to be read off again',
    })

    await record().click()

    await waitFor(async () => (await stored()).debugEnabled === true, {
      message: 'the log to be turned on in the storage',
    })
  })
})
