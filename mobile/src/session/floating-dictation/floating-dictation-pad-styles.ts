import { StyleSheet } from 'react-native'
import { colors, depth } from '../../theme/mobile-theme'

// An even 3×3 grid: the mic in the middle, eight equal round keys around it at the same spacing.
const MIC = 60
const BUTTON = 46
const REACH = 60
const SIZE = 2 * REACH + BUTTON

export const PAD = { size: SIZE, mic: MIC }

/** Where each key sits, from the pad's centre, with its radius: what the glass layer draws under. */
const ring = (dx: number, dy: number) => ({ dx: dx * REACH, dy: dy * REACH, r: BUTTON / 2 })
export const PAD_KEY_CIRCLES = {
  dictation: [
    ring(-1, -1),
    ring(0, -1),
    ring(1, -1),
    ring(-1, 0),
    ring(1, 0),
    ring(-1, 1),
    ring(0, 1),
    ring(1, 1),
    { dx: 0, dy: 0, r: MIC / 2 }
  ],
  arrows: [
    ring(0, -1),
    ring(1, -1),
    ring(-1, 0),
    ring(1, 0),
    ring(0, 1),
    { dx: 0, dy: 0, r: MIC / 2 }
  ]
} as const

const offset = (dx: number, dy: number) => ({
  left: SIZE / 2 + dx - BUTTON / 2,
  top: SIZE / 2 + dy - BUTTON / 2
})

// A paper bead: warm card tone, hairline rim, and a faint tinted lift off the terminal, never a dark halo.
const raised = {
  backgroundColor: colors.groupedCard,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.materialRim,
  boxShadow: depth.low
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
  // The grid's corners: the same keys as the sides, on the same spacing.
  corner: {
    ...raised,
    position: 'absolute',
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cornerTopRight: offset(REACH, -REACH),
  cornerTopLeft: offset(-REACH, -REACH),
  cornerBottomLeft: offset(-REACH, REACH),
  cornerBottomRight: offset(REACH, REACH),
  escText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.3 },
  up: offset(0, -REACH),
  down: offset(0, REACH),
  left: offset(-REACH, 0),
  right: offset(REACH, 0),
  // A light tint marks Enter without making it the heaviest key; the mic stays the main action.
  enter: { backgroundColor: colors.bgRaised, borderColor: colors.textMuted },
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
  // A calm red bead while recording, its rim the same red, so silence is still obvious without a ring.
  micRecording: { backgroundColor: colors.recordingFill, borderColor: colors.recordingFill },
  micDragging: { transform: [{ scale: 1.08 }], borderColor: colors.textSecondary }
})
