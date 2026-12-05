import { LANGUAGE_CODES } from '../locales/languages'
import { THEME_CHOICES } from './themes'

// The look: the theme, the modes for people who cannot rely on colour or need more contrast, less movement, and the
// size and the spacing of the text. The page answers to them through attributes of the root element (appearance.ts).
// The vision modes change the colours of the messages and give them a sign: two colour-blind modes, and one for people
// who see no colour.
export const VISIONS = [
  'standard',
  'red-green',
  'blue-yellow',
  'monochrome',
] as const
// The contrast is apart from the vision, so that both can be chosen. "auto" follows the system (more contrast, forced colours).
export const CONTRASTS = ['auto', 'standard', 'high'] as const
// "auto" follows the system (reduced motion).
export const MOTIONS = ['auto', 'reduce'] as const
export const TEXT_SPACINGS = ['default', 'wide', 'wcag', 'widest'] as const
// The size of the text, in percent of the usual one.
export const TEXT_SCALES = [80, 90, 100, 110, 125, 150, 175, 200] as const

type Vision = (typeof VISIONS)[number]
type Contrast = (typeof CONTRASTS)[number]
type Motion = (typeof MOTIONS)[number]
type TextSpacing = (typeof TEXT_SPACINGS)[number]

// How far the window width moves (in pixels) and how long it waits before it comes back (in milliseconds).
export const NUDGE_PX = { min: 1, max: 50 } as const
export const RESTORE_DELAY_MS = { min: 10, max: 2000 } as const

export interface Settings {
  enabled: boolean
  // Whether the extension keeps its log (the Debug view).
  debugEnabled: boolean
  nudgePx: number
  restoreDelayMs: number
  locale: string
  // The id of a theme (src/shared/themes.ts), or "auto" to follow the system.
  theme: string
  vision: Vision
  contrast: Contrast
  motion: Motion
  textScale: number
  textSpacing: TextSpacing
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  debugEnabled: true,
  nudgePx: 3,
  restoreDelayMs: 150,
  locale: 'auto',
  theme: 'auto',
  vision: 'standard',
  contrast: 'auto',
  motion: 'auto',
  textScale: 100,
  textSpacing: 'default',
}

const booleanOr = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

const oneOf = <T>(list: readonly T[], value: unknown, fallback: T): T =>
  list.includes(value as T) ? (value as T) : fallback

// A number of the settings, whole and held between its bounds; anything else gives the default.
export function clampNumber(
  value: unknown,
  range: { min: number; max: number },
  fallback: number,
): number {
  const number = Number(value)

  if (value === '' || value === null || !Number.isFinite(number)) {
    return fallback
  }

  return Math.min(range.max, Math.max(range.min, Math.round(number)))
}

// A value read from the storage that is not one of the choices (an old version, a file edited by hand) gives the default.
export function normalizeSettings(raw: Partial<Settings>): Settings {
  return {
    enabled: booleanOr(raw.enabled, DEFAULT_SETTINGS.enabled),
    debugEnabled: booleanOr(raw.debugEnabled, DEFAULT_SETTINGS.debugEnabled),
    nudgePx: clampNumber(raw.nudgePx, NUDGE_PX, DEFAULT_SETTINGS.nudgePx),
    restoreDelayMs: clampNumber(
      raw.restoreDelayMs,
      RESTORE_DELAY_MS,
      DEFAULT_SETTINGS.restoreDelayMs,
    ),
    locale: oneOf(
      ['auto', ...LANGUAGE_CODES],
      raw.locale,
      DEFAULT_SETTINGS.locale,
    ),
    theme: oneOf(THEME_CHOICES, raw.theme, DEFAULT_SETTINGS.theme),
    vision: oneOf(VISIONS, raw.vision, DEFAULT_SETTINGS.vision),
    contrast: oneOf(CONTRASTS, raw.contrast, DEFAULT_SETTINGS.contrast),
    motion: oneOf(MOTIONS, raw.motion, DEFAULT_SETTINGS.motion),
    textScale: oneOf(TEXT_SCALES, raw.textScale, DEFAULT_SETTINGS.textScale),
    textSpacing: oneOf(
      TEXT_SPACINGS,
      raw.textSpacing,
      DEFAULT_SETTINGS.textSpacing,
    ),
  }
}
