import { createContext, useContext } from 'react'
import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

/**
 * True while the glass pad is on. The frosting itself is drawn by the terminal page under each key
 * (backdrop-filter); the keys here only add a clear body, a bright rim and a highlight.
 */
export const PadGlassContext = createContext(false)

// Light from above on a paper bead: a bright top curve fading to a warm shade at the bottom edge.
const PAPER_BEAD = [
  'rgba(255,255,255,0.85)',
  'rgba(255,255,255,0)',
  'rgba(110,90,60,0.07)'
] as const
// A glass bead: bright light on the top curve, clear middle, a faint dark edge underneath.
const GLASS_BEAD = [
  'rgba(255,255,255,0.7)',
  'rgba(255,255,255,0.05)',
  'rgba(60,55,48,0.1)'
] as const

/** The light inside a pad key: a paper bead, or a glass highlight while glass is on. */
export function PadKeyFill() {
  const glass = useContext(PadGlassContext)
  return (
    <LinearGradient
      pointerEvents="none"
      style={styles.fill}
      colors={glass ? GLASS_BEAD : PAPER_BEAD}
      locations={glass ? [0, 0.5, 1] : [0, 0.55, 1]}
    />
  )
}

// Its own radius, because a paper key does not clip its children and the corners would show.
const styles = StyleSheet.create({ fill: { ...StyleSheet.absoluteFillObject, borderRadius: 999 } })

/** Key style while glass is on: see-through body, bright rim, content clipped to the circle. */
// No elevation: under a see-through body Android's shadow shows through as a grey disc.
export const glassKeyStyle = {
  backgroundColor: 'rgba(250, 249, 245, 0.08)',
  borderColor: 'rgba(255, 255, 255, 0.9)',
  borderWidth: 1.5,
  overflow: 'hidden',
  elevation: 0,
  shadowOpacity: 0
} as const

export function useGlassKey(): typeof glassKeyStyle | null {
  return useContext(PadGlassContext) ? glassKeyStyle : null
}
