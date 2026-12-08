import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { shape, typeScale } from '../theme/material-expressive-tokens'

export const mobileOnboardingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgBase
  },
  brandRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl
  },
  brandName: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700'
  },
  progress: {
    position: 'absolute',
    left: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    transform: [{ translateX: -18 }]
  },
  progressDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: colors.outlineVariant
  },
  // The active step stretches into a pill in primary, as an M3 page indicator.
  progressDotActive: {
    width: 22,
    backgroundColor: colors.primary
  },
  carouselViewport: {
    flex: 1,
    overflow: 'hidden'
  },
  carouselTrack: {
    height: '100%',
    flexDirection: 'row'
  },
  page: {
    height: '100%'
  },
  // Why: every decision remains reachable in landscape and with accessibility
  // text scaling even though Back and swipe-to-skip are intentionally disabled.
  pageContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl
  },
  // An Expressive large shape in primaryContainer holds the page's icon.
  iconSurface: {
    width: 88,
    height: 88,
    borderRadius: shape.extraLarge,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryContainer,
    marginBottom: spacing.xl
  },
  // headlineMedium, emphasized: the page title.
  title: {
    maxWidth: 420,
    color: colors.onSurface,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '500',
    textAlign: 'center'
  },
  body: {
    ...typeScale.bodyLarge,
    maxWidth: 420,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.md
  },
  footer: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingBottom: spacing.lg
  },
  // Full-width M3 filled and text buttons at the medium (56 dp) size: the
  // onboarding decision is the whole screen's one action.
  primaryButton: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: shape.full,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm
  },
  primaryButtonText: {
    ...typeScale.titleMedium,
    color: colors.onPrimary
  },
  secondaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: shape.full,
    marginTop: spacing.xs,
    paddingVertical: spacing.sm
  },
  secondaryButtonText: {
    ...typeScale.labelLarge,
    color: colors.primary
  },
  buttonPressed: {
    opacity: 0.85,
    borderRadius: shape.large
  },
  buttonDisabled: {
    opacity: 0.58
  },
  error: {
    color: colors.statusRed,
    fontSize: typography.metaSize,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: spacing.sm
  }
})
