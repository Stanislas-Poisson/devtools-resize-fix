import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const windows = vi.hoisted(() => ({
  current: {} as Record<string, unknown>,
  updates: [] as Record<string, unknown>[],
}))

vi.mock('../../src/shared/browser', () => ({
  api: {
    windows: {
      get: (_id: number, _options: object, callback: (win: unknown) => void) =>
        callback(windows.current),
      update: (
        _id: number,
        info: Record<string, unknown>,
        callback: () => void,
      ) => {
        windows.updates.push(info)
        callback()
      },
    },
  },
}))

vi.mock('../../src/shared/log', () => ({ log: vi.fn() }))

const { windowNudge } = await import('../../src/shared/nudge')

describe('window nudge', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    windows.updates = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shrinks a normal window, then restores its width after the delay', () => {
    windows.current = {
      state: 'normal',
      width: 1000,
      height: 800,
      left: 10,
      top: 10,
    }

    windowNudge(1, { nudgePx: 3, restoreDelayMs: 150 })
    expect(windows.updates).toEqual([{ width: 997 }])
    vi.advanceTimersByTime(149)
    expect(windows.updates).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(windows.updates).toEqual([{ width: 997 }, { width: 1000 }])
  })

  it('pins the bounds in one call for a maximized window, then restores its state', () => {
    windows.current = {
      state: 'maximized',
      width: 1920,
      height: 1080,
      left: -8,
      top: -8,
    }

    windowNudge(1, { nudgePx: 5, restoreDelayMs: 100 })

    expect(windows.updates[0]).toEqual({
      state: 'normal',
      left: 0,
      top: 0,
      width: 1920,
      height: 1080,
    })

    expect(windows.updates[1]).toEqual({ width: 1915 })
    vi.advanceTimersByTime(100)

    expect(windows.updates.slice(2)).toEqual([
      { width: 1920 },
      { state: 'maximized' },
    ])
  })

  it('pins what the window has when its position or size is not told', () => {
    windows.current = { state: 'fullscreen' }

    windowNudge(1, { nudgePx: 5, restoreDelayMs: 100 })
    vi.advanceTimersByTime(100)

    expect(windows.updates[0]).toEqual({
      state: 'normal',
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    })
    expect(windows.updates.at(-1)).toEqual({ state: 'fullscreen' })
  })

  it('does not restore a state when the window did not tell its own', () => {
    windows.current = { state: undefined, width: 800, height: 600 }

    windowNudge(1, { nudgePx: 5, restoreDelayMs: 100 })
    vi.advanceTimersByTime(100)

    expect(windows.updates.at(-1)).toEqual({ width: 800 })
  })

  it('does nothing when the window is gone', () => {
    windows.current = undefined as never
    windowNudge(1, { nudgePx: 3, restoreDelayMs: 150 })
    expect(windows.updates).toEqual([])
  })
})
