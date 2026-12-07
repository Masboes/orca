import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors } from '../theme/mobile-theme'

const FADE_WIDTH = 28

/** Keys that scroll under a capsule's round end fade out instead of being cut at the rim. */
export function ToolbarEdgeFade() {
  return (
    <LinearGradient
      pointerEvents="none"
      style={styles.fade}
      colors={[colors.glassFillClear, colors.glassFill]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
    />
  )
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', top: 0, bottom: 0, right: 0, width: FADE_WIDTH }
})
