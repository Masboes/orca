import { useMemo, useRef } from 'react'
import { Animated, PanResponder, useWindowDimensions } from 'react-native'

// A sideways swipe on the sidebar switches to the next or previous server. The header owns the switch (it
// knows the servers and how to replace the page); the sidebar only reports the gesture. Keyed by server:
// an older server page can stay mounted under the visible one, and its header must not take the swipe.
type SwipeHandler = (direction: 1 | -1) => void
const handlers = new Map<string, SwipeHandler>()

export function setServerSwipeHandler(hostId: string, next: SwipeHandler): () => void {
  handlers.set(hostId, next)
  return () => {
    if (handlers.get(hostId) === next) {
      handlers.delete(hostId)
    }
  }
}

// Strict: only a clearly sideways move claims the touch, so a vertical scroll that drifts never switches.
const CLAIM_DX = 24
const SIDEWAYS_RATIO = 2.5
const SWITCH_DX = 90
// Android's back gesture owns the screen edges.
const EDGE_ZONE = 32

/** Pan handlers and a follow-the-finger offset for the sidebar. */
export function useServerSwipe(enabled: boolean, hostId: string) {
  const offset = useRef(new Animated.Value(0)).current
  const { width } = useWindowDimensions()
  const widthRef = useRef(width)
  widthRef.current = width
  // PanResponder restarts dx at the grant; keep what the finger moved before it so the threshold is total travel.
  const claimDxRef = useRef(0)
  const responder = useMemo(
    () =>
      PanResponder.create({
        // x0 is only set at grant; before it, the start is where the finger is minus how far it moved.
        onMoveShouldSetPanResponderCapture: (_event, g) => {
          const claim =
            enabled &&
            handlers.has(hostId) &&
            g.moveX - g.dx > EDGE_ZONE &&
            g.moveX - g.dx < widthRef.current - EDGE_ZONE &&
            Math.abs(g.dx) > CLAIM_DX &&
            Math.abs(g.dx) > SIDEWAYS_RATIO * Math.abs(g.dy)
          if (claim) {
            claimDxRef.current = g.dx
          }
          return claim
        },
        onPanResponderMove: (_event, g) => offset.setValue((claimDxRef.current + g.dx) * 0.35),
        onPanResponderRelease: (_event, gesture) => {
          const g = { ...gesture, dx: claimDxRef.current + gesture.dx }
          Animated.spring(offset, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start()
          if (
            Math.abs(g.dx) > SWITCH_DX ||
            (Math.abs(g.vx) > 0.6 && Math.abs(g.dx) > CLAIM_DX * 2)
          ) {
            // Swipe left for the next server, right for the previous one, like turning pages.
            handlers.get(hostId)?.(g.dx < 0 ? 1 : -1)
          }
        },
        onPanResponderTerminate: () =>
          Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start()
      }),
    [enabled, hostId, offset]
  )
  return { panHandlers: responder.panHandlers, style: { transform: [{ translateX: offset }] } }
}
