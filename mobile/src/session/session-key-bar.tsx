import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { MaterialSurface } from '../theme/material-surface'
import { KEY_BAR_RADIUS } from './mobile-session-command-input-styles'
import { styles } from './mobile-session-styles'

/** The bottom row as a floating glass capsule: session chip, keyboard, image and the key scroller. */
export function SessionKeyBar({
  style,
  children
}: {
  style?: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <MaterialSurface radius={KEY_BAR_RADIUS} style={[styles.accessoryBar, style]}>
      {children}
    </MaterialSurface>
  )
}
