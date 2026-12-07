import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { Blur, Canvas, Circle, ColorMatrix, Fill, Group, Paint } from '@shopify/react-native-skia'
import {
  Easing,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
  type SharedValue
} from 'react-native-reanimated'
import type { VoiceLevelStream } from '../use-dictation-input-level'

const SIZE = 64
const C = SIZE / 2

// Warm liquid: four blobs that drift on their own paths and merge like ink in water.
const BLOBS = [
  { color: '#e5383b', radius: 15, orbit: 7, speed: 0.9, phase: 0 },
  { color: '#ff6b4a', radius: 13, orbit: 9, speed: -1.25, phase: 2.1 },
  { color: '#ff9f43', radius: 11, orbit: 11, speed: 1.6, phase: 4.2 },
  { color: '#c9184a', radius: 12, orbit: 8, speed: -0.7, phase: 1.3 }
] as const

// Blur then a steep alpha curve: overlapping blobs fuse into one smooth, sharp-edged liquid shape ("goo").
const GOO = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 22, -9]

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
  const cx = useDerivedValue(() => {
    const angle = time.value * blob.speed + blob.phase
    return C + Math.cos(angle) * blob.orbit * (0.6 + level.value * 0.9)
  })
  const cy = useDerivedValue(() => {
    const angle = time.value * blob.speed * 1.3 + blob.phase
    return C + Math.sin(angle) * blob.orbit * (0.6 + level.value * 0.9)
  })
  const r = useDerivedValue(() => blob.radius * (0.75 + level.value * 0.75))
  return <Circle cx={cx} cy={cy} r={r} color={blob.color} />
}

/**
 * Inside the mic button while recording: liquid blobs that swell, speed up and brighten with the voice and almost
 * rest in silence. Runs on the UI thread (Skia + Reanimated), so a busy JS thread does not stutter it.
 */
export function FluidOrb({ stream }: { stream: VoiceLevelStream }) {
  const level = useSharedValue(0)
  const time = useSharedValue(0)
  useEffect(
    () =>
      stream.subscribe((next) => {
        level.value = withTiming(next, { duration: 140, easing: Easing.out(Easing.quad) })
      }),
    [level, stream]
  )
  useFrameCallback((frame) => {
    const seconds = (frame.timeSincePreviousFrame ?? 16) / 1000
    // Calm drift in silence, lively motion while talking.
    time.value += seconds * (0.5 + level.value * 3)
  })
  const backdrop = useDerivedValue(() => `rgba(229, 56, 59, ${0.12 + level.value * 0.18})`)
  return (
    <View style={styles.clip} pointerEvents="none">
      <Canvas style={styles.canvas}>
        <Fill color={backdrop} />
        <Group
          layer={
            <Paint>
              <Blur blur={5} />
              <ColorMatrix matrix={GOO} />
            </Paint>
          }
        >
          {BLOBS.map((_, index) => (
            <Blob key={index} index={index} time={time} level={level} />
          ))}
        </Group>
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
