import { createContext, useContext } from 'react'
import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors } from '../../theme/mobile-theme'

/**
 * True while the glass pad is on. The frosting itself is drawn by the terminal page under each key
 * (backdrop-filter); the keys here only add a clear body, a bright rim and a highlight.
 */
export const PadGlassContext = createContext(false)

/** A key's highlight: light on the top curve of a glass bead, or of a paper bead when glass is off. */
export function GlassFill() {
  if (!useContext(PadGlassContext)) {
    // Paper bead: the same top light, softer, clipped by its own radius (the key does not clip).
    return (
      <LinearGradient
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.round]}
        colors={[colors.materialHighlight, colors.materialHighlightFade]}
        locations={[0, 0.55]}
      />
    )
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
  shadowOpacity: 0,
  boxShadow: []
} as const

export function useGlassKey(): typeof glassKeyStyle | null {
  return useContext(PadGlassContext) ? glassKeyStyle : null
}

/** Over the red recording fill: a quiet top light and a faint lower edge, so it reads as a bead. */
export function RecordingSheen() {
  return (
    <LinearGradient
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.round]}
      colors={['rgba(255,255,255,0.26)', 'rgba(255,255,255,0)', 'rgba(70,20,16,0.12)']}
      locations={[0, 0.55, 1]}
    />
  )
}

const styles = StyleSheet.create({
  round: { borderRadius: 999 }
})
