import { useEffect, useRef, useState } from 'react'
import { addExpoTwoWayAudioEventListener } from '@orca/expo-two-way-audio'

// The native level is 0–1 on a squared dB curve; speech sits roughly here, so stretch it to fill the bars.
const SPEECH_FLOOR = 0.12
const SPEECH_CEILING = 0.7
const FRAME_MS = 80

/** The microphone's input level (0–1) while active, smoothed and updated at most every 80 ms. */
export function useDictationInputLevel(active: boolean): number {
  const [level, setLevel] = useState(0)
  const smoothed = useRef(0)
  const lastPublished = useRef(0)

  useEffect(() => {
    if (!active) {
      smoothed.current = 0
      setLevel(0)
      return
    }
    const sub = addExpoTwoWayAudioEventListener('onInputVolumeLevelData', (event) => {
      const raw = Math.min(
        1,
        Math.max(0, (event.data - SPEECH_FLOOR) / (SPEECH_CEILING - SPEECH_FLOOR))
      )
      // Fast attack, slow release, so bars jump with a syllable and fall back gently.
      smoothed.current = raw > smoothed.current ? raw : smoothed.current * 0.8 + raw * 0.2
      const now = Date.now()
      if (now - lastPublished.current >= FRAME_MS) {
        lastPublished.current = now
        setLevel(smoothed.current)
      }
    })
    return () => sub.remove()
  }, [active])

  return level
}
