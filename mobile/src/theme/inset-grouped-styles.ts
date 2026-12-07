import { StyleSheet } from 'react-native'
import { colors, depth, radii, spacing, typography } from './mobile-theme'

// The settings-style screen in one place: a recessed ground, a large title under the back
// chevron, and rounded cards of rows. Screens spread these rules first, then add their own.
// Plain objects (not StyleSheet.create) so a screen can spread them into its own sheet.
export const insetGroupedRules = {
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.gutter
  },
  // Back chevron on its own line, the title large beneath it.
  topRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: spacing.xs,
    marginBottom: spacing.lg
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radii.capsule,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.sm
  },
  heading: {
    fontSize: typography.largeTitleSize,
    lineHeight: typography.largeTitleSize + 6,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary,
    marginTop: 2
  },
  groupHeading: {
    fontSize: typography.metaSize,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.6,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg
  },
  section: {
    backgroundColor: colors.groupedCard,
    borderRadius: radii.group,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim,
    overflow: 'hidden',
    boxShadow: depth.low
  },
  sectionSpacer: {
    marginTop: spacing.xl
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg
  },
  rowPressed: {
    backgroundColor: colors.surfaceTranslucent
  },
  // Grow, not flex: 1, so a label in an auto-height column keeps its measured height.
  rowLabel: {
    flexGrow: 1,
    flexShrink: 1,
    fontSize: typography.rowSize,
    fontWeight: '400',
    color: colors.textPrimary
  },
  rowSublabel: {
    fontSize: typography.metaSize + 1,
    color: colors.textSecondary,
    marginTop: 2
  },
  // Inset past the row's leading icon, the way grouped lists hairline their rows.
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginLeft: spacing.lg,
    marginRight: 0
  },
  // A soft capsule track with a raised paper thumb for the chosen option.
  segmented: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceTranslucent,
    borderRadius: radii.capsule,
    padding: 3
  },
  segment: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.capsule
  },
  segmentActive: {
    backgroundColor: colors.selectionFill,
    boxShadow: depth.low
  },
  segmentText: {
    fontSize: typography.metaSize + 1,
    color: colors.textSecondary,
    fontWeight: '500'
  },
  segmentTextActive: {
    color: colors.textPrimary,
    fontWeight: '600'
  }
} as const
