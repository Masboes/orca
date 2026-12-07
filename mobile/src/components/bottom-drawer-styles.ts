import { StyleSheet } from 'react-native'
import { colors, depth, radii, spacing } from '../theme/mobile-theme'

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
    // A warm, light veil: the screen recedes without going dark.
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
  // A card lifted from the screen: a large round top, a hairline rim and a tinted lift. The page tone
  // stays, so the many cards and rows drawn inside keep their contrast.
  drawer: {
    backgroundColor: colors.bgBase,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    borderColor: colors.materialRim,
    paddingHorizontal: spacing.lg,
    boxShadow: depth.float
  },
  drawerFill: {
    // Why: flex children (results + dock) need a column height budget; without
    // this, fill height alone still leaves staticContent height content-sized.
    overflow: 'hidden',
    flexDirection: 'column'
  },
  handle: {
    alignSelf: 'center',
    width: 38,
    height: 5,
    borderRadius: radii.capsule,
    backgroundColor: colors.textMuted,
    opacity: 0.3
  },
  handleHitArea: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg
  },
  staticContent: {
    minHeight: 0
  },
  staticContentFill: {
    flex: 1
  },
  bottomExtension: {
    position: 'absolute',
    bottom: -500,
    left: 0,
    right: 0,
    height: 500,
    backgroundColor: colors.bgBase
  }
})
