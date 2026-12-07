import { useEffect } from 'react'
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated'
import { Check } from 'lucide-react-native'
import { colors, motion } from '../theme/mobile-theme'

type Props = {
  readonly value: boolean
  readonly onValueChange?: (value: boolean) => void
  readonly disabled?: boolean
  readonly accessibilityLabel?: string
  readonly style?: StyleProp<ViewStyle>
}

// M3 switch geometry (dp): 52×32 track; the handle grows from 16 (off) to 24 (on) and 28 while pressed.
const TRACK_W = 52
const TRACK_H = 32
const OFF = 16
const ON = 24
const PRESSED = 28

/** The Material 3 switch, drawn in the app's tonal roles instead of the platform's legacy widget. */
export function MaterialSwitch({
  value,
  onValueChange,
  disabled,
  accessibilityLabel,
  style
}: Props) {
  const progress = useSharedValue(value ? 1 : 0)
  const pressed = useSharedValue(0)

  useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, motion.spatialFast)
  }, [progress, value])

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.surfaceContainerHighest, colors.primary]
    ),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.outline, colors.primary])
  }))

  const handleStyle = useAnimatedStyle(() => {
    const resting = OFF + (ON - OFF) * progress.value
    const size = resting + (PRESSED - resting) * pressed.value
    // Centre travels from the off spot (16 from the left edge) to the on spot (16 from the right edge).
    const centre = TRACK_H / 2 + (TRACK_W - TRACK_H) * progress.value
    return {
      width: size,
      height: size,
      borderRadius: size / 2,
      left: centre - size / 2 - 2,
      top: TRACK_H / 2 - size / 2 - 2,
      backgroundColor: interpolateColor(progress.value, [0, 1], [colors.outline, colors.onPrimary])
    }
  })

  const iconStyle = useAnimatedStyle(() => ({ opacity: progress.value }))

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled: Boolean(disabled) }}
      disabled={disabled}
      hitSlop={8}
      onPressIn={() => {
        pressed.value = withSpring(1, motion.spatialFast)
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, motion.spatialFast)
      }}
      onPress={() => onValueChange?.(!value)}
      style={[disabled && styles.disabled, style]}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.handle, handleStyle]}>
          <Animated.View style={iconStyle}>
            <Check size={14} color={colors.onPrimaryContainer} strokeWidth={3} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    borderWidth: 2
  },
  handle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center'
  },
  disabled: { opacity: 0.38 }
})
