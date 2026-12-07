import { createContext, useContext, type RefObject } from 'react'
import { StyleSheet, View, type ViewProps } from 'react-native'
import { BlurTargetView, BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'

/** The view behind the pad that glass keys blur (Android blurs a BlurTargetView); null when glass is off. */
export const PadGlassContext = createContext<RefObject<View | null> | null>(null)

/**
 * A glass key's backdrop: the terminal behind it, frosted, with a light tint, a bright rim and a highlight at
 * the top. Renders nothing when glass is off, so the key keeps its solid paper look.
 */
export function GlassFill() {
  const target = useContext(PadGlassContext)
  if (!target) {
    return null
  }
  return (
    <>
      <BlurView
        blurTarget={target}
        blurMethod="dimezisBlurViewSdk31Plus"
        intensity={45}
        tint="light"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.18)']}
        locations={[0, 0.55, 1]}
      />
    </>
  )
}

/** Key style while glass is on: see-through body, bright rim, content clipped to the circle. */
export const glassKeyStyle = {
  backgroundColor: 'rgba(250, 249, 245, 0.22)',
  borderColor: 'rgba(255, 255, 255, 0.75)',
  overflow: 'hidden'
} as const

export function useGlassKey(): typeof glassKeyStyle | null {
  return useContext(PadGlassContext) ? glassKeyStyle : null
}

/**
 * The content behind the pad. With glass on it is Android's blur target; with glass off a plain View, so the
 * normal look never pays for blur. Switching remounts the content once.
 */
export function GlassTargetHost({
  enabled,
  targetRef,
  children,
  ...props
}: ViewProps & { enabled: boolean; targetRef: RefObject<View | null> }) {
  return enabled ? (
    <BlurTargetView ref={targetRef} {...props}>
      {children}
    </BlurTargetView>
  ) : (
    <View {...props}>{children}</View>
  )
}
