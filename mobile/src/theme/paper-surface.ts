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
