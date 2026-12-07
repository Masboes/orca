import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { materialSettingsStyles as settings } from '../theme/material-settings-styles'

export const terminalSettingsScreenStyles = StyleSheet.create({
  container: settings.container,
  topRow: settings.topRow,
  backButton: settings.backButton,
  heading: settings.heading,
  scrollContent: {
    paddingBottom: spacing.xl
  },
  groupHeading: settings.groupHeading,
  groupDescription: {
    fontSize: typography.bodySize - 1,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.xs
  },
  section: settings.section,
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
  row: settings.row,
  rowPressed: settings.rowPressed,
  rowContent: settings.rowContent,
  rowLabel: settings.rowLabel,
  rowSublabel: settings.rowSublabel,
  separator: settings.separator
})
