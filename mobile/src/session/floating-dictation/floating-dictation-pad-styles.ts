import { StyleSheet } from 'react-native'
import { colors } from '../../theme/mobile-theme'
import { shape } from '../../theme/material-expressive-tokens'

// An even 3×3 grid: the mic in the middle, eight equal round keys around it at the same spacing.
const MIC = 60
const BUTTON = 46
const REACH = 60
const SIZE = 2 * REACH + BUTTON

export const PAD = { size: SIZE, mic: MIC }

/** Where each key sits, from the pad's centre, with its radius: what the glass layer draws under. */
const ring = (dx: number, dy: number) => ({ dx: dx * REACH, dy: dy * REACH, r: BUTTON / 2 })
export const PAD_KEY_CIRCLES = [
  ring(-1, -1),
  ring(0, -1),
  ring(1, -1),
  ring(-1, 0),
  ring(1, 0),
  ring(-1, 1),
  ring(0, 1),
  ring(1, 1),
  { dx: 0, dy: 0, r: MIC / 2 }
] as const

const offset = (dx: number, dy: number) => ({
  left: SIZE / 2 + dx - BUTTON / 2,
  top: SIZE / 2 + dy - BUTTON / 2
})

// M3 filled tonal buttons: secondaryContainer, no outline. The hairline rim in
// the same tone family keeps a key's edge over busy terminal text.
const raised = {
  backgroundColor: colors.secondaryContainer,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.outlineVariant,
  // Tonal elevation only: Android draws even a low elevation as a grey halo
  // over the paper terminal.
  elevation: 0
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
  escText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.onSecondaryContainer,
    letterSpacing: 0.3
  },
  up: offset(0, -REACH),
  down: offset(0, REACH),
  left: offset(-REACH, 0),
  right: offset(REACH, 0),
  // Enter is the pad's second action: the warmer primaryContainer marks it without outweighing the mic.
  enter: { backgroundColor: colors.primaryContainer },
  centre: {
    position: 'absolute',
    left: SIZE / 2 - MIC / 2,
    top: SIZE / 2 - MIC / 2,
    width: MIC,
    height: MIC,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // The mic is the pad's FAB: filled warm primary, round at rest.
  mic: {
    ...raised,
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    width: MIC,
    height: MIC,
    borderRadius: MIC / 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // Recording morphs the round mic to a rounded square, as Recorder's stop
  // button does, in a soft terracotta: the state reads by shape before color.
  micRecording: {
    backgroundColor: colors.recordingContainer,
    borderColor: colors.recording,
    borderWidth: 2,
    borderRadius: shape.largeIncreased
  },
  // Glass keeps its see-through body while recording: only the edge turns terracotta.
  micRecordingEdge: { borderColor: colors.recording, borderWidth: 2 },
  micDragging: { transform: [{ scale: 1.08 }], borderColor: colors.outline }
})
