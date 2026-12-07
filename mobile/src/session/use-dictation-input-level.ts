import { useEffect, useMemo, useRef } from 'react'
import { addExpoTwoWayAudioEventListener } from '@orca/expo-two-way-audio'

/**
 * Turns the microphone's raw level (0–1 on a squared dB curve) into 0–1 for *this* voice and room: it learns the
 * noise floor (falls at once, rises ~7%/s) and the recent peak (jumps up, decays ~5%/s at the 15 Hz stream rate),
 * so normal speech uses the whole range instead of a sliver of it, and a long vowel is not taken for noise.
 */
export function createAdaptiveVoiceLevel(): (raw: number) => number {
  let noise = 0.05
  let peak = 0.3
  return (raw) => {
    noise = raw < noise ? raw : noise + (raw - noise) * 0.005
    peak = raw > peak ? raw : Math.max(noise + 0.12, peak * 0.9965)
    const span = Math.max(0.05, peak - noise)
    const value = Math.min(1, Math.max(0, (raw - noise) / span))
    // Lift quiet syllables so soft talking still moves the picture.
    return value ** 0.7
  }
}

export type VoiceLevelStream = { subscribe: (listener: (level: number) => void) => () => void }

// The native meter fires ~31 times a second; 15 readings a second (the loudest of each window) is smooth and
// leaves each animation time to run.
const STREAM_INTERVAL_MS = 66

/** The adaptive voice level as a stream of readings while `active`; the stream object itself never changes. */
export function useVoiceLevelStream(active: boolean): VoiceLevelStream {
  const listeners = useRef(new Set<(level: number) => void>()).current
  const stream = useMemo<VoiceLevelStream>(
    () => ({
      subscribe: (listener) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      }
    }),
    [listeners]
  )
  useEffect(() => {
    if (!active) {
      return
    }
    const adapt = createAdaptiveVoiceLevel()
    let loudest = 0
    let lastEmit = 0
    const sub = addExpoTwoWayAudioEventListener('onInputVolumeLevelData', (event) => {
      loudest = Math.max(loudest, event.data)
      const now = Date.now()
      if (now - lastEmit < STREAM_INTERVAL_MS) {
        return
      }
      lastEmit = now
      const level = adapt(loudest)
      loudest = 0
      for (const listener of listeners) {
        listener(level)
      }
    })
    return () => sub.remove()
  }, [active, listeners])
  return stream
}
