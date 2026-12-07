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
const padGlass = createStoredPreference('orca:pad-glass', false, (raw) => raw === 'true')
// Disabled: Android's blur over the terminal WebView crashed the app when the pad opened (orca-26). The stored
// choice is ignored until a safe glass path exists.
const GLASS_AVAILABLE = false
export const usePadGlass = (): boolean => padGlass.use() && GLASS_AVAILABLE
export const loadPadGlass = padGlass.load
export const setPadGlass = padGlass.set
