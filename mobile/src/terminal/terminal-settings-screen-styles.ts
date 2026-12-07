import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { insetGroupedStyles } from '../theme/inset-grouped-styles'

export const terminalSettingsScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.lg,
    paddingTop: 0
  },
  scrollContent: {
    paddingBottom: spacing.xl
  },
  groupHeading: {
    ...insetGroupedStyles.sectionHeader,
    marginTop: 0
  },
  groupDescription: {
    fontSize: typography.bodySize - 1,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.xs
  },
  section: {
    ...insetGroupedStyles.card
  },
  sectionTopGap: {
    marginTop: spacing.sm
  },
  inputGroupGap: {
    marginTop: spacing.xl
  },
  emptyText: {
    fontSize: typography.bodySize,
    color: colors.textSecondary,
    padding: spacing.md
  },
  row: {
    ...insetGroupedStyles.row
  },
  rowPressed: {
    ...insetGroupedStyles.rowPressed
  },
  rowContent: {
    flex: 1
  },
  rowLabel: {
    fontSize: typography.rowSize,
    color: colors.textPrimary
  },
  rowSublabel: {
    ...insetGroupedStyles.rowHint,
    marginTop: 2
  },
  separator: {
    ...insetGroupedStyles.separator
  }
})
