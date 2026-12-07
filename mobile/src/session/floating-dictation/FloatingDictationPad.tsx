import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, PanResponder, StyleSheet, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, CornerDownLeft, Mic } from 'lucide-react-native'
import { colors } from '../../theme/mobile-theme'
import { useResponsiveLayout } from '../../layout/responsive-layout'
import { triggerError, triggerMediumImpact, triggerSelection } from '../../platform/haptics'
import type { TerminalLiveAccessoryInput } from '../../terminal/terminal-live-accessory-input'
import { useVoiceLevelStream } from '../use-dictation-input-level'
import { VoiceVisualizer } from './voice-visualizers'
import { FluidOrb, fluidIconColor } from './fluid-orb'
import { GlassFill, useGlassKey } from './pad-glass'
import { FLUID_LOOK_PALETTES, useVoiceLook } from './voice-look'
import { usePadDeliveryFeedback } from './use-pad-delivery-feedback'
import { usePadOpacity } from './pad-opacity'
import { isLiveDictationDeliveryInFlight } from '../live-dictation-delivery'
import {
  DEFAULT_PAD_POSITION,
  clampPadCentre,
  loadPadPosition,
  savePadPosition,
  type PadLayoutKey,
  type PadPosition
} from './floating-dictation-pad-position'
import { PAD, PAD_KEY_CIRCLES, padStyles as styles } from './floating-dictation-pad-styles'
import type { PadGlassCircle } from '../../terminal/terminal-webview-contract'
import {
  ArrowRing,
  DictationCornerArrows,
  DictationRing,
  keyInput,
  SwapCorner
} from './floating-pad-rings'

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
  /** With the glass pad on: where the keys are on screen (window coordinates), or null when none show. */
  readonly onGlassGeometry?: (circles: PadGlassCircle[] | null) => void
}

const LONG_PRESS_MS = 350

/** A thumb pad on the Back gesture with two profiles: dictation (mic in the middle; Esc, Enter, Backspace,
 *  Hide around it) and arrows (Enter in the middle, a D-pad around it). Back cycles: open → arrows → closed. */
export function FloatingDictationPad(props: Props) {
  const { enabled, dictation, backRef } = props
  const { isStarting, isRecording, isProcessing } = dictation
  const busy = isStarting || isRecording || isProcessing
  const insets = useSafeAreaInsets()
  const layout: PadLayoutKey = useResponsiveLayout().isWideLayout ? 'wide' : 'narrow'
  const [profile, setProfile] = useState<'dictation' | 'arrows'>('dictation')
  const voiceLevel = useVoiceLevelStream(isRecording && profile === 'dictation')
  const voiceLook = useVoiceLook()
  const glassKey = useGlassKey()
  const padRef = useRef<View>(null)
  const { onGlassGeometry } = props
  const fluidPalette = FLUID_LOOK_PALETTES[voiceLook]
  const fluidActive = isRecording && profile === 'dictation' && fluidPalette !== undefined
  // Set in the render where recording begins (so the timer's first frame is right) and kept while the pad is
  // closed, so opening it mid-recording shows the true elapsed time.
  const recordingStartRef = useRef({ recording: false, at: 0 })
  if (isRecording && !recordingStartRef.current.recording) {
    recordingStartRef.current.at = Date.now()
  }
  recordingStartRef.current.recording = isRecording
  const recordingStartedAt = recordingStartRef.current.at
  const [open, setOpen] = useState(false)
  const [pane, setPane] = useState({ width: 0, height: 0 })
  const [fraction, setFraction] = useState<{ layout: PadLayoutKey; position: PadPosition }>({
    layout,
    position: DEFAULT_PAD_POSITION
  })
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  // One direct Enter at a time.
  const sendingEnterRef = useRef(false)
  const opacity = usePadOpacity()
  const discardRef = useRef<() => void>(() => {})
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
      // Discard also drops a transcription still on its way, so it can never be typed or sent. While idle
      // there is nothing of this recording to drop, and an older transcript must still arrive.
      if (
        discard &&
        (current.isStarting || current.isRecording || current.props.dictation.isProcessing)
      ) {
        discardRef.current()
      }
      if (
        current.isStarting ||
        (discard && (current.isRecording || current.props.dictation.isProcessing))
      ) {
        current.props.onCancelDictation()
      } else if (current.isRecording) {
        current.props.onToggleDictation()
      }
      hide()
    },
    [hide]
  )

  const { inserted, discardCurrentRecording } = usePadDeliveryFeedback(
    live,
    isStarting || isRecording
  )
  discardRef.current = discardCurrentRecording

  useEffect(
    () => () => {
      live.current.props.stopRepeat()
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current)
      }
    },
    []
  )

  // Leaving the screen closes the pad and drops a recording in progress, so nothing is typed or sent in the
  // background. A brief loss of eligibility (a reconnect) only hides the pad; it comes back as it was.
  useFocusEffect(
    useCallback(
      () => () => {
        if (live.current.open) {
          close(true)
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
      // Back opens the pad in the last profile and closes it again; opening never starts the mic.
      if (current.open) {
        close()
      } else {
        setOpen(true)
      }
      return true
    }
  })

  const swapProfile = () => {
    const current = live.current
    if (current.profile === 'dictation') {
      // The arrows take over: a running recording stops and is inserted, a starting mic is cancelled.
      if (current.isStarting) {
        current.props.onCancelDictation()
      } else if (current.isRecording) {
        current.props.onToggleDictation()
      }
    }
    current.props.stopRepeat()
    setProfile(current.profile === 'dictation' ? 'arrows' : 'dictation')
  }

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

  // The terminal draws frosted circles under the keys; it needs their place on screen. Hidden while dragging.
  const glassVisible = Boolean(glassKey) && open && enabled && pane.width > 0 && !drag
  useEffect(() => {
    if (!onGlassGeometry) {
      return
    }
    if (!glassVisible) {
      onGlassGeometry(null)
      return
    }
    let stale = false
    const frame = requestAnimationFrame(() => {
      padRef.current?.measureInWindow((x, y) => {
        if (stale) {
          return
        }
        const middle = PAD.size / 2
        onGlassGeometry(
          PAD_KEY_CIRCLES[profile].map((key) => ({
            x: x + middle + key.dx,
            y: y + middle + key.dy,
            r: key.r
          }))
        )
      })
    })
    return () => {
      stale = true
      cancelAnimationFrame(frame)
    }
  }, [centre.x, centre.y, glassVisible, onGlassGeometry, profile])
  useEffect(() => () => onGlassGeometry?.(null), [onGlassGeometry])

  // The middle button: a tap toggles the mic; a long press while idle picks the pad up to move it.
  const micResponder = useMemo(() => {
    let dragging = false
    let moved = false
    // The profile the press began in decides its action, so a Back swipe mid-press cannot turn it into Enter.
    let pressProfile: 'dictation' | 'arrows' = 'dictation'
    let origin = { x: 0, y: 0 }
    let last = origin
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !dragging,
      onPanResponderGrant: () => {
        dragging = false
        moved = false
        pressProfile = live.current.profile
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
        } else if (moved || pressProfile !== current.profile) {
          return
        } else if (current.profile === 'arrows') {
          // The arrows' middle is Enter: choose the option, then hide.
          triggerSelection()
          sendEnterRef.current()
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

  // Sends Enter, never ahead of a dictation's text. The pad stays open: only ✕ and Back close it.
  const sendEnter = () => {
    if (sendingEnterRef.current || busy || isLiveDictationDeliveryInFlight()) {
      return
    }
    sendingEnterRef.current = true
    void Promise.resolve(props.sendKey(keyInput('enter'), props.activeHandle ?? undefined))
      .then((ok) => {
        if (ok === false) {
          triggerError()
        }
      })
      .catch(() => triggerError())
      .finally(() => {
        sendingEnterRef.current = false
      })
  }
  const sendEnterRef = useRef(sendEnter)
  sendEnterRef.current = sendEnter

  // ↵ while talking stops and inserts the text; the next ↵ sends it. Nothing is queued across dictations.
  const pressEnter = () => {
    if (isStarting || isProcessing || isLiveDictationDeliveryInFlight()) {
      return
    }
    triggerSelection()
    if (isRecording) {
      props.onToggleDictation()
      return
    }
    sendEnter()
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
          ref={padRef}
          pointerEvents="box-none"
          accessibilityViewIsModal={false}
          style={[
            styles.pad,
            { left: centre.x - PAD.size / 2, top: centre.y - PAD.size / 2 },
            // Solid while moved, so the drag target stays clear.
            { opacity: drag ? 1 : opacity }
          ]}
        >
          {isRecording && profile === 'dictation' ? (
            // Behind every button, in the look chosen in Settings → Voice.
            <VoiceVisualizer look={voiceLook} stream={voiceLevel} startedAt={recordingStartedAt} />
          ) : null}
          {profile === 'dictation' ? (
            <>
              <DictationRing
                actions={keyActions}
                onEnter={pressEnter}
                onHide={() => close()}
                onDiscard={() => close(true)}
              />
              <DictationCornerArrows actions={keyActions} />
            </>
          ) : (
            <ArrowRing actions={keyActions} />
          )}
          <SwapCorner profile={profile} onSwap={swapProfile} />
          <View style={styles.centre} pointerEvents="box-none">
            <View
              {...micResponder.panHandlers}
              style={[
                styles.mic,
                glassKey,
                profile === 'arrows' && styles.enter,
                // After the glass rim: a red edge while recording, in every look, so silence is still obvious.
                isRecording && profile === 'dictation' && styles.micRecording,
                drag && styles.micDragging
              ]}
              accessible
              accessibilityRole="button"
              accessibilityLabel={
                profile === 'arrows'
                  ? 'Enter, long press to move the pad'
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
                  sendEnter()
                } else if (!isProcessing) {
                  // Same guard as a tap: activating while transcribing must not drop the words.
                  props.onToggleDictation()
                }
              }}
            >
              <GlassFill />
              {fluidActive && fluidPalette ? (
                <FluidOrb stream={voiceLevel} palette={fluidPalette} />
              ) : null}
              {profile === 'arrows' ? (
                <CornerDownLeft size={28} color={colors.textPrimary} strokeWidth={2.4} />
              ) : isProcessing || isStarting ? (
                <ActivityIndicator color={colors.textSecondary} />
              ) : inserted ? (
                <Check size={26} color={colors.statusGreen} strokeWidth={2.6} />
              ) : (
                <Mic
                  size={26}
                  color={
                    fluidActive && fluidPalette
                      ? fluidIconColor(fluidPalette)
                      : isRecording
                        ? colors.statusRed
                        : colors.textPrimary
                  }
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
