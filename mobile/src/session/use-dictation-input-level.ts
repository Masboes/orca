import { useEffect, useMemo, useRef } from 'react'
import { addExpoTwoWayAudioEventListener } from '@orca/expo-two-way-audio'

/**
 * Turns the microphone's raw level (0–1 on a squared dB curve) into 0–1 for *this* voice and room: it learns the
 * noise floor (falls at once, rises slowly) and the recent peak (jumps up, decays ~5%/s), so normal speech uses
 * the whole range instead of a sliver of it.
 */
export function createAdaptiveVoiceLevel(): (raw: number) => number {
  let noise = 0.05
  let peak = 0.3
  return (raw) => {
    noise = raw < noise ? raw : noise + (raw - noise) * 0.02
    peak = raw > peak ? raw : Math.max(noise + 0.12, peak * 0.996)
    const span = Math.max(0.05, peak - noise)
    const value = Math.min(1, Math.max(0, (raw - noise) / span))
    // Lift quiet syllables so soft talking still moves the picture.
    return value ** 0.7
  }
}

export type VoiceLevelStream = { subscribe: (listener: (level: number) => void) => () => void }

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
    const sub = addExpoTwoWayAudioEventListener('onInputVolumeLevelData', (event) => {
      const level = adapt(event.data)
      for (const listener of listeners) {
        listener(level)
      }
    })
    return () => sub.remove()
  }, [active, listeners])
  return stream
}
