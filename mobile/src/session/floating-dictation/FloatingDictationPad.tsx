import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native'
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
import {
  isLiveDictationDeliveryInFlight,
  onLiveDictationDelivered,
  requestDictationSubmit
} from '../live-dictation-delivery'
import {
  DEFAULT_PAD_POSITION,
  clampPadCentre,
  loadPadPosition,
  savePadPosition,
  type PadLayoutKey,
  type PadPosition
} from './floating-dictation-pad-position'
import { PAD, padStyles as styles } from './floating-dictation-pad-styles'

type Props = {
  /** Live terminal input that can send; otherwise Back leaves the session as usual. */
  readonly enabled: boolean
  readonly activeHandle: string | null
  readonly dictation: { isStarting: boolean; isRecording: boolean; isProcessing: boolean }
  readonly onToggleDictation: () => void
  readonly onCancelDictation: () => void
  readonly sendKey: (input: TerminalLiveAccessoryInput, handle?: string) => void
  readonly startRepeat: (input: TerminalLiveAccessoryInput) => void
  readonly stopRepeat: () => void
  /** The session's one Back handler asks the pad first; true means the pad took the gesture. */
  readonly backRef: { current: () => boolean }
}

const LONG_PRESS_MS = 350
const keyInput = (id: string) =>
  createTerminalLiveAccessoryInput(TERMINAL_ACCESSORY_KEY_DEFINITIONS.find((key) => key.id === id)!)

function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** A thumb pad on the Back gesture: mic in the middle; Esc, Enter, Backspace and Hide around it. */
export function FloatingDictationPad(props: Props) {
  const { enabled, dictation, backRef } = props
  const { isStarting, isRecording, isProcessing } = dictation
  const busy = isStarting || isRecording || isProcessing
  const insets = useSafeAreaInsets()
  const layout: PadLayoutKey = useResponsiveLayout().isWideLayout ? 'wide' : 'narrow'
  const level = useDictationInputLevel(isRecording)
  const [open, setOpen] = useState(false)
  const [pane, setPane] = useState({ width: 0, height: 0 })
  const [fraction, setFraction] = useState<{ layout: PadLayoutKey; position: PadPosition }>({
    layout,
    position: DEFAULT_PAD_POSITION
  })
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [inserted, setInserted] = useState(false)
  const [recordStart, setRecordStart] = useState(0)
  const [now, setNow] = useState(0)
  // Set when ↵ asked the running dictation to submit: the pad hides once that delivery is done.
  const closeOnDeliveryRef = useRef(false)
  const insertedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const live = useRef({ props, open, busy, isStarting, isRecording, pane, insets, layout })
  live.current = { props, open, busy, isStarting, isRecording, pane, insets, layout }

  useEffect(() => {
    let stale = false
    void loadPadPosition(layout).then((position) => !stale && setFraction({ layout, position }))
    return () => {
      stale = true
    }
  }, [layout])

  useEffect(() => {
    if (!isRecording) {
      setRecordStart(0)
      setNow(0)
      return
    }
    const start = Date.now()
    setRecordStart(start)
    setNow(start)
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [isRecording])

  // A dictation that ended without text (no speech, error) leaves nothing to submit: free ↵ again.
  useEffect(() => {
    if (busy || !closeOnDeliveryRef.current) {
      return
    }
    const timer = setTimeout(() => {
      if (!isLiveDictationDeliveryInFlight()) {
        closeOnDeliveryRef.current = false
        requestDictationSubmit(false)
      }
    }, 3_000)
    return () => clearTimeout(timer)
  }, [busy])

  // Hides without touching the dictation: ends a held Backspace and any drag.
  const hide = useCallback(() => {
    live.current.props.stopRepeat()
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
    }
    setDrag(null)
    setOpen(false)
  }, [])

  // Hiding never throws words away unless asked: a recording stops and its text is inserted.
  const close = useCallback(
    (discard = false) => {
      const current = live.current
      // A queued ↵ belongs to the open pad: hiding it means the text is inserted but not sent.
      requestDictationSubmit(false)
      closeOnDeliveryRef.current = false
      if (current.isStarting || (discard && current.isRecording)) {
        current.props.onCancelDictation()
      } else if (current.isRecording) {
        current.props.onToggleDictation()
      }
      hide()
    },
    [hide]
  )

  useEffect(
    () =>
      onLiveDictationDelivered((sent) => {
        if (sent) {
          triggerSuccess()
          setInserted(true)
          if (insertedTimerRef.current) {
            clearTimeout(insertedTimerRef.current)
          }
          insertedTimerRef.current = setTimeout(() => setInserted(false), 900)
        }
        if (closeOnDeliveryRef.current) {
          closeOnDeliveryRef.current = false
          hide()
        }
      }),
    [hide]
  )

  useEffect(
    () => () => {
      requestDictationSubmit(false)
      live.current.props.stopRepeat()
      for (const timer of [insertedTimerRef.current, longPressTimerRef.current]) {
        if (timer) {
          clearTimeout(timer)
        }
      }
    },
    []
  )

  // Losing eligibility or focus closes the pad the same safe way.
  useEffect(() => {
    if (!enabled && live.current.open) {
      close()
    }
  }, [close, enabled])
  useFocusEffect(
    useCallback(
      () => () => {
        if (live.current.open) {
          close()
        }
      },
      [close]
    )
  )

  useEffect(() => {
    backRef.current = () => {
      const current = live.current
      if (!current.props.enabled) {
        return false
      }
      if (current.open) {
        close()
      } else {
        setOpen(true)
        // Swipe and talk: opening starts listening straight away.
        if (!current.busy) {
          current.props.onToggleDictation()
        }
      }
      return true
    }
  })

  const centre = useMemo(() => {
    const base = fraction.layout === layout ? fraction.position : DEFAULT_PAD_POSITION
    return clampPadCentre(
      drag ?? { x: base.x * pane.width, y: base.y * pane.height },
      pane,
      PAD.size,
      insets
    )
  }, [drag, fraction, insets, layout, pane])
  const centreRef = useRef(centre)
  centreRef.current = centre

  // The middle button: a tap toggles the mic; a long press while idle picks the pad up to move it.
  const micResponder = useMemo(() => {
    let dragging = false
    let moved = false
    let origin = { x: 0, y: 0 }
    let last = origin
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !dragging,
      onPanResponderGrant: () => {
        dragging = false
        moved = false
        origin = centreRef.current
        last = origin
        longPressTimerRef.current = setTimeout(() => {
          if (!live.current.busy && !moved && live.current.open) {
            dragging = true
            triggerMediumImpact()
            setDrag(origin)
          }
        }, LONG_PRESS_MS)
      },
      onPanResponderMove: (_event, gesture) => {
        if (dragging) {
          last = { x: origin.x + gesture.dx, y: origin.y + gesture.dy }
          setDrag(last)
        } else if (Math.abs(gesture.dx) + Math.abs(gesture.dy) > 10) {
          moved = true
        }
      },
      onPanResponderRelease: () => {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current)
        }
        const current = live.current
        if (dragging) {
          // From the last move itself, not the last render, so the pad stays exactly where it was dropped.
          const placed = clampPadCentre(last, current.pane, PAD.size, current.insets)
          const position = { x: placed.x / current.pane.width, y: placed.y / current.pane.height }
          setFraction({ layout: current.layout, position })
          setDrag(null)
          savePadPosition(current.layout, position)
        } else if (!moved && !current.props.dictation.isProcessing) {
          // A tap while transcribing is ignored; cancelling there would silently drop the words.
          triggerSelection()
          current.props.onToggleDictation()
        }
      },
      onPanResponderTerminate: () => {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current)
        }
        setDrag(null)
      }
    })
  }, [])

  const pressEnter = () => {
    // While starting there is nothing to stop yet; once queued, repeat taps change nothing.
    if (isStarting || closeOnDeliveryRef.current) {
      return
    }
    triggerSelection()
    if (isRecording || isProcessing || isLiveDictationDeliveryInFlight()) {
      // The delivery that types this dictation's text sends Enter after it, to the same terminal.
      requestDictationSubmit(true)
      closeOnDeliveryRef.current = true
      if (isRecording) {
        props.onToggleDictation()
      }
      return
    }
    props.sendKey(keyInput('enter'), props.activeHandle ?? undefined)
    hide()
  }

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="box-none"
      onLayout={(event) => setPane(event.nativeEvent.layout)}
    >
      {open && enabled && pane.width > 0 ? (
        <View
          pointerEvents="box-none"
          accessibilityViewIsModal={false}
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
              props.sendKey(keyInput('escape'))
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
              props.startRepeat(keyInput('backspace'))
            }}
            onPressOut={props.stopRepeat}
            accessibilityRole="button"
            accessibilityLabel="Backspace, hold to repeat"
            accessibilityActions={[{ name: 'activate' }]}
            onAccessibilityAction={() => props.sendKey(keyInput('backspace'))}
          >
            <Delete size={20} color={colors.textSecondary} strokeWidth={2.2} />
          </Pressable>
          <Pressable
            style={[styles.satellite, styles.right]}
            onPress={() => close()}
            onLongPress={() => {
              // An accidental swipe: throw the recording away instead of inserting it.
              triggerMediumImpact()
              close(true)
            }}
            accessibilityRole="button"
            accessibilityLabel="Hide the pad"
            accessibilityHint="Long press to discard the recording"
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
              accessibilityActions={[{ name: 'activate' }]}
              onAccessibilityAction={() => props.onToggleDictation()}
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
      ) : null}
    </View>
  )
}
