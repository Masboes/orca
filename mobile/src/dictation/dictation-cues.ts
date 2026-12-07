import { useEffect, useRef } from 'react'
import { playPCMData } from '@orca/expo-two-way-audio'
import { triggerMediumImpact, triggerSelection } from '../platform/haptics'
import { createStoredPreference } from '../storage/stored-preference'

// Off by default: a short tone and a buzz when the mic starts and stops, so you know without looking.
const cues = createStoredPreference('orca:dictation-cues', false, (raw) => raw === 'true')
export const useDictationCues = cues.use
export const loadDictationCues = cues.load
export const setDictationCues = cues.set

const SAMPLE_RATE = 16_000

/** 16-bit little-endian mono PCM of tones played one after another, with soft edges so they click, not pop. */
export function cueTone(notes: readonly { hz: number; ms: number }[], volume = 0.25): Uint8Array {
  const samples = notes.reduce((sum, note) => sum + Math.round((SAMPLE_RATE * note.ms) / 1000), 0)
  const pcm = new Uint8Array(samples * 2)
  const view = new DataView(pcm.buffer)
  let offset = 0
  for (const note of notes) {
    const count = Math.round((SAMPLE_RATE * note.ms) / 1000)
    const edge = Math.min(count / 2, SAMPLE_RATE * 0.006)
    for (let i = 0; i < count; i++) {
      const envelope = Math.min(1, i / edge, (count - i) / edge)
      const value = Math.sin((2 * Math.PI * note.hz * i) / SAMPLE_RATE) * envelope * volume
      view.setInt16((offset + i) * 2, Math.round(value * 32767), true)
    }
    offset += count
  }
  return pcm
}

const START_TONE = cueTone([
  { hz: 880, ms: 45 },
  { hz: 1320, ms: 60 }
])
const STOP_TONE = cueTone([
  { hz: 1320, ms: 45 },
  { hz: 880, ms: 60 }
])

/** Rising tone and a firm buzz when recording starts; falling tone and a light tick when it stops. */
export function useDictationCuePlayer(isRecording: boolean): void {
  const enabled = useDictationCues()
  const wasRecording = useRef(isRecording)
  useEffect(() => {
    if (wasRecording.current === isRecording) {
      return
    }
    wasRecording.current = isRecording
    if (!enabled) {
      return
    }
    if (isRecording) {
      triggerMediumImpact()
    } else {
      triggerSelection()
    }
    try {
      playPCMData(isRecording ? START_TONE : STOP_TONE)
    } catch {
      // The buzz alone still tells the user; a missing audio engine must not break dictation.
    }
  }, [enabled, isRecording])
}
