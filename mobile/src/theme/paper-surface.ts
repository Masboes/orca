import { StyleSheet, type ViewStyle } from 'react-native'
import { colors, radii } from './mobile-theme'

// A sheet of fresh paper on the ivory page: one step lighter, a hairline edge, no shadow.
export const paperCard = {
  backgroundColor: colors.surfaceElevated,
  borderRadius: radii.card,
  borderWidth: 1,
  borderColor: colors.borderSubtle,
  overflow: 'hidden'
} as const satisfies ViewStyle

// The rule between rows inside a paper card.
export const paperRule = {
  height: StyleSheet.hairlineWidth,
  backgroundColor: colors.borderSubtle
} as const satisfies ViewStyle

// A small round key: the same paper, pill-shaped. Pressed state darkens to bgRaised.
export const paperBead = {
  backgroundColor: colors.surfaceElevated,
  borderRadius: 999,
  borderWidth: 1,
  borderColor: colors.borderSubtle
} as const satisfies ViewStyle

// Every switch: a paper thumb that moves onto a slate track, so on and off differ in more than position.
export const paperSwitch = {
  trackColor: { false: colors.controlTrackOff, true: colors.textPrimary },
  thumbColor: colors.surfaceElevated,
  ios_backgroundColor: colors.controlTrackOff
} as const

// Segmented choice: an oat track holding a fresh-paper pill for the chosen option.
export const paperSegments = {
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgRaised,
    borderRadius: 999,
    padding: 3
  },
  // Every segment reserves the edge, so choosing one never shifts its neighbours.
  segment: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent'
  },
  segmentOn: { backgroundColor: colors.surfaceElevated, borderColor: colors.borderSubtle }
} as const satisfies Record<string, ViewStyle>
