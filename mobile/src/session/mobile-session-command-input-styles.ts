import { StyleSheet } from 'react-native'

import { colors, spacing, radii, shape, type, typography } from '../theme/mobile-theme'

// Keys are 40dp (M3 small button) in a 52dp toolbar: thumb-sized without eating terminal rows.
export const KEY_HEIGHT = 40
const TOOLBAR_PAD = 6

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
    backgroundColor: colors.bgRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.button
  },
  createButtonDisabled: {
    opacity: 0.5
  },
  createButtonText: {
    color: colors.textPrimary,
    fontSize: typography.bodySize,
    fontWeight: '600'
  },
  // The terminal's own paper down to the screen edge, so the toolbar above it reads as floating.
  commandDock: {
    zIndex: 20,
    backgroundColor: colors.terminalBg
  },
  // M3 Expressive floating toolbar: a full-round surfaceContainer pill inset from the edges. The tone step
  // and a faint shadow lift it; the scrolled keys clip into its round ends.
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginHorizontal: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    padding: TOOLBAR_PAD,
    borderRadius: shape.full,
    backgroundColor: colors.surfaceContainer,
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(29,27,24,0.08)'
  },
  chipOnlyBar: { alignSelf: 'flex-start' },
  // The chip and the preview give way first, so the keys always keep room to scroll.
  liveInputPreview: {
    flexShrink: 1,
    maxWidth: 90,
    fontSize: 12,
    fontFamily: typography.monoFamily,
    color: colors.onSurface
  },
  accessoryScroll: {
    flex: 1,
    minWidth: 120,
    borderRadius: KEY_HEIGHT / 2
  },
  accessoryContent: {
    gap: spacing.xs
  },
  // Tonal keys: full-round at rest; a press squares the corners (the Expressive shape morph) and darkens.
  accessoryKey: {
    backgroundColor: colors.surfaceContainerHighest,
    height: KEY_HEIGHT,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: KEY_HEIGHT / 2,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // Icon-only keys stay a 44dp-wide pill: a full thumb target without crowding the scroller.
  rowButton: { width: 44, paddingHorizontal: 0 },
  accessoryKeyPressed: {
    backgroundColor: colors.outlineVariant,
    borderRadius: shape.medium
  },
  // A selected toggle in the toolbar: primaryContainer, clearly on without being the darkest thing on screen.
  accessoryKeyActive: {
    backgroundColor: colors.primaryContainer
  },
  customAccessoryKey: {
    borderWidth: 1,
    borderColor: colors.outlineVariant
  },
  accessoryKeyDisabled: {
    opacity: 0.38
  },
  accessoryKeyText: {
    ...type.labelLarge,
    color: colors.onSurfaceVariant,
    fontFamily: typography.monoFamily
  },
  accessoryKeyTextActive: {
    color: colors.onPrimaryContainer,
    fontWeight: '700'
  },
  accessoryKeyTextDisabled: {
    color: colors.textMuted
  },
  keyboardDismissKey: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainerHighest,
    paddingHorizontal: spacing.md,
    borderRadius: KEY_HEIGHT / 2,
    minWidth: 44,
    height: KEY_HEIGHT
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
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.bgPanel
  },
  textInput: {
    flex: 1,
    height: 34,
    backgroundColor: colors.bgRaised,
    color: colors.textPrimary,
    borderRadius: radii.input,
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
    backgroundColor: colors.bgRaised,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.input,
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
    backgroundColor: colors.bgRaised,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center'
  },
  dictationButton: {
    backgroundColor: colors.bgRaised,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'transparent',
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
