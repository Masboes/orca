// Material 3 Expressive scales: shape, type and motion. Values follow the
// Jetpack Compose M3 token files, so the app reads like a current Android app.

import type { TextStyle } from 'react-native'

// Corner radii. `full` is larger than any control so a pill stays a pill.
export const shape = {
  none: 0,
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  largeIncreased: 20,
  extraLarge: 28,
  extraLargeIncreased: 32,
  extraExtraLarge: 48,
  full: 999
} as const

// Segmented ("connected") lists and button groups: big outer corners, small
// inner corners, a 2 dp gap instead of a divider line.
export const segmented = {
  outer: shape.largeIncreased,
  inner: shape.extraSmall,
  gap: 2
} as const

type TypeRole = Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing'>

export const typeScale = {
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '400', letterSpacing: 0 },
  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '400', letterSpacing: 0 },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '500', letterSpacing: 0.15 },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.5 },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.25 },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },
  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '500', letterSpacing: 0.5 },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '500', letterSpacing: 0.5 }
} as const satisfies Record<string, TypeRole>

// Expressive springs (M3 gives damping ratio and stiffness at mass 1), as the
// physics config Reanimated's `withSpring` takes: damping = ratio * 2 * sqrt(stiffness).
// Spatial springs move things and may overshoot a little; effects springs fade and recolor and never do.
const spring = (dampingRatio: number, stiffness: number) => ({
  stiffness,
  damping: dampingRatio * 2 * Math.sqrt(stiffness),
  mass: 1
})

export const springs = {
  spatialFast: spring(0.6, 800),
  spatialDefault: spring(0.8, 380),
  spatialSlow: spring(0.8, 200),
  effectsFast: spring(1, 3800),
  effectsDefault: spring(1, 1600),
  effectsSlow: spring(1, 800)
} as const

// Corners for item `index` of a segmented list of `count` items: the group's
// outer corners are large, the joins between items small.
export function segmentCorners(
  index: number,
  count: number
): {
  borderTopLeftRadius: number
  borderTopRightRadius: number
  borderBottomLeftRadius: number
  borderBottomRightRadius: number
} {
  const top = index === 0 ? segmented.outer : segmented.inner
  const bottom = index === count - 1 ? segmented.outer : segmented.inner
  return {
    borderTopLeftRadius: top,
    borderTopRightRadius: top,
    borderBottomLeftRadius: bottom,
    borderBottomRightRadius: bottom
  }
}
