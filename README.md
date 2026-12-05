<p align="center">
  <img src="assets/banner.png" width="720" alt="DevTools Resize Fix: fixes the Chromium bug where docked DevTools breaks page layout after reload" />
</p>

# DevTools Resize Fix

**Fixes the Chromium bug where docked DevTools breaks page layout after reload.**

[![CI][ci-badge]][ci]
[![Release][release-badge]][releases]
[![Chrome Web Store][store-badge]][store]
[![Manifest V3][mv3-badge]][manifest]
[![License][license-badge]][license]

A tiny Chrome/Chromium extension that fixes an annoying, long-standing
Chromium bug: when DevTools is docked (bottom, side, or right) and you
reload the inspected page, the page's layout sometimes fails to reflow
to the correct viewport size. Content visually slides or gets clipped
under the docked panel until something forces an actual window resize.

This extension forces that resize automatically, invisibly, every time
the inspected tab navigates - so you never have to manually drag the
window or toggle DevTools off and on again to "unstick" the layout.

## Install

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/devtools-resize-fix/dcpnklkeicghdphjbcbaccemjofdagli) (the badge above links there too).

Other ways (release zip, Edge, Opera, Brave, from source), the options, the debug page and how it works: see the [HOWTO](HOWTO.md).

## Develop

Built with Vite, Vue and TypeScript, from the [extension template](https://gitlab.com/zairakai/templates/extension).
Everything runs in the Node image through `make`; the [HOWTO](HOWTO.md) says how to build, check and test it.

| Folder | What is in it |
| :--- | :--- |
| `src/devtools` | The page that DevTools loads: the fix itself (`shared/nudge.ts`). |
| `src/options` | The options page, in Vue: the settings, the appearance, the debug log. |
| `src/shared`, `src/stores` | The settings, the log, the storage and the translations. |
| `src/locales` | The texts of the interface, one nested file per language (`en.json`), and the list of the languages. The build writes `locales/` for the pages and `_locales/` for the browser. A language is a file and a line: see the [HOWTO](HOWTO.md#add-a-language). |
| `tests` | `unit` (Vitest) and `e2e` (a real browser, with DevTools open, and axe). |

## Statistics

<details>
<summary>Show the statistics</summary>

<p>
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/projects/devtools-resize-fix.svg" width="420" alt="Statistics of devtools-resize-fix" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/devtools-resize-fix/activity.svg" width="420" alt="Activity of devtools-resize-fix" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/devtools-resize-fix/punch-card.svg" width="420" alt="Punch card of devtools-resize-fix" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/devtools-resize-fix/releases.svg" width="420" alt="Releases of devtools-resize-fix" />
</p>

</details>

## License

MIT - see [LICENSE](LICENSE).

<img src="https://avatars.githubusercontent.com/u/3681410" width="80" height="80" alt="Stanislas Poisson" />

### Stanislas Poisson - Zairakai

<!-- Drafted by Claude at Stanislas's request - edit freely, it's a guess, not a bio. -->
*Software developer who occasionally gets annoyed enough at a bug to fix
it and ship the fix as a tiny open-source tool - this extension being a
good example. Also streams on Twitch as **Zairakai**, mixing code and
games with the chat.*

[![GitHub](https://img.shields.io/badge/GitHub-Stanislas--Poisson-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Stanislas-Poisson)
[![GitLab](https://img.shields.io/badge/GitLab-Stanislas--Poisson-FC6D26?style=flat-square&logo=gitlab&logoColor=white)](https://gitlab.com/Stanislas-Poisson)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-stanislasp-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/stanislasp/)
[![Twitch](https://img.shields.io/badge/Twitch-zairakai-9146FF?style=flat-square&logo=twitch&logoColor=white)](https://twitch.tv/zairakai)
[![Linktree](https://img.shields.io/badge/Linktree-Zairakai-43E55E?style=flat-square&logo=linktree&logoColor=white)](https://linktr.ee/Zairakai)
[![Support the stream](https://img.shields.io/badge/Support-the_stream-FF5A5F?style=flat-square)](https://pots.lydia.me/collect/pots?id=18363-dons-stream)

<!-- Badges -->

[ci-badge]: https://github.com/Stanislas-Poisson/devtools-resize-fix/actions/workflows/ci.yml/badge.svg
[ci]: https://github.com/Stanislas-Poisson/devtools-resize-fix/actions/workflows/ci.yml
[release-badge]: https://img.shields.io/github/v/release/Stanislas-Poisson/devtools-resize-fix
[releases]: https://github.com/Stanislas-Poisson/devtools-resize-fix/releases
[store-badge]: https://img.shields.io/chrome-web-store/v/dcpnklkeicghdphjbcbaccemjofdagli?logo=googlechrome&logoColor=white
[store]: https://chromewebstore.google.com/detail/devtools-resize-fix/dcpnklkeicghdphjbcbaccemjofdagli
[mv3-badge]: https://img.shields.io/badge/manifest-v3-4285F4?logo=googlechrome&logoColor=white
[manifest]: manifests/base.json
[license-badge]: https://img.shields.io/github/license/Stanislas-Poisson/devtools-resize-fix
[license]: LICENSE
