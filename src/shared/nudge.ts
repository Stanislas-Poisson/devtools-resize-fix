import { api } from './browser'
import { log } from './log'
import type { Settings } from './settings'

type NudgeSettings = Pick<Settings, 'nudgePx' | 'restoreDelayMs'>

// The window gets narrower, then comes back after a moment: that is what makes Chromium compute the layout again.
function shrinkAndRestoreWidth(
  windowId: number,
  originalWidth: number,
  restoreState: chrome.windows.Window['state'] | null,
  settings: NudgeSettings,
): void {
  log(
    `nudge(${String(windowId)}): width=${String(originalWidth)} -> shrinking by ${String(settings.nudgePx)}px`,
  )

  api.windows.update(
    windowId,
    { width: originalWidth - settings.nudgePx },
    () => {
      log(
        `nudge(${String(windowId)}): shrink applied, restoring in ${String(settings.restoreDelayMs)}ms`,
      )

      setTimeout(() => {
        api.windows.update(windowId, { width: originalWidth }, () => {
          log(`nudge(${String(windowId)}): width restored`)

          if (!restoreState) {
            return
          }

          api.windows.update(windowId, { state: restoreState }, () => {
            log(`nudge(${String(windowId)}): state restored to ${restoreState}`)
          })
        })
      }, settings.restoreDelayMs)
    },
  )
}

export function windowNudge(windowId: number, settings: NudgeSettings): void {
  api.windows.get(windowId, {}, (win) => {
    if (!win) {
      log(`nudge(${String(windowId)}): window not found`)

      return
    }

    if (win.state === 'normal') {
      log(`nudge(${String(windowId)}): state=normal`)
      shrinkAndRestoreWidth(windowId, win.width ?? 0, null, settings)

      return
    }

    // A maximized/fullscreen window can't be resized directly. Dropping to "normal" without pinning bounds lets
    // Chromium snap back to whatever smaller size the window had before it was maximized - that jump (not the nudge
    // itself) is what reads as violent, so state and bounds are set together in one call. Restoring the real
    // `restoreState` afterwards is NOT cosmetic: leaving the window stuck in "normal" made every following
    // navigation take the plain width-only path above instead of a full round trip through the window manager -
    // which is the part that actually forces Chromium to relayout reliably. Confirmed by testing: dropping this step
    // broke the fix from the second navigation onward.
    const bounds = {
      state: 'normal' as const,
      left: Math.max(0, win.left ?? 0),
      top: Math.max(0, win.top ?? 0),
      width: win.width ?? 0,
      height: win.height ?? 0,
    }
    const restoreState = win.state ?? null

    log(
      `nudge(${String(windowId)}): state=${String(restoreState)}, pinning bounds ${JSON.stringify(bounds)} in one call`,
    )

    api.windows.update(windowId, bounds, () => {
      shrinkAndRestoreWidth(windowId, bounds.width, restoreState, settings)
    })
  })
}
