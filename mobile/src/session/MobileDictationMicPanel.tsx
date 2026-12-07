import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { Mic } from 'lucide-react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { useDictationInputLevel } from './use-dictation-input-level'

type DictationState = {
  readonly isStarting: boolean
  readonly isRecording: boolean
  readonly isProcessing: boolean
}

type Props = {
  readonly dictation: DictationState
  readonly canDictate: boolean
  /** Toggle: tap starts and the next tap stops. Hold: press and hold to record, release to stop. */
  readonly mode: 'toggle' | 'hold'
  /** Start, stop, or (while transcribing) cancel. */
  readonly onToggle: () => void
  readonly onPressIn: () => void
  readonly onPressOut: () => void
  readonly onCancel: () => void
}

// Relative bar heights, so the meter reads as a voice shape rather than one block.
const BAR_SHAPE = [0.55, 0.85, 1, 0.75, 0.5]

function formatElapsed(ms: number): string {
  const total = Math.floor(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** The right-hand part of the live input bar: one tap starts dictation, the next stops and inserts the text. */
export function MobileDictationMicPanel({
  dictation,
  canDictate,
  mode,
  onToggle,
  onPressIn,
  onPressOut,
  onCancel
}: Props) {
  const { isStarting, isRecording, isProcessing } = dictation
  const level = useDictationInputLevel(isRecording)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!isRecording) {
      setStartedAt(null)
      return
    }
    // Both clocks start together, so the first frame reads 0:00 instead of a negative time.
    const start = Date.now()
    setStartedAt(start)
    setNow(start)
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [isRecording])

  const active = isStarting || isRecording || isProcessing
  const enabled = canDictate || active
  const label = isRecording
    ? 'Tap to stop'
    : isProcessing
      ? 'Transcribing'
      : isStarting
        ? 'Starting'
        : mode === 'hold'
          ? 'Hold to dictate'
          : 'Dictate'

  return (
    <Pressable
      style={({ pressed }) => [
        styles.panel,
        isRecording && styles.panelRecording,
        pressed && styles.panelPressed,
        !enabled && styles.panelDisabled
      ]}
      disabled={!enabled}
      onPress={mode === 'toggle' ? onToggle : undefined}
      onPressIn={mode === 'hold' ? onPressIn : undefined}
      onPressOut={mode === 'hold' ? onPressOut : undefined}
      onLongPress={mode === 'toggle' && active ? onCancel : undefined}
      accessibilityRole="button"
      accessibilityLabel={
        isRecording
          ? 'Stop dictation and insert the text'
          : isProcessing
            ? 'Transcribing, tap to cancel'
            : isStarting
              ? 'Starting dictation'
              : 'Start dictation'
      }
      accessibilityState={{ busy: isStarting || isProcessing, disabled: !enabled }}
      accessibilityHint={active ? 'Long press to cancel' : undefined}
    >
      <View style={styles.top}>
        {isRecording ? (
          <>
            <View style={styles.recordDot} />
            <Text style={styles.timer}>
              {formatElapsed(startedAt === null ? 0 : Math.max(0, now - startedAt))}
            </Text>
            <View style={styles.meter}>
              {BAR_SHAPE.map((shape, index) => (
                <View
                  key={index}
                  style={[styles.bar, { height: 3 + Math.round(13 * shape * level) }]}
                />
              ))}
            </View>
          </>
        ) : isProcessing || isStarting ? (
          <ActivityIndicator size="small" color={colors.textSecondary} />
        ) : (
          <Mic size={16} color={colors.textSecondary} strokeWidth={2.2} />
        )}
      </View>
      <Text style={[styles.label, isRecording && styles.labelRecording]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  panel: {
    flex: 3,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingHorizontal: spacing.xs,
    borderLeftWidth: 1,
    borderLeftColor: colors.borderSubtle
  },
  panelRecording: { backgroundColor: colors.bgPanel },
  panelPressed: { backgroundColor: colors.borderSubtle },
  panelDisabled: { opacity: 0.45 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 16 },
  recordDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.statusRed },
  timer: {
    color: colors.textPrimary,
    fontSize: typography.metaSize,
    fontFamily: typography.monoFamily,
    fontVariant: ['tabular-nums']
  },
  meter: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 16 },
  bar: { width: 3, borderRadius: 1.5, backgroundColor: colors.textSecondary },
  label: { color: colors.textSecondary, fontSize: 10, fontWeight: '600' },
  labelRecording: { color: colors.textPrimary }
})
