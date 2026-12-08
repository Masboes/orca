import { StyleSheet } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { shape, typeScale } from '../theme/material-expressive-tokens'
import { diffStyles } from './mobile-source-control-diff-styles'
import { listStyles } from './mobile-source-control-list-styles'
import { materialTopAppBarStyles as appBar } from '../theme/material-top-app-bar-styles'

const baseStyles = StyleSheet.create({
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
  refreshButton: appBar.actionButton,
  refreshButtonPressed: {
    backgroundColor: colors.bgRaised
  },
  refreshButtonDisabled: {
    opacity: 0.45
  },
  summaryCard: {
    margin: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    // An M3 filled card: tone, not a rule, sets it off the page.
    borderRadius: shape.large,
    backgroundColor: colors.surfaceContainer
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md
  },
  branchLine: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs
  },
  branchText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.bodySize,
    fontWeight: '600'
  },
  syncText: {
    color: colors.textSecondary,
    fontSize: typography.metaSize
  },
  countRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.sm
  },
  countText: {
    color: colors.textSecondary,
    fontSize: typography.metaSize
  },
  // Separate line under counts — keeps Abort inside the card on narrow phones.
  conflictRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    maxWidth: '100%'
  },
  conflictText: {
    color: colors.statusAmber,
    fontSize: typography.metaSize,
    textTransform: 'capitalize'
  },
  // Match bulk-action hit target so Abort reads as a real control, not a chip.
  abortButton: {
    minHeight: 32,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: shape.full,
    borderWidth: 1,
    borderColor: colors.statusAmber,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  abortPressed: {
    opacity: 0.75
  },
  abortButtonDisabled: {
    opacity: 0.45
  },
  abortText: {
    color: colors.statusAmber,
    fontSize: typography.bodySize,
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  reconnectBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: -spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: shape.medium,
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.statusAmber
  },
  reconnectBannerText: {
    color: colors.textPrimary,
    fontSize: typography.metaSize
  },
  actionError: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: shape.medium,
    backgroundColor: colors.errorContainer,
    borderWidth: 0
  },
  actionErrorText: {
    color: colors.onErrorContainer,
    fontSize: typography.metaSize,
    lineHeight: 16
  },
  bulkRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md
  },
  // Tonal M3 buttons: the stage and unstage actions are strong but not the main one.
  bulkButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: shape.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xs
  },
  bulkMenuButton: {
    width: 48,
    minHeight: 40,
    borderRadius: shape.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center'
  },
  bulkButtonDisabled: {
    opacity: 0.45
  },
  // Shape morph instead of a fade, so the label keeps its contrast.
  bulkButtonPressed: {
    borderRadius: shape.medium
  },
  bulkButtonText: {
    ...typeScale.labelLarge,
    color: colors.onSecondaryContainer
  },
  createPrBlock: {
    marginTop: spacing.md
  },
  // The card's main action: an M3 filled button.
  createPrButton: {
    height: 48,
    borderRadius: shape.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md
  },
  createPrButtonDisabled: {
    backgroundColor: colors.surfaceContainerHighest
  },
  // Shape morph instead of a fade, so the label keeps its contrast.
  createPrButtonPressed: {
    borderRadius: shape.medium
  },
  createPrButtonText: {
    ...typeScale.labelLarge,
    color: colors.onPrimary
  },
  createPrButtonTextDisabled: {
    color: colors.textSecondary
  },
  createPrButtonHint: {
    fontSize: typography.metaSize,
    fontWeight: '600',
    lineHeight: 16,
    textAlign: 'center',
    flexShrink: 1
  }
})

export const styles = { ...baseStyles, ...listStyles, ...diffStyles }
