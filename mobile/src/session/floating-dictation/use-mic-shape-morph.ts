import { useEffect } from 'react'
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { shape, springs } from '../../theme/material-expressive-tokens'

// The mic's Expressive shape morph: round at rest, a rounded square while it
// records, moved by the default spatial spring so the change reads as one gesture.
export function useMicShapeMorph(size: number, recording: boolean) {
  const progress = useSharedValue(recording ? 1 : 0)
  useEffect(() => {
    progress.value = withSpring(recording ? 1 : 0, springs.spatialDefault)
  }, [recording])
  return useAnimatedStyle(() => {
    const round = size / 2
    return { borderRadius: round - (round - shape.largeIncreased) * progress.value }
  })
}
