import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { Animated, Easing, PanResponder, StyleSheet, View, useWindowDimensions } from 'react-native'
import { usePathname } from 'expo-router'
import { HostVerifyProbe } from '../components/HostProtocolGate'
import { isHostVerified } from '../transport/verified-hosts'
import { sortHostsByName } from '../transport/host-catalog-selection'
import { loadHosts } from '../transport/host-store'
import { isServerSwipe, swipeCompletes, switchServerFrom } from './server-swipe'

// The docked sidebar as a strip of servers in the header's order: the neighbours are already rendered (and
// their compatibility checked) beside the current one, so a swipe slides the next server in and the switch
// after it has nothing left to load. No wrap-around: the strip has ends, like pages.
export function SidebarServerCarousel({
  hostId,
  width,
  renderHost
}: {
  hostId: string
  width: number
  renderHost: (hostId: string) => ReactNode
}) {
  const [hostIds, setHostIds] = useState<string[]>([hostId])
  // Back from Settings (a rename re-sorts, a removal shrinks the list) changes the path, so it reloads too.
  const pathname = usePathname()
  useEffect(() => {
    let stale = false
    void loadHosts()
      .then((profiles) => {
        if (!stale) {
          setHostIds(sortHostsByName(profiles).map((host) => host.id))
        }
      })
      .catch(() => {})
    return () => {
      stale = true
    }
    // A new server (pairing) arrives with a route to it, so the list reloads per current server.
  }, [hostId, pathname])

  // A neighbour renders (and so sends requests) only once its own compatibility check passed; until then
  // only the probe runs, and the swipe cannot reach it.
  const [, setVerdicts] = useState(0)
  const onVerdict = useCallback(() => setVerdicts((n) => n + 1), [])

  const index = Math.max(0, hostIds.indexOf(hostId))
  const ids = hostIds.includes(hostId) ? hostIds : [hostId]
  const x = useRef(new Animated.Value(-index * width)).current
  const settlingRef = useRef(false)
  // Lands with the route: after a swipe the strip already sits at the new index, so this changes nothing.
  useLayoutEffect(() => {
    if (!settlingRef.current) {
      x.setValue(-index * width)
    }
  }, [index, width, x])

  const { width: windowWidth } = useWindowDimensions()
  const reachable = ids.map((id) => id === hostId || isHostVerified(id))
  const stateRef = useRef({ index, ids, reachable, width, windowWidth, hostId })
  stateRef.current = { index, ids, reachable, width, windowWidth, hostId }
  // PanResponder restarts dx at the grant; keep the travel before it so the strip and threshold use the total.
  const claimDxRef = useRef(0)

  const responder = useMemo(() => {
    const neighbour = (dx: number) => {
      const s = stateRef.current
      const target = s.index + (dx < 0 ? 1 : -1)
      return target >= 0 && target < s.ids.length && s.reachable[target] ? target : null
    }
    const offsetFor = (dx: number) => {
      const s = stateRef.current
      // Past the strip's ends the sidebar only gives a little; never further than the one mounted neighbour.
      const travel = neighbour(dx) === null ? dx * 0.25 : Math.max(-s.width, Math.min(s.width, dx))
      return -s.index * s.width + travel
    }
    const settle = (toIndex: number, then?: () => void) => {
      settlingRef.current = true
      Animated.timing(x, {
        toValue: -toIndex * stateRef.current.width,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }).start(({ finished }) => {
        settlingRef.current = false
        // A new drag stopped this slide: that drag decides, so no switch from here.
        if (!finished) {
          return
        }
        if (then) {
          then()
          return
        }
        // The sidebar may have changed width mid-slide; land on the current page at the width it has now.
        x.setValue(-stateRef.current.index * stateRef.current.width)
      })
    }
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_event, g) => {
        const claim =
          stateRef.current.ids.length > 1 && isServerSwipe(g, stateRef.current.windowWidth)
        if (claim) {
          claimDxRef.current = g.dx
        }
        return claim
      },
      onPanResponderMove: (_event, g) => x.setValue(offsetFor(claimDxRef.current + g.dx)),
      onPanResponderRelease: (_event, g) => {
        const s = stateRef.current
        const dx = claimDxRef.current + g.dx
        const target = neighbour(dx)
        if (target === null || !swipeCompletes(dx, g.vx, s.width)) {
          settle(s.index)
          return
        }
        const from = s.hostId
        const to = s.ids[target]
        settle(target, () => {
          if (!switchServerFrom(from, to)) {
            settle(stateRef.current.index)
          } else if (stateRef.current.width !== s.width) {
            x.setValue(-target * stateRef.current.width)
          }
        })
      },
      onPanResponderTerminate: () => settle(stateRef.current.index)
    })
  }, [x])

  return (
    <View style={styles.viewport} {...responder.panHandlers}>
      {/* As wide as all pages: Android only delivers native touches (a list's scroll) inside a parent's box,
      so a page outside the strip's own width would take taps but never scroll. */}
      <Animated.View
        style={[styles.strip, { width: ids.length * width, transform: [{ translateX: x }] }]}
      >
        {ids.map((id, i) =>
          // The current server and its neighbours stay mounted, keyed by server, so a switch keeps them.
          Math.abs(i - index) <= 1 ? (
            <View key={id} style={[styles.page, { left: i * width, width }]}>
              {reachable[i] ? renderHost(id) : null}
              {i !== index ? <HostVerifyProbe hostId={id} onVerdict={onVerdict} /> : null}
            </View>
          ) : null
        )}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    overflow: 'hidden'
  },
  strip: {
    flex: 1,
    alignSelf: 'flex-start'
  },
  page: {
    position: 'absolute',
    top: 0,
    bottom: 0
  }
})
