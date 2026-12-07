import { createContext, useContext } from 'react'
import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

/**
 * True while the glass pad is on. The frosting itself is drawn by the terminal page under each key
 * (backdrop-filter); the keys here only add a clear body, a bright rim and a highlight.
 */
export const PadGlassContext = createContext(false)

/** A key's finish: with glass on, a glass bead's highlight; otherwise the soft curve of a paper bead. */
export function PadKeyFill() {
  const glass = useContext(PadGlassContext)
  return (
    <LinearGradient
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      colors={glass ? GLASS_FINISH : PAPER_FINISH}
      locations={[0, 0.5, 1]}
    />
  )
}

// Bright light on the top curve, clear middle, a faint dark edge underneath.
const GLASS_FINISH = [
  'rgba(255,255,255,0.7)',
  'rgba(255,255,255,0.05)',
  'rgba(60,55,48,0.1)'
] as const
// Paper catches less light: a lit top, then the faintest warm shade toward the bottom edge.
const PAPER_FINISH = [
  'rgba(255,255,255,0.75)',
  'rgba(255,255,255,0)',
  'rgba(110,96,76,0.07)'
] as const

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
