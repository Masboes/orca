import { StyleSheet } from 'react-native'

import { colors, spacing, radii, typography } from '../theme/mobile-theme'
import { paperBead } from '../theme/paper-surface'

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
  // The same paper tone as the bars down to the screen edge, so the gesture area is not a lighter strip.
  commandDock: {
    zIndex: 20,
    backgroundColor: colors.bgPanel
  },
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: spacing.sm,
    // The original 1 dp stays reserved so the terminal keeps its rows; dockRule draws the hairline in it.
    borderTopWidth: 1,
    borderTopColor: colors.bgPanel,
    backgroundColor: colors.bgPanel
  },
  dockRule: {
    position: 'absolute',
    top: -1,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle
  },
  chipOnlyBar: { paddingVertical: 4 },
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
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs
  },
  // A paper bead: fresh paper on the parchment bar, a hairline edge, fully round ends.
  // Padding gives back the edge's 1 dp, so the dock keeps its height and the terminal its rows.
  accessoryKey: {
    ...paperBead,
    paddingHorizontal: spacing.sm + 1,
    paddingVertical: spacing.xs - 1,
    minWidth: 36,
    alignItems: 'center'
  },
  // The keyboard and image buttons match the chip's height, so the row reads as one line.
  rowButton: { minHeight: 30, justifyContent: 'center' },
  accessoryKeyPressed: {
    backgroundColor: colors.bgRaised
  },
  accessoryKeyActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary
  },
  // Your own keys: a dashed edge, so they read as added rather than built in.
  // Full padding on top of the edge, as before the restyle: these keys always had a 1 dp border.
  customAccessoryKey: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderStyle: 'dashed',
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
    ...paperBead,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 0,
    minWidth: 36,
    height: 28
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
