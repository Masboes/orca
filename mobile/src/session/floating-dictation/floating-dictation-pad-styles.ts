import { StyleSheet } from 'react-native'
import { colors, typography } from '../../theme/mobile-theme'

// A controller-style cluster: the mic in the middle, four round buttons on the cardinal points.
const MIC = 64
const BUTTON = 48
const REACH = 59
const SIZE = 2 * REACH + BUTTON
const GLOW = MIC + 18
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
  // Smaller than the ring keys, in the free top-right corner of the cross.
  corner: {
    ...raised,
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderRadius: CORNER / 2,
    left: SIZE - CORNER,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center'
  },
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
  // Sits behind the buttons and peeks out around the mic as the voice gets louder.
  glow: {
    position: 'absolute',
    left: SIZE / 2 - GLOW / 2,
    top: SIZE / 2 - GLOW / 2,
    width: GLOW,
    height: GLOW,
    borderRadius: GLOW / 2,
    backgroundColor: colors.statusRed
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
  micDragging: { transform: [{ scale: 1.08 }], borderColor: colors.textSecondary },
  timerPill: {
    position: 'absolute',
    top: -30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: colors.bgPanel,
    borderWidth: 1,
    borderColor: colors.borderSubtle
  },
  recordDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.statusRed },
  timerText: {
    color: colors.textPrimary,
    fontSize: typography.metaSize,
    fontFamily: typography.monoFamily,
    fontVariant: ['tabular-nums']
  }
})
