import { StyleSheet } from 'react-native'
import { sheetCardRules } from '../theme/inset-grouped-styles'
import { colors, spacing, typography } from '../theme/mobile-theme'

export const hostScreenSecondaryStyles = StyleSheet.create({
  errorText: {
    color: colors.statusRed,
    fontSize: typography.bodySize
  },
  list: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg
  },
  // Sentence case over the card, aligned with the rows' text; the chevron sits at the trailing end.
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
    paddingHorizontal: spacing.lg + spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs + 2
  },
  sectionHeaderCompact: {
    paddingHorizontal: spacing.sm + spacing.sm
  },
  sectionIcon: {
    marginRight: spacing.xs + 2
  },
  sectionRepoIcon: {
    marginRight: spacing.xs + 2
  },
  sectionTitle: {
    fontSize: typography.footnoteSize,
    fontWeight: '600',
    color: colors.textSecondary
  },
  sectionCount: {
    fontSize: typography.footnoteSize,
    color: colors.textMuted,
    marginLeft: spacing.xs + 2,
    fontVariant: ['tabular-nums']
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
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary
  },
  clearFiltersText: {
    fontSize: 13,
    color: colors.textSecondary
  },
  filterSectionLabel: { ...sheetCardRules.title, marginBottom: spacing.xs + 2 },
  filterGroup: { ...sheetCardRules.card, marginBottom: spacing.md },
  filterRow: { ...sheetCardRules.row, gap: spacing.sm },
  filterRowText: {
    flex: 1,
    fontSize: typography.bodySize,
    color: colors.textPrimary
  },
  filterSeparator: sheetCardRules.separator,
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
  confirmBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: 10,
    alignItems: 'center'
  },
  confirmBtnCancel: {
    backgroundColor: colors.bgPanel
  },
  confirmBtnDestructive: {
    backgroundColor: colors.statusRed
  },
  confirmBtnPressed: {
    opacity: 0.7
  },
  confirmBtnCancelText: {
    fontSize: typography.bodySize,
    fontWeight: '600',
    color: colors.textSecondary
  },
  confirmBtnDestructiveText: {
    fontSize: typography.bodySize,
    fontWeight: '600',
    color: '#fff'
  }
})
