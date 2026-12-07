import { StyleSheet } from 'react-native'
import { insetGroupedStyles } from '../theme/inset-grouped-styles'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'

// Inset of the host list's section cards from the list's edges.
const CARD_INSET = spacing.md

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
    paddingHorizontal: CARD_INSET + spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm
  },
  // A row inside a section's inset card; the first and last carry the card's corners.
  cardRow: {
    marginHorizontal: CARD_INSET,
    backgroundColor: colors.groupedCard,
    overflow: 'hidden'
  },
  cardRowFirst: {
    borderTopLeftRadius: radii.group,
    borderTopRightRadius: radii.group
  },
  cardRowLast: {
    borderBottomLeftRadius: radii.group,
    borderBottomRightRadius: radii.group
  },
  sectionIcon: {
    marginRight: spacing.xs
  },
  sectionRepoIcon: {
    marginRight: spacing.xs
  },
  sectionTitle: {
    fontSize: typography.subheadSize,
    fontWeight: '600',
    color: colors.textSecondary
  },
  sectionCount: {
    fontSize: typography.footnoteSize,
    color: colors.textMuted,
    marginLeft: spacing.sm
  },
  // Starts at the row's name, past the status column.
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: spacing.md + 20 + spacing.sm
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
  filterSectionLabel: {
    ...insetGroupedStyles.sectionHeader,
    marginTop: 0
  },
  filterGroup: {
    backgroundColor: colors.sheetGroupFill,
    borderRadius: radii.sheet - spacing.md,
    overflow: 'hidden',
    marginBottom: spacing.lg
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2,
    gap: spacing.sm
  },
  filterRowText: {
    flex: 1,
    fontSize: typography.bodySize,
    color: colors.textPrimary
  },
  filterSeparator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: spacing.md + 2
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
