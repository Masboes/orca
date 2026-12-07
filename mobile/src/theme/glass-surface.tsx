import { useState, type ReactNode } from 'react'
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle
} from 'react-native'
import { LinearGradient as FadeGradient } from 'expo-linear-gradient'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { colors, depth } from './mobile-theme'

// No native blur: a BlurView over the terminal WebView crashed Android. Glass here is a translucent fill,
// a hairline edge, a specular rim that is bright on top and fades down the sides, and a soft warm lift.

export type GlassVariant = 'bar' | 'sheet'

const FILLS: Record<GlassVariant, string> = {
  bar: colors.glassFill,
  sheet: colors.glassFillSheet
}

let gradientSeq = 0

/** The light caught by the glass's top edge. Draws over the content, never takes touches. */
/**
 * `strength` scales the light, so a dark tinted button gets a faint rim rather than a white ring. `topOnly` draws
 * just the light along the top edge, in a short band: Android's SVG view keeps a bitmap of its whole size, and a
 * full-height sheet would hold several megabytes for a rim that is invisible below its top curve anyway.
 */
export function GlassSpecular({
  radius,
  strength = 1,
  topOnly = false
}: {
  radius: number
  strength?: number
  topOnly?: boolean
}) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [id] = useState(() => `glass-specular-${++gradientSeq}`)
  const band = radius * 2
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    if (!size || size.w !== width || size.h !== height) {
      setSize({ w: width, h: height })
    }
  }
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {size && size.w > 0 && size.h > 0 ? (
        <Svg width={size.w} height={topOnly ? Math.min(size.h, band) : size.h}>
          <Defs>
            {topOnly ? (
              <LinearGradient id={id} x1="0" y1="0" x2="0" y2={band} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={colors.glassSpecular} stopOpacity={strength} />
                <Stop offset="1" stopColor={colors.glassSpecular} stopOpacity={0} />
              </LinearGradient>
            ) : (
              <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.glassSpecular} stopOpacity={strength} />
                <Stop offset="0.45" stopColor={colors.glassSpecular} stopOpacity={0} />
                <Stop offset="1" stopColor={colors.glassSpecular} stopOpacity={0.35 * strength} />
              </LinearGradient>
            )}
          </Defs>
          <Rect
            x={0.75}
            y={0.75}
            width={size.w - 1.5}
            height={size.h - 1.5}
            rx={Math.max(0, Math.min(radius, size.h / 2, size.w / 2) - 0.75)}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={1.5}
          />
        </Svg>
      ) : null}
    </View>
  )
}

/** A floating glass layer: the session toolbar, a sheet, a floating button. Content goes inside. */
export function GlassSurface({
  variant = 'bar',
  radius,
  lifted = true,
  style,
  children
}: {
  variant?: GlassVariant
  radius: number
  lifted?: boolean
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}) {
  return (
    <View
      style={[
        styles.surface,
        { backgroundColor: FILLS[variant], borderRadius: radius },
        lifted && (variant === 'sheet' ? styles.liftedSheet : styles.lifted),
        style
      ]}
    >
      {children}
      <GlassSpecular radius={radius} />
    </View>
  )
}

/** Where scrolled content slides under a bar's round end: it fades into the glass instead of being cut. */
export function GlassEndFade({ radius }: { radius: number }) {
  return (
    <FadeGradient
      pointerEvents="none"
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      colors={[colors.glassFillFade, colors.glassFill]}
      style={[
        styles.endFade,
        { width: radius + 8, borderTopRightRadius: radius, borderBottomRightRadius: radius }
      ]}
    />
  )
}

export const glassStyles = StyleSheet.create({
  // For a Pressable or Animated.View that cannot be a GlassSurface itself.
  edge: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassEdge
  },
  lifted: { boxShadow: depth.float }
})

const styles = StyleSheet.create({
  surface: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassEdge
  },
  lifted: { boxShadow: depth.float },
  liftedSheet: { boxShadow: depth.sheet },
  endFade: { position: 'absolute', top: 0, bottom: 0, right: 0 }
})
