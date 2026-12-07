import { StyleSheet } from 'react-native'
import { colors } from '../../theme/mobile-theme'

// A controller-style cluster: the mic in the middle, four round buttons on the cardinal points.
const MIC = 64
const BUTTON = 48
const REACH = 59
const SIZE = 2 * REACH + BUTTON
const CORNER = 36

export const PAD = { size: SIZE }

const offset = (dx: number, dy: number) => ({
  left: SIZE / 2 + dx - BUTTON / 2,
  top: SIZE / 2 + dy - BUTTON / 2
})

// The app's paper tones rather than pure white, so the pad reads as part of the warm theme.
const raised = {
  backgroundColor: colors.bgPanel,
  borderWidth: 1,
  borderColor: colors.borderSubtle,
  shadowColor: '#000',
  shadowOpacity: 0.16,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 6
} as const

export const padStyles = StyleSheet.create({
  pad: { position: 'absolute', width: SIZE, height: SIZE, zIndex: 50, elevation: 50 },
  satellite: {
    ...raised,
    position: 'absolute',
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // Smaller than the ring keys, in the free corners of the cross, so the thumb tells them apart.
  corner: {
    ...raised,
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderRadius: CORNER / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cornerTopRight: { left: SIZE - CORNER, top: 0 },
  cornerTopLeft: { left: 0, top: 0 },
  cornerBottomLeft: { left: 0, top: SIZE - CORNER },
  up: offset(0, -REACH),
  down: offset(0, REACH),
  left: offset(-REACH, 0),
  right: offset(REACH, 0),
  enter: { backgroundColor: colors.surfaceBright, borderColor: colors.surfaceBright },
  centre: {
    position: 'absolute',
    left: SIZE / 2 - MIC / 2,
    top: SIZE / 2 - MIC / 2,
    width: MIC,
    height: MIC,
    alignItems: 'center',
    justifyContent: 'center'
  },
  mic: {
    ...raised,
    backgroundColor: colors.bgRaised,
    width: MIC,
    height: MIC,
    borderRadius: MIC / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  micRecording: { borderColor: colors.statusRed, borderWidth: 2 },
  micDragging: { transform: [{ scale: 1.08 }], borderColor: colors.textSecondary }
})
