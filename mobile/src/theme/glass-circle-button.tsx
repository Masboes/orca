import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { GlassSpecular } from './glass-surface'
import { colors, depth } from './mobile-theme'

const SIZE = 40

/** A round glass button for the bar above a page: Back, Settings. 40 round with a 48 touch area. */
export function GlassCircleButton({
  onPress,
  accessibilityLabel,
  children
}: {
  onPress: () => void
  accessibilityLabel: string
  children: ReactNode
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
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
  glyph: { flex: 1, alignItems: 'center', justifyContent: 'center' }
})
