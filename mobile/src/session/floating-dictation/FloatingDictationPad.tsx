import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, PanResponder, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, CornerDownLeft, Mic } from 'lucide-react-native'
import { colors } from '../../theme/mobile-theme'
import { useResponsiveLayout } from '../../layout/responsive-layout'
import {
  triggerError,
  triggerMediumImpact,
  triggerSelection,
  triggerSuccess
} from '../../platform/haptics'
import type { TerminalLiveAccessoryInput } from '../../terminal/terminal-live-accessory-input'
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
import { ArrowRing, DictationRing, keyInput } from './floating-pad-rings'

type Props = {
  /** Live terminal input that can send; otherwise Back leaves the session as usual. */
  readonly enabled: boolean
  readonly activeHandle: string | null
  readonly dictation: { isStarting: boolean; isRecording: boolean; isProcessing: boolean }
  readonly onToggleDictation: () => void
  readonly onCancelDictation: () => void
  readonly sendKey: (input: TerminalLiveAccessoryInput, handle?: string) => Promise<boolean> | void
  readonly startRepeat: (input: TerminalLiveAccessoryInput) => void
  readonly stopRepeat: () => void
  /** The session's one Back handler asks the pad first; true means the pad took the gesture. */
  readonly backRef: { current: () => boolean }
}

const LONG_PRESS_MS = 350

function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** A thumb pad on the Back gesture with two profiles: dictation (mic in the middle; Esc, Enter, Backspace,
 *  Hide around it) and arrows (Enter in the middle, a D-pad around it). Back cycles: open → arrows → closed. */
export function FloatingDictationPad(props: Props) {
  const { enabled, dictation, backRef } = props
  const { isStarting, isRecording, isProcessing } = dictation
  const busy = isStarting || isRecording || isProcessing
  const insets = useSafeAreaInsets()
  const layout: PadLayoutKey = useResponsiveLayout().isWideLayout ? 'wide' : 'narrow'
  const level = useDictationInputLevel(isRecording)
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState<'dictation' | 'arrows'>('dictation')
  const [pane, setPane] = useState({ width: 0, height: 0 })
  const [fraction, setFraction] = useState<{ layout: PadLayoutKey; position: PadPosition }>({
    layout,
    position: DEFAULT_PAD_POSITION
  })
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [inserted, setInserted] = useState(false)
  const [recordStart, setRecordStart] = useState(0)
  const [now, setNow] = useState(0)
  // The delivery ↵ asked to submit: the pad hides once exactly that delivery is done.
  const closeOnDeliveryRef = useRef<number | null>(null)
  const insertedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const live = useRef({ props, open, profile, busy, isStarting, isRecording, pane, insets, layout })
  live.current = { props, open, profile, busy, isStarting, isRecording, pane, insets, layout }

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
    if (busy || closeOnDeliveryRef.current === null) {
      return
    }
    const timer = setTimeout(() => {
      if (!isLiveDictationDeliveryInFlight()) {
        closeOnDeliveryRef.current = null
        requestDictationSubmit(false)
      }
    }, 3_000)
    return () => clearTimeout(timer)
  }, [busy])

  // Hides without touching the dictation: ends a held key repeat and any drag.
  const hide = useCallback(() => {
    live.current.props.stopRepeat()
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
    }
    setDrag(null)
    setOpen(false)
  }, [])
  const hideRef = useRef(hide)
  hideRef.current = hide

  // Hiding never throws words away unless asked: a recording stops and its text is inserted.
  const close = useCallback(
    (discard = false) => {
      const current = live.current
      // A queued ↵ belongs to the open pad: hiding it means the text is inserted but not sent.
      requestDictationSubmit(false)
      closeOnDeliveryRef.current = null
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
      onLiveDictationDelivered((sent, seq) => {
        if (sent) {
          triggerSuccess()
          setInserted(true)
          if (insertedTimerRef.current) {
            clearTimeout(insertedTimerRef.current)
          }
          insertedTimerRef.current = setTimeout(() => setInserted(false), 900)
        }
        if (closeOnDeliveryRef.current === seq) {
          closeOnDeliveryRef.current = null
          // A failed text or Enter keeps the pad open, so ↵ can be pressed again.
          if (sent) {
            hide()
          }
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
      if (!current.open) {
        // Opening never starts the mic; only the middle button does.
        setProfile('dictation')
        setOpen(true)
      } else if (current.profile === 'dictation') {
        // The arrows take over: a running recording stops and is inserted, a starting mic is cancelled,
        // and a queued ↵ is dropped (the arrows' own ↵ decides now).
        requestDictationSubmit(false)
        closeOnDeliveryRef.current = null
        if (current.isStarting) {
          current.props.onCancelDictation()
        } else if (current.isRecording) {
          current.props.onToggleDictation()
        }
        current.props.stopRepeat()
        setProfile('arrows')
      } else {
        close()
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
        } else if (moved) {
          return
        } else if (current.profile === 'arrows') {
          // The arrows' middle is Enter: choose the option, then hide.
          requestDictationSubmit(false)
          triggerSelection()
          current.props.sendKey(keyInput('enter'), current.props.activeHandle ?? undefined)
          hideRef.current()
        } else if (!current.props.dictation.isProcessing) {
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
    if (isStarting || closeOnDeliveryRef.current !== null) {
      return
    }
    triggerSelection()
    if (isRecording || isProcessing || isLiveDictationDeliveryInFlight()) {
      // The delivery that types this dictation's text sends Enter after it, to the same terminal.
      closeOnDeliveryRef.current = requestDictationSubmit(
        isRecording || isProcessing ? 'next' : 'latest'
      )
      if (isRecording) {
        props.onToggleDictation()
      }
      return
    }
    // A direct Enter (also a retry after a failed one) closes only once it went out.
    void Promise.resolve(props.sendKey(keyInput('enter'), props.activeHandle ?? undefined)).then(
      (ok) => (ok === false ? triggerError() : hide())
    )
  }

  const keyActions = {
    sendKey: (input: TerminalLiveAccessoryInput) => props.sendKey(input),
    startRepeat: props.startRepeat,
    stopRepeat: props.stopRepeat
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
          {isRecording && profile === 'dictation' ? (
            <View style={styles.timerPill} pointerEvents="none">
              <View style={styles.recordDot} />
              <Text style={styles.timerText}>{formatElapsed(now - recordStart)}</Text>
            </View>
          ) : null}
          {profile === 'dictation' ? (
            <DictationRing
              actions={keyActions}
              onEnter={pressEnter}
              onHide={() => close()}
              onDiscard={() => close(true)}
            />
          ) : (
            <ArrowRing actions={keyActions} />
          )}
          <View style={styles.centre} pointerEvents="box-none">
            {isRecording && profile === 'dictation' ? (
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
              style={[
                styles.mic,
                profile === 'arrows' && styles.enter,
                isRecording && profile === 'dictation' && styles.micRecording,
                drag && styles.micDragging
              ]}
              accessible
              accessibilityRole="button"
              accessibilityLabel={
                profile === 'arrows'
                  ? 'Enter: choose and hide, long press to move the pad'
                  : isRecording
                    ? 'Stop dictation and insert the text'
                    : isProcessing
                      ? 'Transcribing'
                      : 'Start dictation, long press to move the pad'
              }
              accessibilityState={{ busy: profile === 'dictation' && (isStarting || isProcessing) }}
              accessibilityActions={[{ name: 'activate' }]}
              onAccessibilityAction={() => {
                if (profile === 'arrows') {
                  requestDictationSubmit(false)
                  props.sendKey(keyInput('enter'), props.activeHandle ?? undefined)
                  hide()
                } else if (!isProcessing) {
                  // Same guard as a tap: activating while transcribing must not drop the words.
                  props.onToggleDictation()
                }
              }}
            >
              {profile === 'arrows' ? (
                <CornerDownLeft size={28} color={colors.bgBase} strokeWidth={2.4} />
              ) : isProcessing || isStarting ? (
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
