import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { GlassSpecular } from './glass-surface'
import { colors, depth } from './mobile-theme'

const SIZE = 40

/** A round glass button for the bar above a page: Back, Settings, Refresh. 40 round with a 56 touch area. */
export function GlassCircleButton({
  onPress,
  accessibilityLabel,
  accessibilityRole = 'button',
  disabled = false,
  children
}: {
  onPress: () => void
  accessibilityLabel: string
  accessibilityRole?: 'button' | 'link'
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      // 40 round plus 8 on every side: the same reach as the 36 + 8 buttons these replaced, and more.
      hitSlop={8}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled
      ]}
    >
      <View style={styles.glyph}>{children}</View>
      <GlassSpecular radius={SIZE / 2} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassEdge,
    boxShadow: depth.float
  },
  // Glass lifts toward the finger rather than greying out.
  pressed: { transform: [{ scale: 1.06 }], backgroundColor: colors.groupedCard },
  disabled: { opacity: 0.45 },
  glyph: { flex: 1, alignItems: 'center', justifyContent: 'center' }
})
