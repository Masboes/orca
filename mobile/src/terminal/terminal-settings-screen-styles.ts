import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { settingsChromeStyles } from '../theme/segmented-list-styles'

export const terminalSettingsScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: spacing.lg,
    paddingTop: 0
  },
  topRow: { ...settingsChromeStyles.topRow },
  backButton: { ...settingsChromeStyles.backButton },
  heading: { ...settingsChromeStyles.heading },
  scrollContent: {
    paddingBottom: spacing.xl
  },
  groupHeading: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs
  },
  groupDescription: {
    fontSize: typography.bodySize - 1,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.xs
  },
  section: {
    ...settingsChromeStyles.section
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
  row: { ...settingsChromeStyles.row },
  rowPressed: {
    backgroundColor: colors.bgRaised
  },
  rowContent: {
    flex: 1
  },
  rowLabel: {
    fontSize: typography.bodySize,
    fontWeight: '500',
    color: colors.textPrimary
  },
  rowSublabel: {
    fontSize: typography.bodySize - 2,
    color: colors.textSecondary,
    marginTop: 2
  },
  separator: { ...settingsChromeStyles.separator }
})
