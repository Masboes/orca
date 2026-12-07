import { StyleSheet } from 'react-native'

import { colors, spacing, radii, typography } from '../theme/mobile-theme'
import { shape } from '../theme/material-expressive-tokens'

// Shorter than the 64 dp M3 toolbar: the terminal above is the content that matters.
const TOOLBAR_HEIGHT = 52
const KEY_HEIGHT = 40
const TOOLBAR_PADDING = (TOOLBAR_HEIGHT - KEY_HEIGHT) / 2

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
  // The dock is plain paper; the row inside it is an M3 Expressive floating
  // toolbar: a surfaceContainer pill that sits over the page instead of a bar.
  commandDock: {
    zIndex: 20,
    backgroundColor: colors.bgBase
  },
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: TOOLBAR_HEIGHT,
    marginHorizontal: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    paddingLeft: TOOLBAR_PADDING,
    borderRadius: shape.full,
    backgroundColor: colors.surfaceContainer,
    overflow: 'hidden'
  },
  // With only the chip, the toolbar hugs it rather than spanning the screen.
  chipOnlyBar: { alignSelf: 'flex-start', paddingRight: TOOLBAR_PADDING },
  // The chip and the preview give way first, so the keys always keep room to scroll.
  liveInputPreview: {
    flexShrink: 1,
    maxWidth: 90,
    fontSize: 12,
    fontFamily: typography.monoFamily,
    color: colors.textPrimary
  },
  accessoryScroll: {
    flex: 1,
    minWidth: 120
  },
  accessoryContent: {
    alignItems: 'center',
    paddingLeft: spacing.xs,
    paddingRight: TOOLBAR_PADDING,
    paddingVertical: TOOLBAR_PADDING,
    gap: spacing.xs
  },
  // Keys are small "square" M3 buttons on the lightest tone: keycaps on the pill.
  accessoryKey: {
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.md,
    height: KEY_HEIGHT,
    borderRadius: shape.medium,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // Keyboard and image are toolbar icon buttons: no container until pressed.
  rowButton: {
    width: KEY_HEIGHT,
    minWidth: KEY_HEIGHT,
    paddingHorizontal: 0,
    borderRadius: shape.full,
    backgroundColor: 'transparent'
  },
  // Pressed: the state layer darkens the key and its corners tighten (the
  // Expressive shape morph), so a press reads by shape as well as tone.
  accessoryKeyPressed: {
    backgroundColor: colors.surfaceContainerHighest,
    borderRadius: shape.small
  },
  // Selected toggle (live input on): the filled primary of an M3 toggle button.
  accessoryKeyActive: {
    backgroundColor: colors.primary
  },
  customAccessoryKey: {
    borderWidth: 1,
    borderColor: colors.outlineVariant
  },
  accessoryKeyDisabled: {
    opacity: 0.38
  },
  accessoryKeyText: {
    color: colors.onSurfaceVariant,
    fontSize: 13,
    fontFamily: typography.monoFamily
  },
  accessoryKeyTextActive: {
    color: colors.onPrimary,
    fontWeight: '700'
  },
  accessoryKeyTextDisabled: {
    color: colors.textMuted
  },
  keyboardDismissKey: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.md,
    borderRadius: shape.medium,
    minWidth: KEY_HEIGHT,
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
