import { createStoredPreference } from '../../storage/stored-preference'

/** How the pad shows your voice while recording. */
export const VOICE_LOOKS = ['equalizer', 'waveform', 'ripples'] as const
export type VoiceLook = (typeof VOICE_LOOKS)[number]
export const VOICE_LOOK_LABELS: Record<VoiceLook, string> = {
  equalizer: 'Bars',
  waveform: 'Wave',
  ripples: 'Ripples'
}

const voiceLook = createStoredPreference<VoiceLook>(
  'orca:dictation-voice-look',
  'equalizer',
  (raw) => VOICE_LOOKS.find((look) => look === raw)
)

export const useVoiceLook = voiceLook.use
export const loadVoiceLook = voiceLook.load
export const setVoiceLook = voiceLook.set
