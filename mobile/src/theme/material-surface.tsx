import type { ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, depth, radii } from './mobile-theme'

// No native blur: a BlurView over the terminal WebView crashed Android. Materials are
// translucent paper with a hairline rim and a soft light along the top edge.

export type MaterialVariant = 'regular' | 'thin' | 'solid'

const FILLS: Record<MaterialVariant, string> = {
  regular: colors.materialFill,
  thin: colors.materialFillThin,
  solid: colors.groupedCard
}

/** The soft light along a material's top edge. Sits under the content, never takes touches. */
export function MaterialHighlight({ radius, height = 22 }: { radius: number; height?: number }) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={[colors.materialHighlight, colors.materialHighlightFade]}
      style={[
        styles.highlight,
        { height, borderTopLeftRadius: radius, borderTopRightRadius: radius }
      ]}
    />
  )
}

/** A translucent card or bar: fill, hairline rim, top highlight and an optional faint lift. */
export function MaterialSurface({
  variant = 'regular',
  radius = radii.card,
  lifted = false,
  highlight = true,
  style,
  children
}: {
  variant?: MaterialVariant
  radius?: number
  lifted?: boolean
  highlight?: boolean
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}) {
  return (
    <View
      style={[
        styles.surface,
        { backgroundColor: FILLS[variant], borderRadius: radius },
        lifted && styles.lifted,
        style
      ]}
    >
      {highlight ? <MaterialHighlight radius={radius} /> : null}
      {children}
    </View>
  )
}

/** A soft vertical fade from `from` to clear, so a header ends without a hard cut. */
export function MaterialFade({
  from,
  to,
  height,
  style
}: {
  from: string
  to: string
  height: number
  style?: StyleProp<ViewStyle>
}) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={[from, to]}
      style={[styles.fade, { height }, style]}
    />
  )
}

export const materialStyles = StyleSheet.create({
  // Shared by surfaces that cannot use the component (e.g. a Pressable's own style).
  rim: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim
  },
  lifted: {
    boxShadow: depth.float
  },
  liftedLow: {
    boxShadow: depth.low
  }
})

const styles = StyleSheet.create({
  surface: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.materialRim
  },
  lifted: {
    boxShadow: depth.float
  },
  highlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0
  }
})
