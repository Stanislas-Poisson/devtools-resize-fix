import { DEFAULT_SETTINGS, normalizeSettings } from './settings'
import { read, write } from './storage'

// The log of the extension: the devtools page has no console that can be reached (Chromium shows it only as a frame
// inside the DevTools window, not as a target of its own), so what it does goes to the storage, and the options page
// shows it (the Debug view).
export interface LogEntry {
  ts: number
  msg: string
}

const LOG_MAX_ENTRIES = 100

// Reading, then writing, is a read-modify-write: two entries fired close together (which happens all the time here)
// can race, the second write overwriting the first before it lands. Chaining them one after the other loses none.
let queue: Promise<void> = Promise.resolve()

// Nothing is written when the log is turned off in the settings; what was logged before stays until it is cleared.
export function log(msg: string): void {
  queue = queue.then(async () => {
    const settings = normalizeSettings(await read(DEFAULT_SETTINGS))

    if (!settings.debugEnabled) {
      return
    }

    const { debugLog } = await read<{ debugLog: LogEntry[] }>({ debugLog: [] })

    debugLog.push({ ts: Date.now(), msg })

    if (debugLog.length > LOG_MAX_ENTRIES) {
      debugLog.splice(0, debugLog.length - LOG_MAX_ENTRIES)
    }

    await write({ debugLog })
  })
}
