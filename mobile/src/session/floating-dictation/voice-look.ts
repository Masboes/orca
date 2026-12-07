import { createStoredPreference } from '../../storage/stored-preference'

/** How the pad shows your voice while recording. */
export const VOICE_LOOKS = ['fluid', 'subtle', 'equalizer', 'ripples'] as const
export type VoiceLook = (typeof VOICE_LOOKS)[number]
export const VOICE_LOOK_LABELS: Record<VoiceLook, string> = {
  fluid: 'Fluid',
  subtle: 'Subtle',
  equalizer: 'Bars',
  ripples: 'Ripples'
}

const voiceLook = createStoredPreference<VoiceLook>('orca:dictation-voice-look', 'fluid', (raw) =>
  VOICE_LOOKS.find((look) => look === raw)
)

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
