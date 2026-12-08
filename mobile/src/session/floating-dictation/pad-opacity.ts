import { createStoredPreference } from '../../storage/stored-preference'

/** How solid the floating pad is drawn, so the terminal shows through it. */
export const PAD_OPACITY_CHOICES = [0.6, 0.8, 1] as const
export type PadOpacity = (typeof PAD_OPACITY_CHOICES)[number]

const padOpacity = createStoredPreference<PadOpacity>('orca:floating-pad-opacity', 1, (raw) =>
  PAD_OPACITY_CHOICES.find((choice) => String(choice) === raw)
)

export const usePadOpacity = padOpacity.use
export const loadPadOpacity = padOpacity.load
export const setPadOpacity = padOpacity.set

// Experiment, off by default: the pad's keys as frosted glass over the terminal.
const padGlass = createStoredPreference('orca:pad-glass-webview', false, (raw) => raw === 'true')
// The frosting is drawn by the terminal WebView itself (backdrop-filter). Android's view blur, tried first,
// crashed over the WebView (orca-26); a new key keeps that old "on" from returning by surprise.
export const usePadGlass = padGlass.use
export const loadPadGlass = padGlass.load
export const setPadGlass = padGlass.set

// The pad's right key: Tab (default; accepts a suggested message) or the old Hide key. While recording it is
// always Hide, whose long press discards the recording.
export const PAD_RIGHT_KEYS = ['tab', 'hide'] as const
export type PadRightKey = (typeof PAD_RIGHT_KEYS)[number]
const padRightKey = createStoredPreference<PadRightKey>('orca:pad-right-key', 'tab', (raw) =>
  PAD_RIGHT_KEYS.find((key) => key === raw)
)
export const usePadRightKey = padRightKey.use
export const loadPadRightKey = padRightKey.load
export const setPadRightKey = padRightKey.set

// How solid the pad is while the terminal scrolls (1 = no change), so it moves out of the way of what you read.
export const PAD_SCROLL_OPACITY_CHOICES = [0.25, 0.5, 1] as const
export type PadScrollOpacity = (typeof PAD_SCROLL_OPACITY_CHOICES)[number]
const padScrollOpacity = createStoredPreference<PadScrollOpacity>(
  'orca:pad-scroll-opacity',
  0.5,
  (raw) => PAD_SCROLL_OPACITY_CHOICES.find((choice) => String(choice) === raw)
)
export const usePadScrollOpacity = padScrollOpacity.use
export const loadPadScrollOpacity = padScrollOpacity.load
export const setPadScrollOpacity = padScrollOpacity.set
