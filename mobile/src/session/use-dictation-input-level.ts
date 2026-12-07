import { useEffect, useRef } from 'react'
import { Animated, Easing } from 'react-native'
import { addExpoTwoWayAudioEventListener } from '@orca/expo-two-way-audio'

// The native level is 0–1 on a squared dB curve; speech sits roughly here, so stretch it to fill the range.
const SPEECH_FLOOR = 0.12
const SPEECH_CEILING = 0.7

/**
 * The microphone's input level (0–1) as an Animated.Value while active. Each native reading glides to its new
 * value on the UI thread, so the voice ring moves at the screen's frame rate instead of the event rate.
 */
export function useDictationLevelAnimation(active: boolean): Animated.Value {
  const level = useRef(new Animated.Value(0)).current
  const current = useRef(0)

  useEffect(() => {
    if (!active) {
      current.current = 0
      Animated.timing(level, { toValue: 0, duration: 180, useNativeDriver: true }).start()
      return
    }
    const sub = addExpoTwoWayAudioEventListener('onInputVolumeLevelData', (event) => {
      const target = Math.min(
        1,
        Math.max(0, (event.data - SPEECH_FLOOR) / (SPEECH_CEILING - SPEECH_FLOOR))
      )
      // Quick to rise with a syllable, slower to fall back.
      const rising = target > current.current
      current.current = target
      Animated.timing(level, {
        toValue: target,
        duration: rising ? 70 : 220,
        easing: rising ? Easing.out(Easing.quad) : Easing.inOut(Easing.quad),
        useNativeDriver: true
      }).start()
    })
    return () => sub.remove()
  }, [active, level])

  return level
}
