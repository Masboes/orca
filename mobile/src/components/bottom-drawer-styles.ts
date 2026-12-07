import { StyleSheet } from 'react-native'
import { colors, depth, glass, radii, spacing } from '../theme/mobile-theme'

export const bottomDrawerStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000
  },
  root: {
    flex: 1
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.sheetBackdrop
  },
  backdropPressable: {
    ...StyleSheet.absoluteFillObject
  },
  anchor: {
    flex: 1,
    justifyContent: 'flex-end'
  },
  anchorWide: {
    alignItems: 'center'
  },
  // A floating glass sheet: inset from the screen edges, every corner round, a hairline edge and a soft lift.
  drawer: {
    backgroundColor: colors.glassFillSheet,
    borderRadius: radii.sheet,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassEdge,
    paddingHorizontal: spacing.md,
    marginBottom: glass.sheetMargin,
    boxShadow: depth.sheet
  },
  // Keeps the sheet off the screen edges; on wide screens the max width centres it anyway.
  anchorInset: {
    paddingHorizontal: glass.sheetMargin
  },
  drawerFill: {
    // Why: flex children (results + dock) need a column height budget; without
    // this, fill height alone still leaves staticContent height content-sized.
    overflow: 'hidden',
    flexDirection: 'column'
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.textMuted,
    opacity: 0.3
  },
  handleHitArea: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.md
  },
  staticContent: {
    minHeight: 0
  },
  staticContentFill: {
    flex: 1
  }
})
