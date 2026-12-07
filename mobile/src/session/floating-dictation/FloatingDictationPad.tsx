import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  BackHandler,
  PanResponder,
  Pressable,
  Text,
  View,
  useWindowDimensions
} from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, CornerDownLeft, Delete, Hand, Mic, X } from 'lucide-react-native'
import { colors } from '../../theme/mobile-theme'
import { useResponsiveLayout } from '../../layout/responsive-layout'
import { triggerMediumImpact, triggerSelection, triggerSuccess } from '../../platform/haptics'
import { TERMINAL_ACCESSORY_KEY_DEFINITIONS } from '../../terminal/terminal-key-definitions'
import {
  createTerminalLiveAccessoryInput,
  type TerminalLiveAccessoryInput
} from '../../terminal/terminal-live-accessory-input'
import { useDictationInputLevel } from '../use-dictation-input-level'
import { onLiveDictationDelivered } from '../live-dictation-delivery'
import {
  clampPadCentre,
  loadPadPosition,
  savePadPosition,
  type PadLayoutKey,
  type PadPosition
} from './floating-dictation-pad-position'
import { PAD, padStyles as styles } from './floating-dictation-pad-styles'

type DictationState = {
  readonly isStarting: boolean
  readonly isRecording: boolean
  readonly isProcessing: boolean
}

type Props = {
  /** Live terminal input with dictation available; otherwise back behaves as usual and the pad stays shut. */
  readonly enabled: boolean
  readonly dictation: DictationState
  readonly onToggleDictation: () => void
  readonly sendKey: (input: TerminalLiveAccessoryInput) => void
  readonly startRepeat: (input: TerminalLiveAccessoryInput) => void
  readonly stopRepeat: () => void
}

const LONG_PRESS_MS = 350
const keyInput = (id: string) =>
  createTerminalLiveAccessoryInput(TERMINAL_ACCESSORY_KEY_DEFINITIONS.find((key) => key.id === id)!)

function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** A thumb pad summoned by the back gesture: mic in the middle; Esc, Enter, Backspace and Hide around it. */
export function FloatingDictationPad(props: Props) {
  const { enabled, dictation, onToggleDictation, sendKey, startRepeat, stopRepeat } = props
  const { isStarting, isRecording, isProcessing } = dictation
  const busy = isStarting || isRecording || isProcessing
  const window = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const layout: PadLayoutKey = useResponsiveLayout().isWideLayout ? 'wide' : 'narrow'
  const level = useDictationInputLevel(isRecording)
  const [open, setOpen] = useState(false)
  const [fraction, setFraction] = useState<PadPosition | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [inserted, setInserted] = useState(false)
  const [recordStart, setRecordStart] = useState(0)
  const [now, setNow] = useState(0)
  const pendingEnterRef = useRef(false)
  const stateRef = useRef({ open, busy, isRecording, enabled })
  stateRef.current = { open, busy, isRecording, enabled }

  useEffect(() => {
    let stale = false
    void loadPadPosition(layout).then((position) => !stale && setFraction(position))
    return () => {
      stale = true
    }
  }, [layout])

  useEffect(() => {
    if (!enabled) {
      setOpen(false)
    }
  }, [enabled])

  useEffect(() => {
    if (!isRecording) {
      return
    }
    const start = Date.now()
    setRecordStart(start)
    setNow(start)
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [isRecording])

  // ↵ during a dictation waits for its text to land, then sends; a dictation without text cancels the send.
  useEffect(
    () =>
      onLiveDictationDelivered((sent) => {
        if (sent) {
          triggerSuccess()
          setInserted(true)
          setTimeout(() => setInserted(false), 900)
        }
        if (pendingEnterRef.current) {
          pendingEnterRef.current = false
          if (sent) {
            sendKey(keyInput('enter'))
          }
          setOpen(false)
        }
      }),
    [sendKey]
  )
  useEffect(() => {
    if (busy || !pendingEnterRef.current) {
      return
    }
    const timer = setTimeout(() => (pendingEnterRef.current = false), 2_000)
    return () => clearTimeout(timer)
  }, [busy])

  const close = useCallback(() => {
    // Hiding never throws words away: a running recording stops and its text is inserted.
    if (stateRef.current.isRecording) {
      onToggleDictation()
    }
    setOpen(false)
  }, [onToggleDictation])

  useFocusEffect(
    useCallback(() => {
      if (!enabled) {
        return undefined
      }
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (stateRef.current.open) {
          close()
        } else {
          setOpen(true)
          // Swipe and talk: opening starts listening straight away.
          if (!stateRef.current.busy) {
            onToggleDictation()
          }
        }
        return true
      })
      return () => sub.remove()
    }, [close, enabled, onToggleDictation])
  )

  const centre = useMemo(() => {
    const base = fraction ?? { x: 0.88, y: 0.28 }
    return clampPadCentre(
      drag ?? { x: base.x * window.width, y: base.y * window.height },
      window,
      PAD.size,
      insets
    )
  }, [drag, fraction, insets, window])
  const centreRef = useRef(centre)
  centreRef.current = centre
  // The responder lives for the whole mount (a drag re-renders on every move); it reads current values here.
  const liveRef = useRef({ window, insets, layout, onToggleDictation })
  liveRef.current = { window, insets, layout, onToggleDictation }

  // The middle button: a tap toggles the mic; a long press while idle picks the pad up to move it.
  const micResponder = useMemo(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    let dragging = false
    let moved = false
    let origin = { x: 0, y: 0 }
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !dragging,
      onPanResponderGrant: () => {
        dragging = false
        moved = false
        origin = centreRef.current
        timer = setTimeout(() => {
          if (!stateRef.current.busy && !moved) {
            dragging = true
            triggerMediumImpact()
            setDrag(origin)
          }
        }, LONG_PRESS_MS)
      },
      onPanResponderMove: (_event, gesture) => {
        if (dragging) {
          setDrag({ x: origin.x + gesture.dx, y: origin.y + gesture.dy })
        } else if (Math.abs(gesture.dx) + Math.abs(gesture.dy) > 10) {
          moved = true
        }
      },
      onPanResponderRelease: () => {
        if (timer) {
          clearTimeout(timer)
        }
        const live = liveRef.current
        if (dragging) {
          const placed = clampPadCentre(centreRef.current, live.window, PAD.size, live.insets)
          const next = { x: placed.x / live.window.width, y: placed.y / live.window.height }
          setFraction(next)
          setDrag(null)
          savePadPosition(live.layout, next)
        } else if (!moved) {
          triggerSelection()
          live.onToggleDictation()
        }
      },
      onPanResponderTerminate: () => {
        if (timer) {
          clearTimeout(timer)
        }
        setDrag(null)
      }
    })
  }, [])

  if (!open || !enabled || fraction === null) {
    return null
  }

  const pressEnter = () => {
    triggerSelection()
    if (busy) {
      pendingEnterRef.current = true
      if (isRecording) {
        onToggleDictation()
      }
      return
    }
    sendKey(keyInput('enter'))
    setOpen(false)
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.pad, { left: centre.x - PAD.size / 2, top: centre.y - PAD.size / 2 }]}
    >
      {isRecording ? (
        <View style={styles.timerPill} pointerEvents="none">
          <View style={styles.recordDot} />
          <Text style={styles.timerText}>{formatElapsed(now - recordStart)}</Text>
        </View>
      ) : null}
      <Pressable
        style={[styles.satellite, styles.up]}
        onPress={() => {
          triggerSelection()
          sendKey(keyInput('escape'))
        }}
        accessibilityRole="button"
        accessibilityLabel="Escape: interrupt"
      >
        <Hand size={20} color={colors.textSecondary} strokeWidth={2.2} />
      </Pressable>
      <Pressable
        style={[styles.satellite, styles.left, styles.enter]}
        onPress={pressEnter}
        accessibilityRole="button"
        accessibilityLabel="Enter: send and hide"
      >
        <CornerDownLeft size={22} color={colors.bgBase} strokeWidth={2.4} />
      </Pressable>
      <Pressable
        style={[styles.satellite, styles.down]}
        onPressIn={() => {
          triggerSelection()
          startRepeat(keyInput('backspace'))
        }}
        onPressOut={stopRepeat}
        accessibilityRole="button"
        accessibilityLabel="Backspace, hold to repeat"
      >
        <Delete size={20} color={colors.textSecondary} strokeWidth={2.2} />
      </Pressable>
      <Pressable
        style={[styles.satellite, styles.right]}
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel="Hide dictation pad"
      >
        <X size={20} color={colors.textSecondary} strokeWidth={2.2} />
      </Pressable>
      <View style={styles.centre} pointerEvents="box-none">
        {isRecording ? (
          <View
            pointerEvents="none"
            style={[
              styles.pulse,
              { opacity: 0.25 + level * 0.45, transform: [{ scale: 1 + level * 0.5 }] }
            ]}
          />
        ) : null}
        <View
          {...micResponder.panHandlers}
          style={[styles.mic, isRecording && styles.micRecording, drag && styles.micDragging]}
          accessible
          accessibilityRole="button"
          accessibilityLabel={
            isRecording
              ? 'Stop dictation and insert the text'
              : isProcessing
                ? 'Transcribing'
                : 'Start dictation, long press to move the pad'
          }
          accessibilityState={{ busy: isStarting || isProcessing }}
        >
          {isProcessing || isStarting ? (
            <ActivityIndicator color={colors.textSecondary} />
          ) : inserted ? (
            <Check size={26} color={colors.statusGreen} strokeWidth={2.6} />
          ) : (
            <Mic
              size={26}
              color={isRecording ? colors.statusRed : colors.textPrimary}
              strokeWidth={2.2}
            />
          )}
        </View>
      </View>
    </View>
  )
}
