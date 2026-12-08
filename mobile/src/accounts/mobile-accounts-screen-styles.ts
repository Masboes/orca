import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { materialSettingsStyles as settings } from '../theme/material-settings-styles'

export const styles = StyleSheet.create({
  // Accounts reads as a settings page: grouped cards on surfaceContainer.
  container: { ...settings.container, paddingHorizontal: 0 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingLeft: spacing.xs,
    paddingRight: spacing.xs,
    gap: spacing.xs
  },
  backButton: settings.backButton,
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleWrap: {
    flex: 1
  },
  heading: settings.heading,
  subheading: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.25,
    color: colors.onSurfaceVariant
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm
  },
  section: {
    marginBottom: spacing.xl
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm
  },
  sectionHeading: {
    ...settings.groupHeading,
    marginTop: 0,
    marginBottom: 0,
    paddingHorizontal: 0
  },
  card: settings.section,
  row: settings.row,
  rowPressed: settings.rowPressed,
  rowMain: {
    flex: 1,
    gap: 4
  },
  // Why: fixed-width trailing slot so the usage bars in `rowMain` keep the
  // same width whether or not the row is currently selected (otherwise the
  // checkmark on the active account squeezes the bars narrower than the
  // inactive rows above/below it).
  rowTrailing: {
    width: 24,
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: spacing.sm
  },
  rowTitle: settings.rowLabel,
  rowSubtitle: settings.rowSublabel,
  separator: settings.separator,
  usageRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 4
  },
  errorText: {
    fontSize: typography.metaSize,
    color: colors.statusRed
  },
  placeholder: {
    paddingVertical: spacing.xl * 2,
    alignItems: 'center',
    gap: spacing.sm
  },
  placeholderText: {
    fontSize: typography.bodySize,
    color: colors.textSecondary
  },
  footerHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm
  },
  footerHintText: {
    flex: 1,
    fontSize: typography.metaSize,
    color: colors.textMuted,
    lineHeight: 18
  }
})
