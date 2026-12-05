// The fix, with DevTools open on a page of the browser: the code runs when DevTools opens, it nudges the window on each
// navigation, and it stops when the fix is disabled in the options.
//
//   xvfb-run -a env BROWSER=chrome|edge npm run e2e      (DevTools needs a window: a virtual screen is enough)
//
// The layout bug itself is not tested: it does not show up in a browser on a virtual screen.
import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'

import { By } from 'selenium-webdriver'

import {
  browser,
  launch,
  quitBrowser,
  sleep,
  startPageServer,
  waitFor,
} from './lib.mjs'

describe(`the fix in ${browser}`, { timeout: 300_000 }, () => {
  let driver
  let base
  let pages
  let inspectedTab
  let extensionTab

  // The helpers read and write chrome.storage.local from an extension page, so they run in extensionTab.
  const storageGet = async () => {
    await driver.switchTo().window(extensionTab)

    return driver.executeAsyncScript(`
      const done = arguments[arguments.length - 1];
      chrome.storage.local.get(null, done);
    `)
  }

  const storageSet = async (values) => {
    await driver.switchTo().window(extensionTab)

    return driver.executeAsyncScript(
      `
      const done = arguments[arguments.length - 1];
      chrome.storage.local.set(arguments[0], () => done(true));
    `,
      values,
    )
  }

  // The log entries written after a moment, as text.
  const logSince = async (since) =>
    ((await storageGet()).debugLog || [])
      .filter((entry) => entry.ts > since)
      .map((entry) => entry.msg)
  // Waits until the extension has written nothing for a moment: the nudges of the previous navigations are over.
  const waitForQuiet = (quiet = 1000) =>
    waitFor(
      async () => {
        const log = (await storageGet()).debugLog || []

        return log.length > 0 && Date.now() - log[log.length - 1].ts > quiet
      },
      { message: 'the log to be quiet' },
    )

  // Navigates the inspected tab, with DevTools open on it.
  const navigateInspected = async (name) => {
    await driver.switchTo().window(inspectedTab)
    await driver.get(pages.url(name))
  }

  before(async () => {
    pages = await startPageServer()

    ;({ driver, base } = await launch({ devtools: true }))

    // DevTools opens by itself on this tab: the devtools page of the extension is loaded with it.
    inspectedTab = await driver.getWindowHandle()
    await driver.get(pages.url('first'))

    await driver.switchTo().newWindow('tab')
    extensionTab = await driver.getWindowHandle()
    await driver.get(`${base}options/index.html`)
  })

  after(async () => {
    await quitBrowser(driver)
    await pages?.close()
  })

  test('the code runs when DevTools opens on the inspected tab', async () => {
    const messages = await waitFor(
      async () => {
        const log = await logSince(0)

        return log.includes('devtools_page loaded') && log
      },
      { message: 'the devtools page to start' },
    )

    assert.ok(messages.includes('devtools_page loaded'))
  })

  test('each navigation of the inspected tab nudges the window and restores it', async () => {
    await waitForQuiet()

    const since = Date.now()

    await navigateInspected('second')

    // The restore of a nudge that was already running can be logged just after `since`: only the one that follows this
    // navigation counts, otherwise the checks below read a log that this navigation has not written yet.
    const messages = await waitFor(
      async () => {
        const log = await logSince(since)
        const navigated = log.indexOf('onNavigated fired')

        return (
          navigated !== -1 &&
          log.slice(navigated).some((msg) => msg.endsWith('width restored')) &&
          log
        )
      },
      { message: 'the window to be nudged and restored' },
    )

    assert.ok(messages.includes('onNavigated fired'))

    assert.ok(
      messages.some((msg) =>
        /^nudge\(\d+\): width=\d+ -> shrinking by 3px$/.test(msg),
      ),
      messages.join('\n'),
    )

    assert.ok(messages.some((msg) => msg.endsWith('restoring in 150ms')))
  })

  test('the debug view shows the log of the extension', async () => {
    await driver.switchTo().window(extensionTab)
    await driver.get(`${base}options/index.html#/debug`)

    await waitFor(
      async () =>
        (await driver.findElement(By.css('.log')).getText()).includes(
          'onNavigated fired',
        ),
      { message: 'the log on the debug view' },
    )
  })

  test('a navigation does not nudge the window when the fix is disabled', async () => {
    await storageSet({ enabled: false })
    await waitForQuiet()

    const since = Date.now()

    await navigateInspected('third')

    const messages = await waitFor(
      async () => {
        const log = await logSince(since)

        return (
          log.includes('onNavigated: disabled in options, skipping nudge') &&
          log
        )
      },
      { message: 'the navigation to be skipped' },
    )

    // A nudge that would still happen starts at once and shows up within the restore delay.
    await sleep(1000)
    const all = await logSince(since)

    assert.ok(!all.some((msg) => msg.includes('shrinking by')), all.join('\n'))
    assert.ok(messages.includes('onNavigated fired'))

    await storageSet({ enabled: true })
  })

  test('nothing is logged while the log is turned off, and it logs again once it is turned on', async () => {
    await waitForQuiet()
    await storageSet({ debugEnabled: false })
    const before = ((await storageGet()).debugLog || []).length

    const since = Date.now()

    await navigateInspected('fourth')
    // A navigation logs at once, and its nudge within the restore delay: a moment longer than both.
    await sleep(1500)
    assert.deepEqual(await logSince(since), [])
    assert.equal(((await storageGet()).debugLog || []).length, before)

    await storageSet({ debugEnabled: true })
    const again = Date.now()

    await navigateInspected('fifth')

    await waitFor(
      async () => (await logSince(again)).includes('onNavigated fired'),
      { message: 'the log to be written again' },
    )
  })
})
