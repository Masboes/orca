import { StyleSheet } from 'react-native'
import { colors, spacing, type, typography } from '../theme/mobile-theme'
import { SEGMENT_OUTER_RADIUS } from '../theme/segmented-list-styles'

export const hostScreenSecondaryStyles = StyleSheet.create({
  errorText: {
    color: colors.statusRed,
    fontSize: typography.bodySize
  },
  list: {
    paddingBottom: spacing.lg
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm
  },
  sectionIcon: {
    marginRight: spacing.xs
  },
  sectionRepoIcon: {
    marginRight: spacing.xs
  },
  // M3 list subheader: title small in the primary role, sentence case.
  sectionTitle: {
    ...type.titleSmall,
    color: colors.primary
  },
  sectionCount: {
    ...type.labelMedium,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.xs + 2
  },
  separator: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginLeft: spacing.lg + 24,
    marginRight: spacing.lg
  },
  filterModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.md
  },
  filterModalTitle: {
    ...type.titleLarge,
    color: colors.onSurface
  },
  clearFiltersText: {
    fontSize: 13,
    color: colors.textSecondary
  },
  filterSectionLabel: {
    ...type.titleSmall,
    color: colors.primary,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs
  },
  // Grouped tiles on the sheet: the lowest container tone, 2dp seams in the sheet's own tone.
  filterGroup: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: SEGMENT_OUTER_RADIUS,
    overflow: 'hidden',
    marginBottom: spacing.lg
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.md
  },
  filterRowText: {
    flex: 1,
    ...type.bodyLarge,
    color: colors.onSurface
  },
  filterSeparator: {
    height: 2,
    backgroundColor: colors.surfaceContainerLow
  },
  filterRepoDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  confirmContent: {
    paddingBottom: spacing.lg
  },
  confirmTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary
  },
  confirmMessage: {
    fontSize: typography.bodySize,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 20
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: spacing.sm
  },
  // M3 buttons: 40dp pills; cancel is tonal, the destructive action filled.
  confirmBtn: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  confirmBtnCancel: {
    backgroundColor: colors.secondaryContainer
  },
  confirmBtnDestructive: {
    backgroundColor: colors.statusRed
  },
  confirmBtnPressed: {
    opacity: 0.7
  },
  confirmBtnCancelText: {
    ...type.labelLarge,
    color: colors.onSecondaryContainer
  },
  confirmBtnDestructiveText: {
    ...type.labelLarge,
    color: '#fff'
  }
})
