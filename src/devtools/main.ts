// The fix: on every navigation of the inspected tab, nudge the width of the window and put it back. It only runs while
// DevTools is open for the tab (HOWTO.md#how-it-works).
import { api } from '../shared/browser'
import { log } from '../shared/log'
import { windowNudge } from '../shared/nudge'
import { DEFAULT_SETTINGS, normalizeSettings } from '../shared/settings'
import { read } from '../shared/storage'

api.devtools.network.onNavigated.addListener(() => {
  log('onNavigated fired')

  void read(DEFAULT_SETTINGS).then((stored) => {
    const settings = normalizeSettings(stored)

    if (!settings.enabled) {
      log('onNavigated: disabled in options, skipping nudge')

      return
    }

    api.tabs.get(api.devtools.inspectedWindow.tabId, (tab) => {
      if (!tab?.windowId) {
        log('onNavigated: no tab or windowId, skipping nudge')

        return
      }

      windowNudge(tab.windowId, settings)
    })
  })
})

log('devtools_page loaded')
