import { useEffect, useRef } from 'react'
import {
  Pressable,
  StyleSheet,
  type ColorValue,
  type StyleProp,
  type ViewStyle
} from 'react-native'
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated'
import { colors } from '../theme/mobile-theme'
import { springs } from '../theme/material-expressive-tokens'

type Props = {
  value: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
  accessibilityLabel?: string
  // Accepted for drop-in use where React Native's Switch was; the M3 roles decide the colors.
  trackColor?: { false?: ColorValue | null; true?: ColorValue | null }
  thumbColor?: ColorValue
  style?: StyleProp<ViewStyle>
}

const TRACK_WIDTH = 52
const TRACK_HEIGHT = 32
const BORDER = 2
const THUMB_OFF = 16
const THUMB_ON = 24
const THUMB_PRESSED = 28
const DRAG_SLOP = 6

// The M3 switch: an outlined track with a small thumb when off, a filled primary
// track with a larger thumb when on. The thumb grows under the finger.
export function Switch({ value, onValueChange, disabled, accessibilityLabel, style }: Props) {
  const on = useSharedValue(value ? 1 : 0)
  const pressed = useSharedValue(0)
  const pressStartX = useRef(0)

  useEffect(() => {
    on.value = withSpring(value ? 1 : 0, springs.spatialDefault)
  }, [value])

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      on.value,
      [0, 1],
      [colors.surfaceContainerHighest, colors.primary]
    ),
    borderColor: interpolateColor(on.value, [0, 1], [colors.outline, colors.primary])
  }))

  const thumbStyle = useAnimatedStyle(() => {
    const restSize = THUMB_OFF + (THUMB_ON - THUMB_OFF) * on.value
    const size = restSize + (THUMB_PRESSED - restSize) * pressed.value
    const inner = TRACK_HEIGHT - 2 * BORDER
    const travel = TRACK_WIDTH - 2 * BORDER - inner
    return {
      width: size,
      height: size,
      borderRadius: size / 2,
      left: on.value * travel + (inner - size) / 2,
      top: (inner - size) / 2,
      backgroundColor: interpolateColor(on.value, [0, 1], [colors.outline, colors.onPrimary])
    }
  })

  return (
    <Pressable
      // As with the native switch, a sideways drag sets the side it ends on; a tap toggles.
      onPress={(event) => {
        const dx = event.nativeEvent.pageX - pressStartX.current
        const next = Math.abs(dx) > DRAG_SLOP ? dx > 0 : !value
        if (next !== value) {
          onValueChange?.(next)
        }
      }}
      onPressIn={(event) => {
        pressStartX.current = event.nativeEvent.pageX
        pressed.value = withSpring(1, springs.effectsFast)
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, springs.effectsDefault)
      }}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={[style, disabled && styles.disabled]}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.thumb, thumbStyle]} />
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    borderWidth: BORDER
  },
  thumb: { position: 'absolute' },
  disabled: { opacity: 0.38 }
})
