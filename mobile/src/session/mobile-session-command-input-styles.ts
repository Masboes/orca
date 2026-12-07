import { StyleSheet } from 'react-native'

import { colors, glass, spacing, radii, typography } from '../theme/mobile-theme'

// A key is a capsule concentric with the toolbar: inset evenly, its radius the bar's less the inset.
export const KEY_HEIGHT = glass.barHeight - 2 * glass.barInset
const KEY_RADIUS = KEY_HEIGHT / 2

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
  // The terminal's paper runs to the screen edge and the toolbar floats on it, clear of the sides.
  commandDock: {
    zIndex: 20,
    backgroundColor: colors.terminalBg,
    paddingTop: spacing.xs + 2,
    paddingBottom: 2
  },
  // Two glass capsules side by side, the way iOS groups toolbar items: the session, then the keys.
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: glass.barMargin
  },
  chipOnlyBar: { alignSelf: 'flex-start' },
  sessionCapsule: {
    flexShrink: 1,
    maxWidth: 156,
    height: glass.barHeight
  },
  // Wide enough for keyboard, image and dismiss plus a usable scroller, so the session capsule gives way first.
  keysCapsule: {
    flex: 1,
    minWidth: 236,
    height: glass.barHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: glass.barInset
  },
  // The chip and the preview give way first, so the keys always keep room to scroll.
  liveInputPreview: {
    flexShrink: 1,
    maxWidth: 90,
    fontSize: 12,
    fontFamily: typography.monoFamily,
    color: colors.textPrimary
  },
  // Clipped to the capsule's round end, so keys slide under the curve instead of past it.
  accessoryScroll: {
    flex: 1,
    minWidth: 104,
    alignSelf: 'stretch',
    borderTopRightRadius: KEY_RADIUS + glass.barInset,
    borderBottomRightRadius: KEY_RADIUS + glass.barInset,
    overflow: 'hidden'
  },
  accessoryContent: {
    alignItems: 'center',
    paddingRight: glass.barInset + 6,
    gap: 2
  },
  // Keys are bare glyphs in the glass; a concentric capsule of light appears only under a press.
  accessoryKey: {
    height: KEY_HEIGHT,
    borderRadius: KEY_RADIUS,
    paddingHorizontal: 11,
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rowButton: {},
  accessoryKeyPressed: {
    backgroundColor: colors.glassPressed
  },
  accessoryKeyActive: {
    backgroundColor: colors.glassSelected
  },
  // A user's own key: a faint hairline sets it apart from the built-in ones.
  customAccessoryKey: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassEdge
  },
  accessoryKeyDisabled: {
    opacity: 0.35
  },
  accessoryKeyText: {
    color: colors.textPrimary,
    fontSize: typography.subheadSize,
    fontWeight: '500'
  },
  accessoryKeyTextActive: {
    color: colors.textPrimary,
    fontWeight: '600'
  },
  accessoryKeyTextDisabled: {
    color: colors.textMuted
  },
  keyboardDismissKey: {
    alignItems: 'center',
    justifyContent: 'center',
    height: KEY_HEIGHT,
    borderRadius: KEY_RADIUS,
    paddingHorizontal: 11,
    minWidth: 40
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
