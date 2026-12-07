import { StyleSheet } from 'react-native'
import { colors, shape } from '../../theme/mobile-theme'

// An even 3×3 grid: the mic in the middle, eight equal round keys around it at the same spacing.
const MIC = 60
const BUTTON = 46
const REACH = 60
const SIZE = 2 * REACH + BUTTON

export const PAD = { size: SIZE, mic: MIC }

// While recording the mic morphs from a circle to a rounded square (the Recorder's stop shape).
export const MIC_RADIUS = { idle: MIC / 2, recording: shape.largeIncreased }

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

// M3 tonal icon buttons over the terminal: a container tone, a hairline of outlineVariant so the key holds
// its edge over busy text, and a faint lift, not a dark halo.
const raised = {
  backgroundColor: colors.surfaceContainerHigh,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.outlineVariant,
  boxShadow: '0 1px 2px rgba(29,27,24,0.10)'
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
  escText: { fontSize: 14, fontWeight: '600', color: colors.onSurfaceVariant, letterSpacing: 0.25 },
  // Expressive press: the round key squares its corners and takes the next tone.
  keyPressed: { borderRadius: shape.medium, backgroundColor: colors.surfaceContainerHighest },
  up: offset(0, -REACH),
  down: offset(0, REACH),
  left: offset(-REACH, 0),
  right: offset(REACH, 0),
  // Enter is the tonal (secondaryContainer) key: marked, but quieter than the mic.
  enter: {
    backgroundColor: colors.secondaryContainer,
    borderWidth: 1.5,
    borderColor: colors.outline
  },
  centre: {
    position: 'absolute',
    left: SIZE / 2 - MIC / 2,
    top: SIZE / 2 - MIC / 2,
    width: MIC,
    height: MIC,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // The pad's one primary action: primaryContainer, the largest key.
  mic: {
    ...raised,
    backgroundColor: colors.primaryContainer,
    width: MIC,
    height: MIC,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  // On air: the recording container and a 2dp ring in every look, so silence is still obvious.
  micRecording: {
    backgroundColor: colors.recordingContainer,
    borderColor: colors.recording,
    borderWidth: 2
  },
  micDragging: { transform: [{ scale: 1.08 }], borderColor: colors.outline }
})
