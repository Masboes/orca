import { StyleSheet } from 'react-native'
import { colors, spacing } from './mobile-theme'
import { shape, typeScale } from './material-expressive-tokens'

// M3 common buttons with a 44 dp minimum target: pill shaped, labelLarge text.
// Filled is the one main action on a screen, tonal a strong second, outlined
// and text buttons the quiet alternatives.
const base = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing.sm,
  minHeight: 44,
  paddingHorizontal: spacing.xl,
  borderRadius: shape.full
} as const

export const materialButtonStyles = StyleSheet.create({
  filled: { ...base, backgroundColor: colors.primary },
  filledLabel: { ...typeScale.labelLarge, color: colors.onPrimary },
  tonal: { ...base, backgroundColor: colors.secondaryContainer },
  tonalLabel: { ...typeScale.labelLarge, color: colors.onSecondaryContainer },
  outlined: { ...base, borderWidth: 1, borderColor: colors.outlineVariant },
  outlinedLabel: { ...typeScale.labelLarge, color: colors.onSurfaceVariant },
  text: { ...base, paddingHorizontal: spacing.md },
  textLabel: { ...typeScale.labelLarge, color: colors.primary },
  // Pressed: the corners tighten (the Expressive shape morph); no fade, so labels keep their contrast.
  pressed: { borderRadius: shape.medium },
  disabled: { opacity: 0.38 }
})
