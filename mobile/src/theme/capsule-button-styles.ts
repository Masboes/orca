import { StyleSheet } from 'react-native'
import { colors, depth, spacing, typography } from './mobile-theme'

const HEIGHT = 50

// The large buttons of a focused step (pairing, onboarding): one graphite capsule for the main action with the
// glass lift, and a plain text capsule of the same height for the way out.
export const capsuleButtonStyles = StyleSheet.create({
  primary: {
    minHeight: HEIGHT,
    borderRadius: HEIGHT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surfaceBright,
    boxShadow: depth.float
  },
  primaryText: {
    color: colors.bgBase,
    fontSize: typography.headlineSize,
    fontWeight: '600'
  },
  secondary: {
    minHeight: HEIGHT,
    borderRadius: HEIGHT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl
  },
  secondaryText: {
    color: colors.textSecondary,
    fontSize: typography.headlineSize,
    fontWeight: '500'
  }
})
