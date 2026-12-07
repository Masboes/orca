import { createContext, useContext } from 'react'
import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

/**
 * True while the glass pad is on. The frosting itself is drawn by the terminal page under each key
 * (backdrop-filter); the keys here only add a clear body, a bright rim and a highlight.
 */
export const PadGlassContext = createContext(false)

/** A glass key's highlight: brighter at the top, like light on a curved glass bead. Nothing when glass is off. */
export function GlassFill() {
  if (!useContext(PadGlassContext)) {
    return null
  }
  return (
    <LinearGradient
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      colors={['rgba(255,255,255,0.5)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.14)']}
      locations={[0, 0.55, 1]}
    />
  )
}

/** Key style while glass is on: see-through body, bright rim, content clipped to the circle. */
export const glassKeyStyle = {
  backgroundColor: 'rgba(250, 249, 245, 0.12)',
  borderColor: 'rgba(255, 255, 255, 0.8)',
  overflow: 'hidden'
} as const

export function useGlassKey(): typeof glassKeyStyle | null {
  return useContext(PadGlassContext) ? glassKeyStyle : null
}
