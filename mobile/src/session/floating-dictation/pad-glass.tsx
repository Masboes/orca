import { createContext, useContext } from 'react'
import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GlassSpecular } from '../../theme/glass-surface'

/**
 * True while the glass pad is on. The frosting itself is drawn by the terminal page under each key
 * (backdrop-filter); the keys here only add a clear body, a bright rim and a highlight.
 */
export const PadGlassContext = createContext(false)

/** A key's highlight: a specular rim on a paper bead, or with the glass pad on, light on a curved glass bead. */
export function GlassFill({ dim = false }: { dim?: boolean }) {
  if (!useContext(PadGlassContext)) {
    // Dimmed on the red recording fill, where a full white rim read as a ring.
    return <GlassSpecular radius={999} strength={dim ? 0.3 : 1} />
  }
  // A glass bead: bright light on the top curve, clear middle, a faint dark edge underneath.
  return (
    <LinearGradient
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      colors={['rgba(255,255,255,0.7)', 'rgba(255,255,255,0.05)', 'rgba(60,55,48,0.1)']}
      locations={[0, 0.5, 1]}
    />
  )
}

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
