<p align="center">
  <img src="assets/banner.png" width="720" alt="DevTools Resize Fix: fixes the Chromium bug where docked DevTools breaks page layout after reload" />
</p>

# DevTools Resize Fix

**Fixes the Chromium bug where docked DevTools breaks page layout after reload.**

[![CI][ci-badge]][ci]
[![Release][release-badge]][releases]
[![License][license-badge]][license]
[![Manifest V3][mv3-badge]][manifest]

[![Chrome Web Store][chrome-badge]][chrome]
[![Edge Add-ons][edge-badge]][edge]

A tiny Chrome/Chromium extension that fixes an annoying, long-standing
Chromium bug: when DevTools is docked (bottom, side, or right) and you
reload the inspected page, the page's layout sometimes fails to reflow
to the correct viewport size. Content visually slides or gets clipped
under the docked panel until something forces an actual window resize.

This extension forces that resize automatically, invisibly, every time
the inspected tab navigates - so you never have to manually drag the
window or toggle DevTools off and on again to "unstick" the layout.

## Install

Install from the [Chrome Web Store][chrome] or [Microsoft Edge Add-ons][edge] (the badges above link there too).

Other ways (release zip, Opera, Brave, from source), the options, the debug page and how it works: see the [HOWTO](HOWTO.md).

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
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/projects/devtools-resize-fix.svg" width="416" alt="Statistics of devtools-resize-fix" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/devtools-resize-fix/activity.svg" width="416" alt="Activity of devtools-resize-fix" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/devtools-resize-fix/punch-card.svg" width="416" alt="Punch card of devtools-resize-fix" />
  <img src="https://raw.githubusercontent.com/Stanislas-Poisson/Stanislas-Poisson/main/assets/charts/projects/devtools-resize-fix/releases.svg" width="416" alt="Releases of devtools-resize-fix" />
</p>

</details>

## License

MIT - see [LICENSE](LICENSE).

<img src="https://avatars.githubusercontent.com/u/3681410" width="80" height="80" alt="Stanislas Poisson" />

### Stanislas Poisson - Zairakai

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
[license-badge]: https://img.shields.io/github/license/Stanislas-Poisson/devtools-resize-fix
[license]: LICENSE
[chrome-badge]: https://img.shields.io/chrome-web-store/v/dcpnklkeicghdphjbcbaccemjofdagli?logo=googlechrome
[chrome]: https://chromewebstore.google.com/detail/devtools-resize-fix/dcpnklkeicghdphjbcbaccemjofdagli
[edge]: https://microsoftedge.microsoft.com/addons/detail/devtools-resize-fix/opcklkbnnnbgigjnohplpkgccffankkk
[mv3-badge]: https://img.shields.io/badge/manifest-v3-4285F4?logo=googlechrome
[manifest]: manifests/base.json
[edge-badge]: https://img.shields.io/badge/edge%20add--ons-available-0078D7.svg?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU%2BTWljcm9zb2Z0IEVkZ2U8L3RpdGxlPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0yMS44NiAxNy44NnEuMTQgMCAuMjUuMTIuMS4xMy4xLjI1dC0uMTEuMzNsLS4zMi40Ni0uNDMuNTMtLjQ0LjVxLS4yMS4yNS0uMzguNDJsLS4yMi4yM3EtLjU4LjUzLTEuMzQgMS4wNC0uNzYuNTEtMS42LjkxLS44Ni40LTEuNzQuNjR0LTEuNjcuMjRxLS45IDAtMS42OS0uMjgtLjgtLjI4LTEuNDgtLjc4LS42OC0uNS0xLjIyLTEuMTctLjUzLS42Ni0uOTItMS40NC0uMzgtLjc3LS41OC0xLjYtLjItLjgzLS4yLTEuNjcgMC0xIC4zMi0xLjk2LjMzLS45Ny44Ny0xLjguMTQuOTUuNTUgMS43Ny40MS44MiAxLjAyIDEuNS42LjY4IDEuMzggMS4yMS43OC41NCAxLjY0LjkuODYuMzYgMS43Ny41Ni45Mi4yIDEuOC4yIDEuMTIgMCAyLjE4LS4yNCAxLjA2LS4yMyAyLjA2LS43MmwuMi0uMS4yLS4wNXptLTE1LjUtMS4yN3EwIDEuMS4yNyAyLjE1LjI3IDEuMDYuNzggMi4wMy41MS45NiAxLjI0IDEuNzcuNzQuODIgMS42NiAxLjQtMS40Ny0uMi0yLjgtLjc0LTEuMzMtLjU1LTIuNDgtMS4zNy0xLjE1LS44My0yLjA4LTEuOS0uOTItMS4wNy0xLjU4LTIuMzNULjM2IDE0Ljk0UTAgMTMuNTQgMCAxMi4wNnEwLS44MS4zMi0xLjQ5LjMxLS42OC44My0xLjIzLjUzLS41NSAxLjItLjk2LjY2LS40IDEuMzUtLjY2Ljc0LS4yNyAxLjUtLjM5Ljc4LS4xMiAxLjU1LS4xMi43IDAgMS40Mi4xLjcyLjEyIDEuNC4zNS42OC4yMyAxLjMyLjU3LjYzLjM1IDEuMTYuODMtLjM1IDAtLjcuMDctLjMzLjA3LS42NS4yM3YtLjAycS0uNjMuMjgtMS4yLjc0LS41Ny40Ni0xLjA1IDEuMDQtLjQ4LjU4LS44NyAxLjI2LS4zOC42Ny0uNjUgMS4zOS0uMjcuNzEtLjQyIDEuNDQtLjE1LjcyLS4xNSAxLjM4ek0xMS45Ni4wNnExLjcgMCAzLjMzLjM5IDEuNjMuMzggMy4wNyAxLjE1IDEuNDMuNzcgMi42MiAxLjkzIDEuMTggMS4xNiAxLjk4IDIuNy40OS45NC43NiAxLjk2LjI4IDEgLjI4IDIuMDggMCAuODktLjIzIDEuNy0uMjQuOC0uNjkgMS40OC0uNDUuNjgtMS4xIDEuMjItLjY0LjUzLTEuNDUuODgtLjU0LjI0LTEuMTEuMzYtLjU4LjEzLTEuMTYuMTMtLjQyIDAtLjk3LS4wMy0uNTQtLjAzLTEuMS0uMTItLjU1LS4xLTEuMDUtLjI4LS41LS4xOS0uODQtLjUtLjEyLS4wOS0uMjMtLjI0LS4xLS4xNi0uMS0uMzMgMC0uMTUuMTYtLjM1LjE2LS4yLjM1LS41LjItLjI4LjM2LS42OC4xNi0uNC4xNi0uOTUgMC0xLjA2LS40LTEuOTYtLjQtLjkxLTEuMDYtMS42NC0uNjYtLjc0LTEuNTItMS4yOC0uODYtLjU1LTEuNzktLjg5LS44NC0uMy0xLjcyLS40NC0uODctLjE0LTEuNzYtLjE0LTEuNTUgMC0zLjA2LjQ1VC45NCA3LjU1cS43MS0xLjc0IDEuODEtMy4xMyAxLjEtMS4zOCAyLjUyLTIuMzVRNi42OCAxLjEgOC4zNy41OHExLjctLjUyIDMuNTgtLjUyWiIvPjwvc3ZnPg%3D%3D
