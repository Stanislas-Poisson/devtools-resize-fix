// Helpers of the end-to-end tests: the built extension (dist/chromium), loaded in a real browser (HOWTO.md#work-on-it).
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { Browser, Builder } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import edge from 'selenium-webdriver/edge.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export const browser = process.env.BROWSER || 'chrome'
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Waits until check() returns something truthy, and returns it.
export async function waitFor(
  check,
  { timeout = 60_000, interval = 250, message = 'condition' } = {},
) {
  const end = Date.now() + timeout
  let last

  while (Date.now() < end) {
    try {
      last = await check()

      if (last) {
        return last
      }
    } catch (error) {
      last = error
    }

    await sleep(interval)
  }

  throw new Error(
    `Timed out waiting for ${message}${last instanceof Error ? ` (${last.message})` : ''}`,
  )
}

// The build under test: Chrome and Edge both run the chromium build.
function buildDir() {
  const dir = path.join(root, 'dist', 'chromium')

  if (!fs.existsSync(path.join(dir, 'manifest.json'))) {
    throw new Error(`${dir} has no build: run npm run build first.`)
  }

  return dir
}

// The version of the manifest of the build: the pages say it.
export function buildVersion() {
  return JSON.parse(
    fs.readFileSync(path.join(buildDir(), 'manifest.json'), 'utf8'),
  ).version
}

// A plain page to inspect: the extension works on any page, it asks for no host permission.
export async function startPageServer() {
  const server = http.createServer((req, res) => {
    res
      .writeHead(200, { 'content-type': 'text/html' })
      .end(
        `<!doctype html><title>Inspected page</title><p id="n">${req.url}</p>`,
      )
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()

  return {
    url: (name) => `http://localhost:${port}/${name}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

// The id Chromium gives to an unpacked extension: the hash of its path, written with the letters a-p.
function chromiumId(dir) {
  const hash = crypto
    .createHash('sha256')
    .update(dir)
    .digest('hex')
    .slice(0, 32)

  return [...hash]
    .map((char) => String.fromCharCode('a'.charCodeAt(0) + parseInt(char, 16)))
    .join('')
}

const args = (dir, devtools) => [
  // A window is needed for DevTools: headless only for the tests that do not open it.
  ...(devtools ? ['--auto-open-devtools-for-tabs'] : ['--headless=new']),
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-sync',
  '--window-size=1280,900',
  `--load-extension=${dir}`,
  // Recent Chrome and Edge ignore --load-extension unless this feature is disabled.
  '--disable-features=DisableLoadExtensionCommandLineSwitch',
]

// A browser that ignores --load-extension (the Chrome of a machine, since Chrome 137) answers a page of the extension with
// an error page that counts as loaded. The address says it: the run stops here, with what the browser is, instead of
// waiting on every test.
async function assertExtensionLoaded(driver, base) {
  // The page tells where it is: getCurrentUrl answers the address that was asked for, even for an error page.
  const url = await driver.executeScript('return location.href')

  if (url.startsWith(base)) {
    return
  }

  throw new Error(
    `the extension is not loaded: the first page is ${url}\n${await describeBrowser(driver)}`,
  )
}

// The page of the options is opened the way the tests open it, with a short limit: a page that does not draw fails the
// start, with what it shows, and not each of the tests after a minute.
async function assertPageDraws(driver, base) {
  const first = await driver.getWindowHandle()

  await openPage(driver, `${base}options/index.html`, 'main h2', 25_000)
  await driver.close()
  await driver.switchTo().window(first)
}

// The version, the user agent, and the file and the command line of the browser (its page chrome://version).
async function describeBrowser(driver) {
  const capabilities = await driver.getCapabilities()
  const lines = [
    `browser: ${capabilities.getBrowserName()} ${capabilities.getBrowserVersion()}`,
    `driver: ${JSON.stringify(capabilities.get('chrome') ?? capabilities.get('msedge') ?? {})}`,
  ]

  try {
    await driver.get('chrome://version')
    const text = await driver.executeScript(
      `return document.body.innerText.split('\\n').filter((line) => /executable|command line|version|user agent/i.test(line)).join(' | ').slice(0, 900)`,
    )
    lines.push(`chrome://version: ${text}`)
  } catch (error) {
    lines.push(`chrome://version: not readable (${error.message})`)
  }

  return lines.join('\n')
}

async function launchOnce(dir, devtools) {
  const builder = new Builder()

  // chromedriver starts the browser with --disable-extensions: excludeSwitches removes it.
  if (browser === 'edge') {
    const options = new edge.Options()
      .addArguments(...args(dir, devtools))
      .excludeSwitches('disable-extensions')
      .setLoggingPrefs({ browser: 'ALL' })

    options.setBrowserVersion('stable')
    builder.forBrowser(Browser.EDGE).setEdgeOptions(options)
  } else {
    const options = new chrome.Options()
      .addArguments(...args(dir, devtools))
      .excludeSwitches('disable-extensions')
      .setLoggingPrefs({ browser: 'ALL' })

    // Chrome for Testing: the Chrome of a machine ignores --load-extension (since Chrome 137). Without CHROME_BINARY,
    // Selenium Manager takes the Chrome that is installed, and downloads Chrome for Testing only if there is none.
    if (process.env.CHROME_BINARY) {
      options.setChromeBinaryPath(process.env.CHROME_BINARY)
    } else {
      options.setBrowserVersion('stable')
    }

    builder.forBrowser(Browser.CHROME).setChromeOptions(options)
  }

  const driver = await builder.build()
  const base = `chrome-extension://${chromiumId(dir)}/`

  // The renderer of a freshly started Chromium can be stuck on its first page, mostly Edge on a runner: the first page
  // is loaded here, with a short limit, so that the caller starts the browser again if it fails.
  try {
    await driver.manage().setTimeouts({ pageLoad: 30_000, script: 30_000 })
    await driver.get(`${base}options/index.html`)
    await driver.executeScript('return document.readyState')
    await assertExtensionLoaded(driver, base)
    await assertPageDraws(driver, base)
  } catch (error) {
    await driver.quit().catch(() => {})
    throw error
  }

  return { driver, base }
}

// Starts the browser with the extension loaded, and returns the driver and the base address of its pages.
// A browser sometimes does not start on a busy runner: each attempt has a time limit and a new one follows.
export async function launch({
  devtools = false,
  attempts = 3,
  timeout = 90_000,
} = {}) {
  const dir = buildDir()

  for (let attempt = 1; ; attempt += 1) {
    console.log(`[e2e] starting ${browser} (attempt ${attempt}/${attempts})`)
    const started = launchOnce(dir, devtools)
    let timer

    try {
      const result = await Promise.race([
        started,
        new Promise((_, reject) => {
          timer = setTimeout(
            () =>
              reject(
                new Error(`${browser} did not start in ${timeout / 1000}s`),
              ),
            timeout,
          )
        }),
      ])

      console.log(`[e2e] ${browser} started`)

      return result
    } catch (error) {
      // A browser that starts late is closed.
      started.then(({ driver }) => driver.quit()).catch(() => {})
      console.log(`[e2e] ${error.message}`)

      if (attempt >= attempts) {
        throw error
      }
    } finally {
      clearTimeout(timer)
    }
  }
}

// Opens a page of the extension in a new tab and waits until it has drawn its content (the element `ready`).
export async function openPage(driver, url, ready, timeout = 60_000) {
  await driver.switchTo().newWindow('tab')
  await driver.get(url)

  try {
    await waitFor(
      async () =>
        await driver.executeScript(
          `return !!document.querySelector(arguments[0])`,
          ready,
        ),
      { message: `${url} to draw ${ready}`, timeout },
    )
  } catch (error) {
    // What the page shows when it does not draw: without it, a run on a machine that cannot be reached says nothing.
    error.message += `\n${await describePage(driver)}`

    throw error
  }
}

// The address, the state, the start of the text of the page, and what its console said.
async function describePage(driver) {
  try {
    const page = await driver.executeScript(
      `return { url: location.href, state: document.readyState, text: document.body?.innerText.slice(0, 300) ?? null, html: document.body?.innerHTML.slice(0, 300) ?? null }`,
    )
    const logs = await driver
      .manage()
      .logs()
      .get('browser')
      .then((entries) => entries.map((entry) => entry.message))
      .catch(() => ['(no console log)'])

    return `page: ${JSON.stringify(page)}\nconsole: ${JSON.stringify(logs)}`
  } catch (error) {
    return `page: not readable (${error.message})`
  }
}

export async function quitBrowser(driver) {
  if (driver) {
    await driver.quit().catch(() => {})
  }
}
