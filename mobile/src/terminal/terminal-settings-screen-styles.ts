import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { insetGroupedRules } from '../theme/inset-grouped-styles'

export const terminalSettingsScreenStyles = StyleSheet.create({
  container: insetGroupedRules.container,
  topRow: insetGroupedRules.topRow,
  backButton: insetGroupedRules.backButton,
  heading: insetGroupedRules.heading,
  scrollContent: {
    paddingBottom: spacing.xl
  },
  groupHeading: insetGroupedRules.groupHeading,
  groupDescription: {
    fontSize: typography.bodySize - 1,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.xs
  },
  section: insetGroupedRules.section,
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
  row: insetGroupedRules.row,
  rowPressed: insetGroupedRules.rowPressed,
  rowContent: {
    flex: 1
  },
  rowLabel: insetGroupedRules.rowLabel,
  rowSublabel: insetGroupedRules.rowSublabel,
  separator: insetGroupedRules.separator
})
