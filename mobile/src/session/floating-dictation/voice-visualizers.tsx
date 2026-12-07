import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import { colors, typography } from '../../theme/mobile-theme'
import type { VoiceLevelStream } from '../use-dictation-input-level'
import { MIC_RADIUS, PAD } from './floating-dictation-pad-styles'
import { useGlassKey } from './pad-glass'
import { FLUID_LOOK_PALETTES, useTalkTimerShown, type VoiceLook } from './voice-look'

const MIC = 60
const CENTRE = PAD.size / 2
const BAR_COUNT = 20
const BAR_RADIUS = MIC / 2 + 10
const BAR_LENGTH = 16
const RIPPLE_LIMIT = 5

/** `startedAt`: when this recording began, so a pad opened mid-recording shows the true time. */
type VisualizerProps = { stream: VoiceLevelStream; startedAt: number }

function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** How long this recording runs: a blinking red dot and a clear mono count. Mounted only while recording. */
function TalkTimerClock({ start }: { start: number }) {
  const [now, setNow] = useState(() => Date.now())
  const blink = useRef(new Animated.Value(1)).current
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250)
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0.25, duration: 600, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 600, useNativeDriver: true })
      ])
    )
    loop.start()
    return () => {
      clearInterval(timer)
      loop.stop()
    }
  }, [blink])
  return (
    <View style={styles.timerPill} pointerEvents="none">
      <Animated.View style={[styles.recordDot, { opacity: blink }]} />
      <Text style={styles.timerText}>{formatElapsed(now - start)}</Text>
    </View>
  )
}

/** The clock only when "Show talk timer" is on in Settings → Voice. */
function TalkTimer(props: { start: number }) {
  return useTalkTimerShown() ? <TalkTimerClock {...props} /> : null
}

/** Bars around the mic, each with its own sway, that jump with every syllable. */
function RadialEqualizer({ stream, startedAt }: VisualizerProps) {
  const bars = useRef(Array.from({ length: BAR_COUNT }, () => new Animated.Value(0.2))).current
  useEffect(() => {
    const phases = bars.map((_, i) => i * 1.7)
    return stream.subscribe((level) => {
      const t = Date.now() / 180
      bars.forEach((bar, i) => {
        // A per-bar wobble keeps the ring alive instead of pulsing as one block.
        const sway = 0.55 + 0.45 * Math.abs(Math.sin(t + phases[i]!))
        Animated.timing(bar, {
          toValue: 0.2 + level * 1.6 * sway,
          duration: 90,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true
        }).start()
      })
    })
  }, [bars, stream])
  return (
    <>
      {bars.map((bar, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={[
            styles.bar,
            {
              transform: [
                { rotate: `${(360 / BAR_COUNT) * i}deg` },
                { translateY: -BAR_RADIUS - BAR_LENGTH / 2 },
                { scaleY: bar }
              ]
            }
          ]}
        />
      ))}
      <TalkTimer start={startedAt} />
    </>
  )
}

/** Part of the button itself: a thin red edge around the mic that brightens and swells a little with the voice,
 *  smoothed over ~a quarter second so it breathes instead of flickering. */
function SubtleEdge({ stream, startedAt }: VisualizerProps) {
  const squared = !useGlassKey()
  const level = useRef(new Animated.Value(0)).current
  useEffect(
    () =>
      stream.subscribe((next) => {
        Animated.timing(level, {
          toValue: next,
          duration: 260,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true
        }).start()
      }),
    [level, stream]
  )
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.edge,
          squared && styles.edgeSquared,
          {
            opacity: level.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
            transform: [{ scale: level.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }]
          }
        ]}
      />
      <TalkTimer start={startedAt} />
    </>
  )
}

/** A soft glow that follows the voice, and a ring that spreads out from the mic on each loud syllable. */
function Ripples({ stream, startedAt }: VisualizerProps) {
  const squared = !useGlassKey()
  const glow = useRef(new Animated.Value(0)).current
  const [rings, setRings] = useState<{ id: number; progress: Animated.Value }[]>([])
  useEffect(() => {
    let previous = 0
    let lastRing = 0
    let nextId = 0
    return stream.subscribe((level) => {
      Animated.timing(glow, { toValue: level, duration: 90, useNativeDriver: true }).start()
      const now = Date.now()
      if (level > 0.35 && level - previous > 0.1 && now - lastRing > 180) {
        lastRing = now
        const progress = new Animated.Value(0)
        const id = nextId++
        setRings((current) => [...current.slice(-(RIPPLE_LIMIT - 1)), { id, progress }])
        Animated.timing(progress, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true
        }).start(() => setRings((current) => current.filter((ring) => ring.id !== id)))
      }
      previous = level
    })
  }, [glow, stream])
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.glow,
          squared && styles.glowSquared,
          {
            opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.6] }),
            transform: [
              { scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.25] }) }
            ]
          }
        ]}
      />
      {rings.map(({ id, progress }) => (
        <Animated.View
          key={id}
          pointerEvents="none"
          style={[
            styles.ring,
            squared && styles.ringSquared,
            {
              opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
              transform: [
                { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 2.4] }) }
              ]
            }
          ]}
        />
      ))}
      <TalkTimer start={startedAt} />
    </>
  )
}

/** The voice feedback behind the pad's buttons while recording, in the look chosen in Settings → Voice. */
export function VoiceVisualizer({ look, ...props }: VisualizerProps & { look: VoiceLook }) {
  if (FLUID_LOOK_PALETTES[look]) {
    // The orb itself lives inside the mic button; only the optional timer sits behind the pad.
    return <TalkTimer start={props.startedAt} />
  }
  if (look === 'equalizer') {
    return <RadialEqualizer {...props} />
  }
  if (look === 'ripples') {
    return <Ripples {...props} />
  }
  return <SubtleEdge {...props} />
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: CENTRE - 1.5,
    top: CENTRE - BAR_LENGTH / 2,
    width: 3,
    height: BAR_LENGTH,
    borderRadius: 1.5,
    backgroundColor: colors.recording,
    opacity: 0.85
  },
  glow: {
    position: 'absolute',
    left: CENTRE - (MIC + 18) / 2,
    top: CENTRE - (MIC + 18) / 2,
    width: MIC + 18,
    height: MIC + 18,
    borderRadius: (MIC + 18) / 2,
    backgroundColor: colors.recording
  },
  edge: {
    position: 'absolute',
    left: CENTRE - (MIC + 8) / 2,
    top: CENTRE - (MIC + 8) / 2,
    width: MIC + 8,
    height: MIC + 8,
    borderRadius: (MIC + 8) / 2,
    borderWidth: 3,
    borderColor: colors.recording
  },
  ring: {
    position: 'absolute',
    left: CENTRE - MIC / 2,
    top: CENTRE - MIC / 2,
    width: MIC,
    height: MIC,
    borderRadius: MIC / 2,
    borderWidth: 2,
    borderColor: colors.recording
  },
  // The halos follow the mic's recording shape (a rounded square unless glass keeps it round).
  edgeSquared: { borderRadius: MIC_RADIUS.recording + 4 },
  glowSquared: { borderRadius: MIC_RADIUS.recording + 9 },
  ringSquared: { borderRadius: MIC_RADIUS.recording },
  timerPill: {
    position: 'absolute',
    top: -34,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.recordingContainer
  },
  recordDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.recording },
  timerText: {
    color: colors.onRecordingContainer,
    fontSize: 14,
    fontWeight: '600',
    fontFamily: typography.monoFamily,
    fontVariant: ['tabular-nums']
  }
})
