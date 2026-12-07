import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  Blur,
  Canvas,
  Circle,
  ColorMatrix,
  Fill,
  Group,
  LinearGradient,
  Paint,
  vec
} from '@shopify/react-native-skia'
import {
  Easing,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
  type SharedValue
} from 'react-native-reanimated'
import type { VoiceLevelStream } from '../use-dictation-input-level'
import { colors } from '../../theme/mobile-theme'

const SIZE = 60
const C = SIZE / 2

export type FluidPalette = 'mist' | 'mono' | 'vivid'

type PaletteSpec = {
  /** Top-to-bottom gradient over the liquid; null keeps each blob's own colour. */
  gradient: readonly [string, string] | null
  /** rgba() with the alpha left out: the button tints this colour a little as the voice gets louder. */
  backdrop: string
  backdropAlpha: readonly [number, number]
  icon: string
  /** Edge softness: more blur and a gentler alpha curve give a misty edge instead of a crisp liquid one. */
  blur: number
  edge: readonly [number, number]
  /** Opacity of a paper-white film over the liquid: frosted glass, so only a moving silhouette shows. */
  frost: number
}

const PALETTES: Record<FluidPalette, PaletteSpec> = {
  mist: {
    gradient: ['#cfc8bc', '#968f83'],
    backdrop: '120, 112, 100',
    backdropAlpha: [0, 0.05],
    // Clay, like the idle-to-recording change in every other look: a silent recording must still be obvious.
    icon: colors.accentClay,
    blur: 14,
    edge: [1.6, 0],
    frost: 0.42
  },
  mono: {
    gradient: ['#a8a296', '#5f5a52'],
    backdrop: '90, 84, 76',
    backdropAlpha: [0.04, 0.1],
    icon: '#ffffff',
    blur: 7,
    edge: [6, -1.8],
    frost: 0
  },
  vivid: {
    gradient: null,
    backdrop: '190, 104, 74',
    backdropAlpha: [0.12, 0.3],
    icon: '#ffffff',
    blur: 5,
    edge: [22, -9],
    frost: 0
  }
}

/** The mic icon colour that reads on top of this palette. */
export function fluidIconColor(palette: FluidPalette): string {
  return PALETTES[palette].icon
}

// Four blobs that drift on their own paths and merge like ink in water.
// Terracotta to sand: alive, but in the earth tones of the rest of the app.
const BLOBS = [
  { color: '#bf6447', radius: 15, orbit: 7, speed: 0.9, phase: 0 },
  { color: '#d4876a', radius: 13, orbit: 9, speed: -1.25, phase: 2.1 },
  { color: '#e0a983', radius: 11, orbit: 11, speed: 1.6, phase: 4.2 },
  { color: '#a24e3a', radius: 12, orbit: 8, speed: -0.7, phase: 1.3 }
] as const

// Blur then an alpha curve: overlapping blobs fuse into one liquid shape ("goo"); a steep curve gives a crisp
// edge, a gentle one a soft, misty edge.
function gooMatrix([gain, offset]: readonly [number, number]): number[] {
  return [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, gain, offset]
}

function Blob({
  index,
  time,
  level
}: {
  index: number
  time: SharedValue<number>
  level: SharedValue<number>
}) {
  const blob = BLOBS[index]!
  // Small and close together in silence; big, wide and lively with the voice.
  const cx = useDerivedValue(() => {
    const angle = time.value * blob.speed + blob.phase
    return C + Math.cos(angle) * blob.orbit * (0.35 + level.value * 1.4)
  })
  const cy = useDerivedValue(() => {
    const angle = time.value * blob.speed * 1.3 + blob.phase
    return C + Math.sin(angle) * blob.orbit * (0.35 + level.value * 1.4)
  })
  const r = useDerivedValue(() => blob.radius * (0.5 + level.value * 1.05))
  return <Circle cx={cx} cy={cy} r={r} color={blob.color} />
}

/**
 * Inside the mic button while recording: liquid that swells, spreads, speeds up and darkens the button a little
 * with the voice, and nearly rests in silence. Runs on the UI thread (Skia + Reanimated).
 */
export function FluidOrb({ stream, palette }: { stream: VoiceLevelStream; palette: FluidPalette }) {
  const spec = PALETTES[palette]
  const level = useSharedValue(0)
  const time = useSharedValue(0)
  useEffect(
    () =>
      stream.subscribe((next) => {
        level.value = withTiming(next, { duration: 100, easing: Easing.out(Easing.quad) })
      }),
    [level, stream]
  )
  useFrameCallback((frame) => {
    const seconds = (frame.timeSincePreviousFrame ?? 16) / 1000
    time.value += seconds * (0.3 + level.value * 3.5)
  })
  const [low, high] = spec.backdropAlpha
  const backdrop = useDerivedValue(
    () => `rgba(${spec.backdrop}, ${low + level.value * (high - low)})`
  )
  return (
    <View style={styles.clip} pointerEvents="none">
      <Canvas style={styles.canvas}>
        <Fill color={backdrop} />
        <Group
          layer={
            <Paint>
              <Blur blur={spec.blur} />
              <ColorMatrix matrix={gooMatrix(spec.edge)} />
            </Paint>
          }
        >
          {BLOBS.map((_, index) => (
            <Blob key={index} index={index} time={time} level={level} />
          ))}
          {spec.gradient ? (
            // Paints the gradient only where the blobs are, before the goo sharpens their edge.
            <Fill blendMode="srcIn">
              <LinearGradient start={vec(0, 0)} end={vec(0, SIZE)} colors={[...spec.gradient]} />
            </Fill>
          ) : null}
        </Group>
        {spec.frost > 0 ? <Fill color={`rgba(250, 249, 245, ${spec.frost})`} /> : null}
      </Canvas>
    </View>
  )
}

const styles = StyleSheet.create({
  clip: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: SIZE / 2,
    overflow: 'hidden'
  },
  canvas: { width: SIZE, height: SIZE }
})
