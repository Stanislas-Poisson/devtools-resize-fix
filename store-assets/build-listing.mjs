// The images of the Chrome Web Store listing of DevTools Resize Fix.
//   screenshots 02-05: the real extension, captured in Chrome (the build of dist/chromium)
//   01, promo images: drawn here in HTML, with the colours and the icon of assets/banner.svg
// Run: node store-assets/build-listing.mjs (the extension must be built; the browser is headless)
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.dirname(new URL(import.meta.url).pathname)
const PROJECT = path.resolve(OUT, '..')
const RAW = path.join(OUT, 'raw')

fs.mkdirSync(RAW, { recursive: true })

const { launch, openPage, quitBrowser, waitFor, sleep } = await import(
  `${PROJECT}/tests/e2e/lib.mjs`
)

const ICON = `file://${PROJECT}/assets/icon.svg`
const FONT = "'DejaVu Sans', 'Verdana', sans-serif"

// The look of assets/banner.svg: a dark blue gradient, a soft light on top, white text. Square corners, no alpha.
const base = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0 }
  html, body { width: ${w}px; height: ${h}px; overflow: hidden }
  body { font-family: ${FONT}; color: #fff; position: relative;
    background: linear-gradient(135deg, #10245A, #08122F) }
  body::before { content: ''; position: absolute; left: 50%; top: 0; width: ${w * 1.4}px; height: ${h * 0.5}px;
    transform: translate(-50%, -62%); border-radius: 50%; background: rgba(255,255,255,.09) }
  .abs { position: absolute }
  .pill { display: inline-block; padding: 0 22px; height: 40px; line-height: 38px; border-radius: 20px;
    border: 2px solid rgba(255,255,255,.35); background: rgba(255,255,255,.18); font-size: 20px }
</style>${body}`

const small = base(
  440,
  280,
  `<img class="abs" src="${ICON}" width="120" height="120" style="left:36px;top:80px">
   <div class="abs" style="left:180px;top:84px;font-size:31px;font-weight:700;line-height:1.2">DevTools<br>Resize Fix</div>
   <div class="abs" style="left:180px;top:166px;font-size:14px;color:#D3DAEE;line-height:1.35">Docked DevTools<br>layout fix</div>`,
)

const marquee = base(
  1400,
  560,
  `<img class="abs" src="${ICON}" width="270" height="270" style="left:150px;top:115px">
   <div class="abs" style="left:510px;top:134px;font-size:68px;font-weight:700">DevTools Resize Fix</div>
   <div class="abs" style="left:514px;top:240px;width:760px;font-size:34px;line-height:1.4;color:#D3DAEE">
     Fixes the page layout left wrong after a reload while DevTools is docked, by nudging the window.</div>
   <div class="abs" style="left:514px;top:412px;display:flex;gap:16px">
     <span class="pill">DevTools</span><span class="pill">Chromium</span><span class="pill">Bug fix</span></div>`,
)

// The social preview of the GitHub repository: 2:1, the same design as the marquee.
const social = base(
  1280,
  640,
  `<img class="abs" src="${ICON}" width="240" height="240" style="left:110px;top:200px">
   <div class="abs" style="left:420px;top:190px;font-size:66px;font-weight:700">DevTools Resize Fix</div>
   <div class="abs" style="left:424px;top:290px;width:740px;font-size:32px;line-height:1.4;color:#D3DAEE">
     Fixes the page layout left wrong after a reload while DevTools is docked, by nudging the window.</div>
   <div class="abs" style="left:424px;top:468px;display:flex;gap:16px">
     <span class="pill">DevTools</span><span class="pill">Chromium</span><span class="pill">Bug fix</span></div>`,
)

// The before/after drawing: a window with a docked DevTools panel on the right.
const win = (state) => {
  const ok = state === 'after'

  return `<div style="position:relative;width:520px;height:380px;background:#F1F5F9;border-radius:6px;overflow:hidden">
    <div style="height:26px;background:#E2E8F0;padding:9px 0 0 10px;display:flex;gap:6px">
      <i style="width:9px;height:9px;border-radius:50%;background:#EF4444"></i>
      <i style="width:9px;height:9px;border-radius:50%;background:#F59E0B"></i>
      <i style="width:9px;height:9px;border-radius:50%;background:#22C55E"></i></div>
    <div style="position:absolute;left:0;top:26px;width:${ok ? 340 : 400}px;bottom:0;background:#fff;padding:14px 12px">
      ${[0, 1, 2, 3].map(() => `<div style="height:7px;background:#BFDBFE;margin-bottom:6px;border-radius:2px"></div>`).join('')}
      <div style="height:34px;background:#2563EB;margin-top:16px;border-radius:3px"></div></div>
    <div style="position:absolute;right:0;top:26px;width:180px;bottom:0;background:#1E293B;padding:14px 10px">
      ${[0, 1, 2, 3, 4].map(() => `<div style="height:5px;background:#475569;margin-bottom:6px;border-radius:2px"></div>`).join('')}</div>
    ${ok ? '' : `<div style="position:absolute;left:336px;top:26px;width:4px;bottom:0;background:repeating-linear-gradient(135deg,#DC2626 0 5px,transparent 5px 10px)"></div>`}
    <div style="position:absolute;right:10px;top:34px;width:28px;height:28px;border-radius:50%;background:${ok ? '#16A34A' : '#DC2626'};
      text-align:center;line-height:28px;font-weight:700;font-size:17px">${ok ? '&#10003;' : '!'}</div></div>`
}

const beforeAfter = base(
  1280,
  800,
  `<div class="abs" style="left:0;right:0;top:70px;text-align:center;font-size:56px;font-weight:700">DevTools Resize Fix</div>
   <div class="abs" style="left:0;right:0;top:148px;text-align:center;font-size:25px;color:#D3DAEE">
     Fixes page layout breaking under a docked DevTools panel after reload</div>
   <div class="abs" style="left:100px;top:250px"><div style="text-align:center;margin-bottom:16px">
     <span class="pill" style="background:#DC2626;border-color:#DC2626;font-weight:700;font-size:18px;height:36px;line-height:34px">BEFORE</span></div>${win('before')}</div>
   <div class="abs" style="left:660px;top:250px"><div style="text-align:center;margin-bottom:16px">
     <span class="pill" style="background:#16A34A;border-color:#16A34A;font-weight:700;font-size:18px;height:36px;line-height:34px">AFTER</span></div>${win('after')}</div>
   <div class="abs" style="left:0;right:0;top:722px;text-align:center;font-size:20px;color:#D3DAEE">
     Active only while DevTools is open. No host permissions, works on any site.</div>
   <div class="abs" style="right:24px;bottom:12px;font-size:13px;color:#8C9AC4">Illustration</div>`,
)

const { driver, base: ext } = await launch()
const view = (w, h, dsf = 1) =>
  driver.sendDevToolsCommand('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: dsf,
    mobile: false,
  })
const save = async (name) =>
  fs.writeFileSync(
    path.join(RAW, name),
    await driver.takeScreenshot(),
    'base64',
  )

try {
  // The drawn images.
  const drawn = [
    ['01-before-after.png', beforeAfter, 1280, 800],
    ['promo-small-440x280.png', small, 440, 280],
    ['promo-marquee-1400x560.png', marquee, 1400, 560],
    ['github_social_preview.png', social, 1280, 640],
  ]

  for (const [name, html, w, h] of drawn) {
    const file = path.join(RAW, name.replace('.png', '.html'))

    fs.writeFileSync(file, html)
    await view(w, h)
    await driver.get(`file://${file}`)
    await sleep(400)
    await save(name)
  }

  // The real pages: the settings are written, then the page is loaded.
  await openPage(driver, `${ext}options/index.html`, 'main h2')
  const set = (values) =>
    driver.executeAsyncScript(
      `const done = arguments[arguments.length - 1];
       chrome.storage.local.set(arguments[0], () => done(true));`,
      values,
    )
  const t0 = Date.now() - 9000
  const id = 1486
  const entries = [
    [0, 'devtools_page loaded'],
    [300, 'onNavigated fired'],
    [305, `nudge(${id}): state=normal`],
    [310, `nudge(${id}): width=1440 -> shrinking by 3px`],
    [340, `nudge(${id}): shrink applied, restoring in 150ms`],
    [500, `nudge(${id}): width restored`],
    [4200, 'onNavigated fired'],
    [4205, `nudge(${id}): state=normal`],
    [4210, `nudge(${id}): width=1440 -> shrinking by 3px`],
    [4240, `nudge(${id}): shrink applied, restoring in 150ms`],
    [4400, `nudge(${id}): width restored`],
  ].map(([dt, msg]) => ({ ts: t0 + dt, msg }))

  // A page of the extension is captured whole (its height is read, then the window takes it), then put in a slide
  // with what it is for: the same slide for every real page, so that the listing reads as one set.
  // What a picture does not set is the default, whatever the previous picture left in the storage.
  const LOOK = {
    vision: 'standard',
    contrast: 'auto',
    motion: 'auto',
    textScale: 100,
    textSpacing: 'default',
  }

  const fullPage = async (name, hash, values, width = 640) => {
    await driver.get(`${ext}options/index.html`)
    await set({ ...LOOK, ...values })
    await view(width, 1300, 1.5)
    await driver.get(`${ext}options/index.html${hash}`)

    await waitFor(
      async () =>
        await driver.executeScript(
          `return !!document.querySelector('main h2')`,
        ),
      { message: name },
    )

    await sleep(500)

    await driver.executeScript(`
      const style = document.createElement('style');
      style.textContent = '::-webkit-scrollbar { display: none }';
      document.head.append(style);
      window.scrollTo(0, 0);
    `)

    const height = await driver.executeScript(
      `return Math.ceil(document.querySelector('main').getBoundingClientRect().bottom + 40)`,
    )

    await view(width, height, 1.5)
    await sleep(300)
    await save(`page-${name}`)
  }

  const slideOf = async (
    name,
    hash,
    values,
    { title, text, points, width },
  ) => {
    await fullPage(name, hash, values, width)
    const html = base(
      1280,
      800,
      `<div class="abs" style="left:90px;top:0;bottom:0;width:530px;display:flex;flex-direction:column;justify-content:center">
         <div style="font-size:46px;font-weight:700;line-height:1.2">${title}</div>
         <div style="margin-top:22px;font-size:23px;line-height:1.45;color:#D3DAEE">${text}</div>
         <ul style="margin-top:34px;list-style:none;font-size:22px;line-height:1.25">
           ${points
             .map(
               (
                 t,
               ) => `<li style="margin-bottom:20px;padding-left:34px;position:relative">
               <span style="position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:#3B82F6"></span>${t}</li>`,
             )
             .join('')}</ul></div>
       <div class="abs" style="left:688px;top:0;width:502px;height:800px;display:flex;align-items:center;justify-content:center">
         <img src="file://${path.join(RAW, `page-${name}`)}" style="max-width:502px;max-height:760px;
           border-radius:8px;box-shadow:0 12px 40px rgba(0,0,0,.45)"></div>`,
    )
    const file = path.join(RAW, name.replace('.png', '.html'))

    fs.writeFileSync(file, html)
    await view(1280, 800)
    await driver.get(`file://${file}`)
    await sleep(500)
    await save(name)
  }

  await slideOf(
    '02-general.png',
    '#/',
    { theme: 'light', locale: 'auto', debugLog: [] },
    {
      title: 'Set it once, forget it',
      text: 'A few settings, all on one page.',
      points: [
        'Turn the fix on or off',
        'Choose the language, or follow the browser',
        'Nudge size and restore delay',
        'Back to the defaults in one click',
      ],
    },
  )

  await slideOf(
    '03-appearance.png',
    '#/appearance',
    // Values that are not the defaults, so that the preview shows what the choices do.
    {
      theme: 'light',
      locale: 'auto',
      vision: 'red-green',
      contrast: 'high',
      motion: 'reduce',
      textScale: 110,
      textSpacing: 'wide',
    },
    {
      width: 760,
      title: 'Made to be read your way',
      text: 'The pages of the extension follow your choices, and the preview shows them at once.',
      points: [
        'Light, dark, or follow the system',
        'Two colour-blind modes, and one without colour',
        'Standard or high contrast',
        'Reduced movement',
        'Text size and spacing',
      ],
    },
  )

  await slideOf(
    '04-arabic.png',
    '#/',
    { theme: 'light', locale: 'ar' },
    {
      title: 'In your language',
      text: 'It follows the language of your browser, or the one you choose.',
      points: [
        '129 languages',
        'Right-to-left languages included',
        'A translation that nobody checked is marked, with a link to report a mistake',
      ],
    },
  )

  await slideOf(
    '05-debug-log.png',
    '#/debug',
    { theme: 'dark', locale: 'auto', debugLog: entries },
    {
      title: 'Nothing hidden',
      text: 'A local log of what the extension does, to understand a problem and to report it.',
      points: [
        'Never holds a page address, title or content',
        'Stays on your device',
        'Turn it off, or clear it, at any time',
      ],
    },
  )

  // Back to the defaults.
  await driver.get(`${ext}options/index.html`)
  await set({ theme: 'auto', locale: 'auto', ...LOOK, debugLog: [] })
} finally {
  await quitBrowser(driver)
}

for (const name of fs.readdirSync(RAW)) {
  if (/^(0\d-|promo-|github_).*\.png$/.test(name)) {
    fs.copyFileSync(path.join(RAW, name), path.join(OUT, name))
  }
}

fs.rmSync(RAW, { recursive: true })
console.info('images in', OUT)
