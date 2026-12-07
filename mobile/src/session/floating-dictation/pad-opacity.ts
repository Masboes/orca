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
