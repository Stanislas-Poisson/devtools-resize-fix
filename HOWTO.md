# HOWTO

Installation, options, debugging and internals of DevTools Resize Fix. The overview is in the [README](README.md).

## Install

The simple way is the [Chrome Web Store](https://chromewebstore.google.com/detail/devtools-resize-fix/dcpnklkeicghdphjbcbaccemjofdagli). The other ways are below.

### Manually, from a release zip

1. Download the latest `devtools-resize-fix-X.Y.Z-chromium.zip` from the
   [Releases](../../releases) page and unzip it somewhere permanent.
2. Go to `chrome://extensions`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder.

### Microsoft Edge, Opera, Brave (Chromium)

They are Chromium browsers, so the same zip runs as it is. The bug was seen in
Opera GX and was not seen in Edge, where the extension may not be needed; Brave
was not tested. Open `edge://extensions`, `opera://extensions` or
`brave://extensions`, enable **Developer mode** and use **Load unpacked** on the
unzipped release. The extension asks for no permission
that these browsers do not know (`tabs`, `windows`, `storage`, `devtools_page`).

### From source

```sh
git clone https://github.com/Stanislas-Poisson/devtools-resize-fix.git
cd devtools-resize-fix
npm install   # the dependencies, and the Makefile
make build
```

Then follow the "Load unpacked" steps above, pointing at the `dist/chromium` folder.

## Options

Open the options from the extensions puzzle-piece icon in the toolbar → find **DevTools Resize
Fix** → right-click → **Options**, to adjust (a number is saved when you leave its field, and held between its limits):

- **Enabled** - turn the fix off without removing the extension.
- **Nudge size (px)** - how far the window shrinks and restores. Too
  small and some systems silently ignore it.
- **Restore delay (ms)** - time between the shrink and the restore. Too
  short and the two changes can get coalesced into a no-op.

The **Appearance** view of the same page sets the theme, the colour vision (two colour-blind modes and one
without colour), the contrast, the movement and the size and spacing of the text.

<img src="store-assets/02-general.png" alt="Options page screenshot" width="640" />

## Languages

The **Language** setting of the options page changes the language of the extension. By default it follows the browser:
the closest language to the one of the browser is used (`fr-CA` gives `fr`, then the base language), and English when
the extension has none of them. The page follows the choice, including the direction of the text for the languages that
are written from right to left.

Only English and French were checked by a person who speaks them. The other languages were translated by an AI: when
one of them is in use, the options page says so, with a link to report a mistake and a link to fix it in the file of the
language.

The texts are one nested file for each language, `src/locales/<code>.json`, with the texts grouped by page
(`{ "about": { "links": "Links" } }`, read as `t('about.links')`). The build writes them twice: `locales/<code>.json` for
the pages, and `_locales/<code>/messages.json` for the browser ([chrome.i18n](https://developer.chrome.com/docs/extensions/reference/api/i18n)),
with only the texts that the manifest names and `"default_locale": "en"`. The name and the description of the extension are
texts too (`ext.name` and `ext.description`, written `__MSG_ext_name__` and `__MSG_ext_description__` in the manifest), so
the store shows them in the language of the person. Every language has a description, translated by an AI like the rest
(132 characters at most, which is what a store allows).
The pages read the texts with `t('name')` (`src/shared/i18n.ts`), which is [`@zairakai/js-i18n`](https://www.npmjs.com/package/@zairakai/js-i18n)
over these files: `:name` for a replacement, `{0} none | {1} one | [2,*] :count` for a count, and a text that a language lacks
is shown in English.

## Limitations

- Maximized windows flicker through a brief `normal`/`maximized` cycle
  instead of the subtler plain nudge (see [How it works](#how-it-works)).
- The fix runs on every navigation while DevTools is open, whether
  DevTools is actually docked or undocked (floating in its own window).
  When undocked, the nudge is harmless but unnecessary - there is no
  public Chrome API to detect dock state from an extension.
- The bug was seen in Chrome and Opera GX. It was not seen in Edge or Firefox,
  so the extension is not published for them: Edge users can install it from
  the Chrome Web Store. Open an issue if you can reproduce the bug there.

## Debugging

`devtools_page` scripts have no console reachable through normal
DevTools inspection, so the extension logs its own operations to
`chrome.storage.local` instead. The **Debug log** view of the options page (a plain page, no special
DevTools gymnastics needed) shows what it's doing in real time. The log is on by default; the switch at the top of
the view turns it off, and nothing is recorded until it is turned on again.

<img src="store-assets/05-debug-log.png" alt="Debug log page screenshot" width="640" />

## How it works

The extension only runs while DevTools is actually open on a tab (via
Chrome's `devtools_page` API - it is not a background script watching
every tab). On every navigation of the inspected tab, it nudges the
browser window's width by a few pixels and back a short delay later.
That's enough to force Chromium to recompute layout; the nudge itself is
close to imperceptible. Both the nudge size and the delay are
configurable (see [Options](#options)) - the right values depend a bit
on your OS and machine, since it's ultimately about winning a race
against Chromium's own resize/layout timing.

If the window is maximized, it can't be resized directly, so the
extension pins its bounds and briefly drops it to `normal` and back
instead of letting it snap through its pre-maximize size - still more
noticeable than the plain nudge on a `normal` window (see
[Limitations](#limitations)).

No `host_permissions` are requested: the extension never reads or
touches page content on any site, so it works everywhere, and Chrome
doesn't need to warn you about "reading your data on all websites".

## Work on it

Everything goes through `make` and the Node image (`make help` lists the targets).

| Command | What it does |
| :--- | :--- |
| `make build` | Builds the extension in `dist/chromium`, to load unpacked. |
| `make quality`, `make typecheck` | ESLint, Prettier, Stylelint, markdownlint, Knip, and the types. |
| `make test` | The unit tests (Vitest). |
| `xvfb-run -a make e2e` | The extension in a real browser, with DevTools open on a page, and the accessibility checks (axe). |

`BROWSER=edge` runs the tests in Edge (`chrome` is the default). DevTools only opens in a browser with a window, so the
tests run under a virtual screen (`xvfb-run`). The layout bug itself is not tested: it does not show up in a browser
on a virtual screen. The reading order, the sense of a text and a screen reader are checked by hand, as the
[accessibility standard of the handbook](https://gitlab.com/zairakai/handbook/-/blob/main/standards/accessibility.md) asks.

### The tests in CI

The CI (`.github/workflows/ci.yml`) runs `npm run e2e` in Chrome and in Edge, which run the same `chromium` build, the
two browsers that `browsers.json` supports. A browser is added to the list of the CI file with `browsers.json`, not
before: the tests of a browser that the extension does not claim would only test another one. The tests run under
`xvfb-run`, as above.

Since Chrome 137, the Chrome of a machine ignores `--load-extension`, which the tests use to load the build: the extension
is then blocked (`ERR_BLOCKED_BY_CLIENT`). The tests need Chrome for Testing. Selenium Manager downloads it when no Chrome
is installed, as on a machine like yours; on the runner, which has Chrome, the CI downloads it and gives its path in
`CHROME_BINARY`, which the tests use when it is set.

### Add a language

Two things, nothing else:

1. a file in `src/locales`, named with the code of the language (copy the one of `en`, for example `pt_BR.json`);
2. a line in `src/locales/languages.ts`: the code, the name of the language in its own language, the direction (`ltr` or
   `rtl`) and `reviewed` (`false` until a person who speaks the language has checked the texts).

The build checks the languages and stops on a text that `en` does not have, on a text that nothing uses, on a
file that is not in the list (or the opposite), and on a name with a character that is not allowed. A language that lacks
messages is a warning: they are shown in English. The links of the notice of a language that nobody checked use the form
`.github/ISSUE_TEMPLATE/translation.yml` and the file of the language on GitHub.

## Release

The CI builds, checks, tests, and only then makes the zip. A tag `X.Y.Z` on `main` makes the release with the zip and its
checksum.

### Signed uploads

The Chrome Web Store can require that every update is signed with a key of the maintainer
([Protect your package updates](https://developer.chrome.com/docs/webstore/update#protect-package-updates)): a stolen
developer account is then not enough to publish. The store gets the public key and takes a CRX file signed with the
private one, not a zip. The release makes that CRX from the chromium zip when the secret `CRX_PRIVATE_KEY` is set on the
repository, and attaches it to the release, with its checksum. The upload to the store stays a manual step: the CRX of the
release, in the dashboard (Package, Upload new package).

The private key is never in this repository, in the Google account, or in a command line. One key for each extension.
The file on the machine is only a passage: it is read once to set the secret of the repository and to make the encrypted
copy, then destroyed.

```bash
# 1. The key, in a folder that only you can read
(umask 077; mkdir -p ~/.config/crx-keys)
(umask 077; openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out ~/.config/crx-keys/devtools-resize-fix.pem)

# 2. The public key, to paste in the dashboard (Package, Verified uploads)
openssl rsa -in ~/.config/crx-keys/devtools-resize-fix.pem -pubout

# 3. The secret of the repository, read from the file: the value is not on the command line
bash -ic 'ghp secret set CRX_PRIVATE_KEY --repo Stanislas-Poisson/devtools-resize-fix < ~/.config/crx-keys/devtools-resize-fix.pem'

# 4. The encrypted copy in kb-secrets, checked, and the file on the machine destroyed (make encrypt shreds it)
cd ~/code/kb-secrets
make encrypt SRC=$HOME/.config/crx-keys/devtools-resize-fix.pem NAME=Cles_CRX/devtools-resize-fix
make decrypt Cles_CRX/devtools-resize-fix | openssl rsa -noout -check
```

A lost key means a request to the support of the store, which can take up to a week.

## Rebuilding the icons

Icons are generated deterministically with Pillow, no external assets, into `public/icons`:

```sh
python3 tools/generate-icons.py
```
