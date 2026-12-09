import { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, type LayoutChangeEvent } from 'react-native'
import { useFullscreenMode } from '../layout/fullscreen-mode'
import { useScreenFocused } from '../layout/pad-overlay'
import { useSidebarDockedRight } from '../layout/sidebar-side'
import { useSidebarScrolling } from '../layout/sidebar-scroll'
import { setSessionBottomBarHidden, useSessionBottomBarHidden } from './session-bottom-bar'
import { triggerSelection } from '../platform/haptics'

const BAR_SLIDE_MS = 180

/** The session's edges: the bottom row, and the top edge and pad layer beside a right-hand sidebar. */
export function useSessionEdgeLayout(args: {
  keyboardHeight: number
  // No terminal page to tap (a terminal still loading): the row stays, so the session chip stays reachable.
  barZoneReady: boolean
  dictationBusy: boolean
}) {
  const { keyboardHeight, barZoneReady, dictationBusy } = args
  const hidden = useSessionBottomBarHidden()
  const [barHeight, setBarHeight] = useState(40)
  // The row always floats over the terminal's bottom, so showing or hiding it never resizes the PTY: the
  // terminal slides up past it instead. With the keyboard up it always shows (keys, dismiss, preview).
  const keyboardUp = keyboardHeight > 0
  const visible = keyboardUp || !hidden || !barZoneReady
  const shown = useRef(new Animated.Value(visible ? 1 : 0)).current
  useEffect(() => {
    Animated.timing(shown, {
      toValue: visible ? 1 : 0,
      duration: BAR_SLIDE_MS,
      useNativeDriver: true
    }).start()
  }, [shown, visible])
  const onBarLayout = useCallback((e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height
    if (height > 0) {
      setBarHeight(height)
    }
  }, [])
  const hiddenRef = useRef(hidden)
  hiddenRef.current = hidden
  const toggleBar = useCallback(() => {
    triggerSelection()
    void setSessionBottomBarHidden(!hiddenRef.current).catch(() => {})
  }, [])

  const dockedRight = useSidebarDockedRight()
  const fullscreen = useFullscreenMode()
  const focused = useScreenFocused()
  const sidebarScrolling = useSidebarScrolling()
  // Moving the pad between the layer and the pane remounts it, which drops a recording: a fold or rotation
  // mid-dictation waits until it ends. Leaving the screen still moves it (and cancels, as intended).
  const padOverSidebarRef = useRef(dockedRight && focused)
  if (!dictationBusy || !focused) {
    padOverSidebarRef.current = dockedRight && focused
  }
  return {
    barHeight,
    barStyle: {
      opacity: shown,
      transform: [
        { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [barHeight, 0] }) }
      ]
    },
    barPointerEvents: visible ? ('auto' as const) : ('none' as const),
    // How far the shown row covers the terminal's bottom (above the keyboard when that is up).
    barCover: visible ? barHeight : 0,
    onBarLayout,
    toggleBar,
    // Full screen beside a right-hand sidebar: the camera sits above the sidebar, the terminal takes the top edge.
    topEdges: dockedRight && fullscreen ? ([] as const) : (['top'] as const),
    padOverSidebar: padOverSidebarRef.current,
    // A pad over the sidebar fades while the sidebar scrolls, as it does over the terminal.
    sidebarScrolling: padOverSidebarRef.current && sidebarScrolling
  }
}

/** Slides a terminal pane up by `lift`, animated, so the bottom row can come and go without a resize. */
export function useAnimatedBarLift(lift: number): { slide: Animated.Value; settledLift: number } {
  const value = useRef(new Animated.Value(-lift)).current
  // The lift once the slide ended: what the glass pad measures against.
  const [settledLift, setSettledLift] = useState(lift)
  useEffect(() => {
    Animated.timing(value, {
      toValue: -lift,
      duration: BAR_SLIDE_MS,
      useNativeDriver: true
    }).start(({ finished }) => {
      if (finished) {
        setSettledLift(lift)
      }
    })
  }, [lift, value])
  return { slide: value, settledLift }
}
