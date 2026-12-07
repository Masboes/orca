import { createStoredPreference } from '../../storage/stored-preference'

/** How solid the floating pad is drawn, so the terminal shows through it. */
export const PAD_OPACITY_CHOICES = [0.6, 0.8, 1] as const
export type PadOpacity = (typeof PAD_OPACITY_CHOICES)[number]

const padOpacity = createStoredPreference<PadOpacity>('orca:floating-pad-opacity', 0.8, (raw) =>
  PAD_OPACITY_CHOICES.find((choice) => String(choice) === raw)
)

export const usePadOpacity = padOpacity.use
export const loadPadOpacity = padOpacity.load
export const setPadOpacity = padOpacity.set
