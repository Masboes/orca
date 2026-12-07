import { createStoredPreference } from '../../storage/stored-preference'
import type { FluidPalette } from './fluid-orb'

/** How the pad shows your voice while recording. */
export const VOICE_LOOKS = [
  'mist',
  'mono',
  'ink',
  'fluid',
  'subtle',
  'equalizer',
  'ripples'
] as const
export type VoiceLook = (typeof VOICE_LOOKS)[number]
export const VOICE_LOOK_LABELS: Record<VoiceLook, string> = {
  mist: 'Mist',
  mono: 'Mono',
  ink: 'Ink',
  fluid: 'Fluid',
  subtle: 'Subtle',
  equalizer: 'Bars',
  ripples: 'Ripples'
}

const voiceLook = createStoredPreference<VoiceLook>('orca:dictation-voice-look', 'mist', (raw) =>
  VOICE_LOOKS.find((look) => look === raw)
)

/** The liquid looks render inside the mic button; this maps each to its palette. */
export const FLUID_LOOK_PALETTES: Partial<Record<VoiceLook, FluidPalette>> = {
  mist: 'mist',
  mono: 'mono',
  ink: 'ink',
  fluid: 'vivid'
}

export const useVoiceLook = voiceLook.use
export const loadVoiceLook = voiceLook.load
export const setVoiceLook = voiceLook.set

// Off by default: the elapsed time while talking, above the pad.
const talkTimer = createStoredPreference(
  'orca:dictation-talk-timer',
  false,
  (raw) => raw === 'true'
)
export const useTalkTimerShown = talkTimer.use
export const loadTalkTimerShown = talkTimer.load
export const setTalkTimerShown = talkTimer.set
