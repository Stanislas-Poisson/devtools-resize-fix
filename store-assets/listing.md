# Chrome Web Store listing

The texts of the listing of DevTools Resize Fix, as they are entered in the Chrome Web Store dashboard
(Package, Store listing, Privacy, Distribution, Test instructions). They are the source: the dashboard follows this
file, not the other way round. The images are built by `build-listing.mjs` and the checks of the texts are in the
HOWTO.

The title and the summary are not typed in the dashboard: they come from the package (`ext.name` and
`ext.description` of each language in `src/locales`, shown by the store in the language of the visitor).

## Store listing

| Field | Value |
| :--- | :--- |
| Title (from the package) | DevTools Resize Fix |
| Summary (from the package, 132 characters at most) | Fixes the Chromium bug where docked DevTools breaks page layout after reload. Active only while DevTools is open. |
| Category | Developer Tools |
| Language | English |
| Official URL | none |
| Home page URL | <https://github.com/Stanislas-Poisson/devtools-resize-fix> |
| Support URL | <https://github.com/Stanislas-Poisson/devtools-resize-fix/issues> |

### Description

```text
DevTools Resize Fix solves an annoying, long-standing Chromium bug: when DevTools is docked (bottom, side, or right) and you reload the page you're inspecting, the page layout sometimes fails to reflow to the correct viewport size. Content visually slides, overlaps, or gets clipped under the docked panel - until something forces an actual window resize to "unstick" it.

This extension does that automatically, invisibly, every time you reload.

HOW IT WORKS
The extension is only active while DevTools is open on a tab - it is not a background script watching your browsing. On every navigation of the inspected tab, it nudges the browser window's width by a few pixels and back a short delay later. That's enough to force Chromium to recompute the layout; the nudge itself is close to imperceptible. Both values (the size of the nudge and the delay) can be changed on the options page, since the right numbers depend a bit on your OS and machine. The fix can also be turned off there without removing the extension.

If your browser window is maximized, it can't be resized directly, so the extension briefly restores it to normal size and re-maximizes it instead. This is slightly more noticeable than the plain nudge on non-maximized windows.

THE OPTIONS PAGE
- Language: 129 languages, chosen on the page or following your browser, and switched without a reload. English and French were checked by a person who speaks them; the other languages were translated by an AI, and the page says so, with a link to report or fix a mistake.
- Appearance, made for people who see or read in their own way: light, dark or the system theme; modes for red-green, blue-yellow and no colour vision; higher contrast; reduced movement; text size from 80% to 200%; text spacing up to the WCAG 1.4.12 minimum and beyond.
- A debug log of what the extension does, kept on your device and shown live in the options page. A switch turns it off and a button clears it.

WHY IT ASKS FOR SO FEW PERMISSIONS
DevTools Resize Fix never reads, modifies, or has access to the content of any page you visit. It only needs:
- "tabs" - to find which browser window the inspected tab belongs to.
- "windows" - to trigger the resize nudge on that window.
- "storage" - to remember your settings and to keep the debug log, entirely on your device.

There is no host permission for any website, because the extension doesn't need to see page content to do its job. It works identically on every site.

WHO THIS IS FOR
Anyone who works with DevTools docked all day - frontend developers, QA engineers, designers doing pixel-level review - and is tired of the page looking broken after every reload until you jiggle the window by hand.

OPEN SOURCE
Full source code on GitHub, MIT licensed. Bug reports, translations and contributions welcome - especially confirmation of whether this issue also affects other Chromium-based browsers or Firefox.
https://github.com/Stanislas-Poisson/devtools-resize-fix

LIMITATIONS
- On maximized windows, the fix flickers through a restore/maximize cycle instead of a subtle nudge.
- The fix runs on every reload while DevTools is open, whether it is docked or floating in its own window. When floating, the nudge is harmless but unnecessary (there is no public API to detect the dock state).
```

## Privacy

### Single purpose

```text
Fixes a Chromium layout bug: forces a tiny, invisible window resize so the inspected page correctly reflows after being reloaded with DevTools docked. This is its only function.
```

### Permission justifications

Each text is 1000 characters at most.

#### `tabs`

```text
Used to read the parent window id of the currently inspected tab (chrome.tabs.get), so the extension knows which browser window to resize. No tab URL, title, or page content is read, stored, or transmitted.
```

#### `windows`

```text
Used to resize the browser window that holds the inspected tab (chrome.windows.get and chrome.windows.update): its width is reduced by a few pixels and restored a moment later, which forces Chromium to compute the layout again. A maximized or full-screen window is restored to normal size first and put back to its state after. No other window property is used, and nothing about the windows is stored or transmitted.
```

#### `storage`

```text
Used to persist the extension's own settings, set by the user on its options page: whether the fix is enabled, the nudge size in pixels, the restore delay in milliseconds, the language and the appearance (theme, colour vision, contrast, motion, text size and spacing). A small local log of the internal resize operations is kept too (window IDs, dimensions, timing only - no page content, no URLs), because devtools_page scripts have no console reachable through normal DevTools inspection; the user can turn it off or clear it on the options page. Everything lives in chrome.storage.local, never synced or transmitted anywhere.
```

### Data usage

None of the data categories is collected (personally identifiable information, health, financial and payment, authentication, personal communications, location, web history, user activity, website content).

The three disclosures are checked:

- the data of the users is not sold or transferred to third parties outside of the approved use cases;
- it is not used or transferred for purposes unrelated to the core functionality of the item;
- it is not used or transferred to determine creditworthiness or for lending purposes.

Privacy policy URL: <https://github.com/Stanislas-Poisson/devtools-resize-fix/blob/main/PRIVACY.md>

## Distribution

| Field | Value |
| :--- | :--- |
| Payments | Free of charge, no in-app purchases |
| Visibility | Public |
| Regions | All regions |

## Test instructions

Optional, shown only to the reviewers of the store. No credentials: the username and the password are left empty.
The text is 500 characters at most.

```text
No login, account, or configuration is required. To verify: open DevTools (F12), dock it to the bottom or a side, open any website, then reload the page. The extension runs only while DevTools is open on that tab and invisibly nudges the window width, so Chromium reflows the layout. To see it work: open the options page (right-click the extension icon, Options), go to the "Debug log" section (recording is on by default), then reload the inspected page: every resize cycle is listed live.
```

## Verified uploads (signed CRX)

The dashboard can require that every update is signed with a key of the maintainer
([Protect your package updates](https://developer.chrome.com/docs/webstore/update#protect-package-updates)).
The steps are in the HOWTO ([signed uploads](../HOWTO.md#signed-uploads)); the release attaches the signed CRX. The private key is never in this repository.
