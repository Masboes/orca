import { StyleSheet } from 'react-native'

import { colors, depth, spacing, radii, typography } from '../theme/mobile-theme'

// Half the bar's height (30pt keys + 4pt padding each side): a true capsule.
export const KEY_BAR_RADIUS = 19

export const mobileSessionCommandInputStyles = StyleSheet.create({
  createWarningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  createWarningText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 12,
    lineHeight: 16
  },
  createWarningDismiss: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -4
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: typography.bodySize,
    marginBottom: spacing.lg
  },
  createError: {
    color: colors.statusRed,
    fontSize: 13,
    marginBottom: spacing.sm
  },
  emptyActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm
  },
  createButton: {
    backgroundColor: colors.groupedCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 4,
    borderRadius: radii.capsule
  },
  createButtonDisabled: {
    opacity: 0.5
  },
  createButtonText: {
    color: colors.textPrimary,
    fontSize: typography.bodySize,
    fontWeight: '600'
  },
  // The terminal's own ground runs to the screen edge, and the bars float on it.
  commandDock: {
    zIndex: 20,
    backgroundColor: colors.terminalBg,
    paddingTop: 2,
    paddingBottom: 4
  },
  // A floating glass capsule with a tinted lift (SessionKeyBar draws the rim and top light).
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginHorizontal: spacing.sm,
    paddingLeft: 4,
    boxShadow: depth.float
  },
  chipOnlyBar: { paddingVertical: 4, alignSelf: 'flex-start', paddingRight: 4 },
  // The chip and the preview give way first, so the keys always keep room to scroll.
  liveInputPreview: {
    flexShrink: 1,
    maxWidth: 90,
    fontSize: 12,
    fontFamily: typography.monoFamily,
    color: colors.textPrimary
  },
  // Clipped to the capsule's round end, so keys scroll under it rather than past it.
  accessoryScroll: {
    flex: 1,
    minWidth: 120,
    borderTopRightRadius: KEY_BAR_RADIUS,
    borderBottomRightRadius: KEY_BAR_RADIUS,
    overflow: 'hidden'
  },
  accessoryContent: {
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
    paddingVertical: 4,
    gap: 6
  },
  // Soft capsules: a faint tint inside the glass, no outline.
  accessoryKey: {
    backgroundColor: colors.surfaceTranslucent,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.capsule,
    minWidth: 38,
    alignItems: 'center'
  },
  // The keyboard and image buttons match the chip's height, so the row reads as one line.
  rowButton: { minHeight: 30, justifyContent: 'center' },
  accessoryKeyPressed: {
    backgroundColor: colors.borderSubtle,
    transform: [{ scale: 0.96 }]
  },
  accessoryKeyActive: {
    backgroundColor: colors.textPrimary
  },
  customAccessoryKey: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.textMuted
  },
  accessoryKeyDisabled: {
    opacity: 0.35
  },
  accessoryKeyText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: typography.monoFamily
  },
  accessoryKeyTextActive: {
    color: colors.bgBase,
    fontWeight: '700'
  },
  accessoryKeyTextDisabled: {
    color: colors.textMuted
  },
  keyboardDismissKey: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
    marginVertical: spacing.xs,
    backgroundColor: colors.surfaceTranslucent,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 0,
    borderRadius: radii.capsule,
    minWidth: 38,
    height: 30
  },
  keyboardDismissGlyph: {
    alignItems: 'center',
    height: 18,
    justifyContent: 'flex-start',
    position: 'relative',
    width: 18
  },
  keyboardDismissChevron: {
    bottom: -2,
    position: 'absolute'
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    paddingTop: spacing.xs + 2,
    paddingHorizontal: spacing.md
  },
  textInput: {
    flex: 1,
    height: 36,
    backgroundColor: colors.materialFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim,
    color: colors.textPrimary,
    borderRadius: radii.capsule,
    paddingHorizontal: spacing.md,
    paddingVertical: 0,
    fontSize: 14,
    fontFamily: typography.monoFamily,
    marginRight: spacing.sm
  },
  liveInputBar: {
    gap: spacing.sm
  },

  // One rectangle: the keyboard area on the left 70%, the dictation panel on the right 30%.
  liveInputRect: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.materialFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim,
    borderRadius: radii.capsule,
    overflow: 'hidden'
  },

  liveInputFocusTarget: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm + 2
  },

  liveInputFocusTargetPressed: {
    backgroundColor: colors.borderSubtle
  },

  liveInputFocusTargetDisabled: {
    opacity: 0.45
  },

  liveInputCapture: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
    color: colors.textPrimary
  },
  sendButton: {
    backgroundColor: colors.materialFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  dictationButton: {
    backgroundColor: colors.materialFill,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm
  },
  dictationButtonActive: {
    backgroundColor: colors.bgPanel,
    borderColor: colors.textSecondary
  },
  sendButtonDisabled: {
    opacity: 0.35
  }
})
