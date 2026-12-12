import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Animated, PanResponder, StyleSheet, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, Mic } from 'lucide-react-native'
import { colors } from '../../theme/mobile-theme'
import { useResponsiveLayout } from '../../layout/responsive-layout'
import { triggerError, triggerMediumImpact, triggerSelection } from '../../platform/haptics'
import type { TerminalLiveAccessoryInput } from '../../terminal/terminal-live-accessory-input'
import { useVoiceLevelStream } from '../use-dictation-input-level'
import { VoiceVisualizer } from './voice-visualizers'
import { FluidOrb, fluidIconColor } from './fluid-orb'
import { GlassFill, useGlassKey } from './pad-glass'
import { usePadGlassGeometry } from './pad-glass-geometry'
import { FLUID_LOOK_PALETTES, useVoiceLook } from './voice-look'
import { usePadDeliveryFeedback } from './use-pad-delivery-feedback'
import { usePadOpacity, usePadScrollOpacity } from './pad-opacity'
import { isLiveDictationDeliveryInFlight } from '../live-dictation-delivery'
import {
  DEFAULT_PAD_POSITION,
  clampPadCentre,
  loadPadPosition,
  savePadPosition,
  type PadLayoutKey,
  type PadPosition
} from './floating-dictation-pad-position'
import { PAD, padStyles as styles } from './floating-dictation-pad-styles'
import type { PadGlassCircle } from '../../terminal/terminal-webview-contract'
import { DictationCornerArrows, DictationRing, keyInput } from './floating-pad-rings'
import { getPadWords, usePadWords, type PadWord } from './pad-words'
import { createPadWordPick } from './pad-word-pick'
import { PadWordLabels } from './pad-word-labels'

type Props = {
  // True while the user scrolls the terminal: the pad fades to the "while scrolling" opacity.
  scrolling?: boolean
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
  /** Top-right key: scroll the terminal to the user's latest prompt. */
  readonly onJumpToLastPrompt: () => void
  /** With the glass pad on: where the keys are on screen (window coordinates), or null when none show. */
  readonly onGlassGeometry?: (circles: PadGlassCircle[] | null) => void
  /** Overrides which saved position the pad uses. */
  readonly positionKey?: PadLayoutKey
  /** A slide from the mic to a key types that key's word (Settings → Voice → Pad words). */
  readonly onInsertWord?: (word: PadWord, handle: string) => void
}

const LONG_PRESS_MS = 350

/** A thumb pad on the Back gesture: the mic in the middle of an even 3×3 grid of terminal keys (Esc, Enter,
 *  Backspace, Hide, ↑/↓, to my last message, to the bottom). Back opens and closes it. */
export function FloatingDictationPad(props: Props) {
  const { enabled, dictation, backRef } = props
  const { isStarting, isRecording, isProcessing } = dictation
  const busy = isStarting || isRecording || isProcessing
  const insets = useSafeAreaInsets()
  const wide = useResponsiveLayout().isWideLayout
  const layout: PadLayoutKey = props.positionKey ?? (wide ? 'wide' : 'narrow')
  const voiceLevel = useVoiceLevelStream(isRecording)
  const voiceLook = useVoiceLook()
  const glassKey = useGlassKey()
  const padRef = useRef<View>(null)
  const micRef = useRef<View>(null)
  const { onGlassGeometry } = props
  const fluidPalette = FLUID_LOOK_PALETTES[voiceLook]
  const fluidActive = isRecording && fluidPalette !== undefined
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
  // The word slot a slide from the mic points at: undefined while not sliding, null near the mic (cancel).
  const [wordPick, setWordPick] = useState<number | null | undefined>(undefined)
  const padWords = usePadWords()
  // One direct Enter at a time.
  const sendingEnterRef = useRef(false)
  const restOpacity = usePadOpacity()
  const scrollOpacity = usePadScrollOpacity()
  const fade = useRef(new Animated.Value(restOpacity)).current
  const discardRef = useRef<() => void>(() => {})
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
      // Back opens and closes the pad; opening never starts the mic.
      if (current.open) {
        close()
      } else {
        setOpen(true)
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

  // The terminal draws frosted circles under the keys; it needs their place on screen. Hidden while dragging.
  usePadGlassGeometry(
    padRef,
    centre,
    Boolean(glassKey) && open && enabled && pane.width > 0 && !drag,
    onGlassGeometry
  )

  // The middle button: a tap toggles the mic; a long press while idle picks the pad up to move it; a slide while
  // idle picks a word.
  const micResponder = useMemo(() => {
    let dragging = false
    let moved = false
    const pick = createPadWordPick(setWordPick)
    let origin = { x: 0, y: 0 }
    let last = origin
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !dragging && !pick.isPicking(),
      onPanResponderGrant: (event) => {
        dragging = false
        moved = false
        pick.press(
          { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY },
          micRef.current?.measure.bind(micRef.current),
          live.current.props.activeHandle
        )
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
        } else if (pick.isPicking() && gesture.numberActiveTouches > 1) {
          // A second finger makes the lift point ambiguous: cancel rather than guess.
          pick.finish()
        } else if (pick.isPicking()) {
          pick.move({ x: gesture.moveX, y: gesture.moveY })
        } else if (Math.abs(gesture.dx) + Math.abs(gesture.dy) > 10) {
          moved = true
          if (!live.current.busy && live.current.props.onInsertWord) {
            pick.start({ x: gesture.moveX, y: gesture.moveY })
          }
        }
      },
      onPanResponderRelease: (event) => {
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
        } else if (pick.isPicking()) {
          const picked = pick.finish({ x: event.nativeEvent.pageX, y: event.nativeEvent.pageY })
          const word = picked ? getPadWords()[picked.slot] : undefined
          // Never ahead of a dictation's text still on its way, and only into the terminal the slide began on.
          const sameTerminal = picked?.handle && picked.handle === current.props.activeHandle
          if (word?.text && sameTerminal && !current.busy && !isLiveDictationDeliveryInFlight()) {
            current.props.onInsertWord?.(word, picked.handle!)
          }
        } else if (moved) {
          return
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
        pick.finish()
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

  // Solid while moved (the drag target stays clear); faded while the terminal scrolls, but never mid-recording.
  const targetOpacity = drag
    ? 1
    : props.scrolling && !busy
      ? Math.min(restOpacity, scrollOpacity)
      : restOpacity
  useEffect(() => {
    if (drag) {
      // Solid at once under the finger.
      fade.stopAnimation()
      fade.setValue(1)
      return
    }
    Animated.timing(fade, {
      toValue: targetOpacity,
      duration: targetOpacity < restOpacity ? 140 : 220,
      useNativeDriver: true
    }).start()
  }, [drag, fade, open, restOpacity, targetOpacity])

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="box-none"
      onLayout={(event) => setPane(event.nativeEvent.layout)}
    >
      {open && enabled && pane.width > 0 ? (
        <Animated.View
          ref={padRef}
          pointerEvents="box-none"
          accessibilityViewIsModal={false}
          style={[
            styles.pad,
            { left: centre.x - PAD.size / 2, top: centre.y - PAD.size / 2 },
            { opacity: fade }
          ]}
        >
          {isRecording ? (
            // Behind every button, in the look chosen in Settings → Voice.
            <VoiceVisualizer look={voiceLook} stream={voiceLevel} startedAt={recordingStartedAt} />
          ) : null}
          <DictationRing
            actions={keyActions}
            onEnter={pressEnter}
            onHide={() => close()}
            onDiscard={() => close(true)}
            recording={isStarting || isRecording || isProcessing}
          />
          <DictationCornerArrows
            actions={keyActions}
            onJumpToLastPrompt={props.onJumpToLastPrompt}
          />
          {wordPick !== undefined ? <PadWordLabels words={padWords} selected={wordPick} /> : null}
          <View style={styles.centre} pointerEvents="box-none">
            <View
              ref={micRef}
              {...micResponder.panHandlers}
              style={[
                styles.mic,
                glassKey,
                // After the glass rim: a red edge while recording, in every look, so silence is still obvious.
                isRecording && styles.micRecording,
                drag && styles.micDragging
              ]}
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
              onAccessibilityAction={() => {
                if (!isProcessing) {
                  // Same guard as a tap: activating while transcribing must not drop the words.
                  props.onToggleDictation()
                }
              }}
            >
              <GlassFill />
              {fluidActive && fluidPalette ? (
                <FluidOrb stream={voiceLevel} palette={fluidPalette} />
              ) : null}
              {isProcessing || isStarting ? (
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
        </Animated.View>
      ) : null}
    </View>
  )
}
