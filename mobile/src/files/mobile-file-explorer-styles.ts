import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { shape } from '../theme/material-expressive-tokens'
import { materialTopAppBarStyles as appBar } from '../theme/material-top-app-bar-styles'
import { materialButtonStyles as button } from '../theme/material-button-styles'

export const fileExplorerStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgBase
  },
  header: appBar.header,
  topBar: appBar.topBar,
  backButton: appBar.backButton,
  backButtonPressed: appBar.backButtonPressed,
  titleBlock: appBar.titleBlock,
  title: appBar.title,
  meta: appBar.meta,
  list: { flex: 1 },
  listContent: {
    paddingVertical: spacing.sm
  },
  // M3 list items, inset so the pressed state is a rounded indicator.
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: shape.medium
  },
  rowPressed: {
    backgroundColor: colors.pressedLayer
  },
  rowDisabled: {
    opacity: 0.58
  },
  chevronSpacer: {
    width: 16
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 0
  },
  rowTitle: {
    color: colors.onSurface,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.2
  },
  rowTitleDisabled: {
    color: colors.textMuted
  },
  rowMeta: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    lineHeight: 16
  },
  inlineStatusRow: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: spacing.md
  },
  inlineStatusText: {
    color: colors.textSecondary,
    fontSize: typography.metaSize
  },
  inlineErrorText: {
    flex: 1,
    minWidth: 0,
    color: colors.statusRed,
    fontSize: typography.metaSize
  },
  inlineRetryButton: {
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: shape.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    paddingHorizontal: spacing.md
  },
  inlineRetryText: {
    color: colors.textPrimary,
    fontSize: typography.metaSize,
    fontWeight: '600'
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: typography.bodySize
  },
  errorText: {
    color: colors.statusRed,
    fontSize: typography.bodySize,
    textAlign: 'center'
  },
  retryButton: button.outlined,
  retryText: button.outlinedLabel
})
