import { StyleSheet } from 'react-native'

import { colors, depth, spacing, radii, typography } from '../theme/mobile-theme'

// The toolbar capsule and the keys inside it share a centre: key radius = capsule radius - inset.
const TOOLBAR_HEIGHT = 42
const TOOLBAR_INSET = 3
const KEY_HEIGHT = TOOLBAR_HEIGHT - 2 * TOOLBAR_INSET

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
  // No bar of its own: the toolbar groups float on the terminal's paper, down to the screen edge.
  commandDock: {
    zIndex: 20,
    backgroundColor: colors.terminalBg
  },
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs + 2
  },
  // One glass capsule per group of controls, as in an iOS toolbar. The keys inside have no fill
  // of their own; only a press or an active state draws a smaller capsule, concentric with it.
  toolbarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    height: TOOLBAR_HEIGHT,
    padding: TOOLBAR_INSET,
    borderRadius: TOOLBAR_HEIGHT / 2,
    backgroundColor: colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    boxShadow: depth.float
  },
  // The keys scroll inside their capsule and are clipped by its round ends.
  toolbarKeysGroup: {
    flex: 1,
    flexShrink: 1,
    minWidth: 120,
    overflow: 'hidden',
    paddingHorizontal: 0
  },
  // The chip and the preview give way first, so the keys always keep room to scroll.
  liveInputPreview: {
    flexShrink: 1,
    maxWidth: 90,
    marginHorizontal: spacing.xs,
    fontSize: 12,
    fontFamily: typography.monoFamily,
    color: colors.textPrimary
  },
  accessoryScroll: {
    flex: 1
  },
  // The trailing room lets the last key scroll clear of the edge fade.
  accessoryContent: {
    alignItems: 'center',
    paddingLeft: TOOLBAR_INSET,
    paddingRight: spacing.lg,
    gap: 2
  },
  accessoryKey: {
    height: KEY_HEIGHT,
    minWidth: 40,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: KEY_HEIGHT / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rowButton: { minWidth: 42 },
  accessoryKeyPressed: {
    backgroundColor: colors.glassPressed
  },
  accessoryKeyActive: {
    backgroundColor: colors.textPrimary
  },
  // A user's own key: a faint rim tells it apart from the built-in ones.
  customAccessoryKey: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim
  },
  accessoryKeyDisabled: {
    opacity: 0.35
  },
  accessoryKeyText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: typography.monoFamily
  },
  accessoryKeyTextActive: {
    color: colors.bgBase,
    fontWeight: '700'
  },
  accessoryKeyTextDisabled: {
    color: colors.textMuted
  },
  // Its own small glass group, so it reads as a separate control from the keys.
  keyboardDismissKey: {
    alignItems: 'center',
    justifyContent: 'center',
    width: TOOLBAR_HEIGHT,
    height: TOOLBAR_HEIGHT,
    borderRadius: TOOLBAR_HEIGHT / 2,
    backgroundColor: colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    boxShadow: depth.float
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
    paddingBottom: spacing.xs + 2,
    paddingHorizontal: spacing.sm
  },
  textInput: {
    flex: 1,
    height: TOOLBAR_HEIGHT,
    backgroundColor: colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    boxShadow: depth.float,
    color: colors.textPrimary,
    borderRadius: TOOLBAR_HEIGHT / 2,
    paddingHorizontal: spacing.lg,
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
    backgroundColor: colors.glassFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    boxShadow: depth.float,
    width: TOOLBAR_HEIGHT,
    height: TOOLBAR_HEIGHT,
    borderRadius: TOOLBAR_HEIGHT / 2,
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
