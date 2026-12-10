import { useFocusEffect, usePathname, useRouter } from 'expo-router'
import { Check, ChevronDown, House, Monitor, Settings } from 'lucide-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { statusDotColor } from '../components/StatusDot'
import { triggerSelection } from '../platform/haptics'
import { useSidebarDockedRight } from '../layout/sidebar-side'
import { setServerSwipeHandler } from './server-swipe'
import { requestSessionRestore } from '../worktree/last-session-by-host'
import { colors, spacing } from '../theme/mobile-theme'
import type { ConnectionVerdict } from '../transport/connection-health'
import { sortHostsByName } from '../transport/host-catalog-selection'
import { loadHosts } from '../transport/host-store'
import type { ConnectionState, HostProfile } from '../transport/types'
import { useHostPicture } from './host-pictures'

/** A host's picture, or the monitor icon when it has none (or it no longer loads). */
export function HostPictureBadge({ hostId, size }: { hostId: string; size: number }) {
  const picture = useHostPicture(hostId)
  const [failed, setFailed] = useState<string | null>(null)
  const box = { width: size, height: size, borderRadius: Math.round(size * 0.28) }
  return (
    <View style={[styles.badge, box]}>
      {picture && failed !== picture ? (
        <Image source={{ uri: picture }} style={box} onError={() => setFailed(picture)} />
      ) : (
        <Monitor size={Math.round(size * 0.55)} color={colors.textSecondary} />
      )}
    </View>
  )
}

type Anchor = { x: number; y: number; width: number; height: number }

/**
 * The host screen's title. Every server shows as a small picture in a fixed order (by name): tap another one
 * to switch at once; the current one carries the connection status. The name opens a small list in place with
 * full names, All servers (the home page) and Settings.
 */
export function HostSwitcherButton({
  hostId,
  hostName,
  connState,
  verdict
}: {
  hostId: string
  hostName: string
  connState: ConnectionState
  verdict?: ConnectionVerdict
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [hosts, setHosts] = useState<HostProfile[]>([])
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const rowRef = useRef<View>(null)
  // Beside the camera (a right-hand sidebar's top-left corner) the pictures and name sit in the middle.
  const dockedRight = useSidebarDockedRight()
  // measureInWindow is below the status bar; the translucent modal starts at the screen's top.
  const insets = useSafeAreaInsets()

  const { width: windowWidth, height: windowHeight } = useWindowDimensions()
  const refresh = useCallback((isStale: () => boolean) => {
    void loadHosts()
      .then((profiles) => {
        if (!isStale()) {
          setHosts(sortHostsByName(profiles))
        }
      })
      .catch(() => {})
  }, [])

  useFocusEffect(
    useCallback(() => {
      let stale = false
      refresh(() => stale)
      return () => {
        stale = true
      }
    }, [refresh])
  )
  // A rotation or fold moves the header: close the dropdown rather than leave it misplaced.
  useEffect(() => setAnchor(null), [windowWidth, windowHeight])

  const pendingSwitchRef = useRef<string | null>(null)
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finishPendingSwitch = useCallback(() => {
    const id = pendingSwitchRef.current
    pendingSwitchRef.current = null
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current)
      pendingTimerRef.current = null
    }
    if (id) {
      router.replace(`/h/${id}`)
    }
  }, [router])
  useEffect(() => {
    if (pendingSwitchRef.current && pathname === `/h/${hostId}`) {
      finishPendingSwitch()
    }
  }, [finishPendingSwitch, hostId, pathname])
  useEffect(
    () => () => {
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current)
      }
    },
    []
  )

  const switchTo = (id: string) => {
    setAnchor(null)
    if (id === hostId) {
      return
    }
    triggerSelection()
    requestSessionRestore(id)
    // Swap the server in place, without a slide: replace this server's page. When pages are open on top of it
    // (a session), close them first and replace only once that landed; queued together, the replace would hit
    // the session and leave the old server underneath. Popping from the page itself would reach home instead.
    if (pathname === `/h/${hostId}`) {
      router.replace(`/h/${id}`)
      return
    }
    pendingSwitchRef.current = id
    router.dismissAll()
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current)
    }
    pendingTimerRef.current = setTimeout(finishPendingSwitch, 1000)
  }

  // A sideways swipe on the sidebar steps through the servers in this order, wrapping around.
  const swipeRef = useRef((_direction: 1 | -1) => {})
  swipeRef.current = (direction) => {
    const index = hosts.findIndex((host) => host.id === hostId)
    if (hosts.length > 1 && index !== -1) {
      switchTo(hosts[(index + direction + hosts.length) % hosts.length].id)
    }
  }
  // Only the focused header: a hidden copy of this server's page has no server list loaded.
  useFocusEffect(
    useCallback(
      () => setServerSwipeHandler(hostId, (direction) => swipeRef.current(direction)),
      [hostId]
    )
  )

  const openList = () => {
    triggerSelection()
    // Renames and removals elsewhere do not refocus this header, so the list reloads on open.
    refresh(() => false)
    rowRef.current?.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }))
  }

  // Before the stored list loads, the current server still shows.
  const pictures = hosts.some((host) => host.id === hostId)
    ? hosts
    : [{ id: hostId, name: hostName || 'Host' }]
  const dot = statusDotColor(connState, verdict)
  // At most three pictures fit a narrow sidebar beside the name; the dropdown always lists every server.
  const others = pictures.filter((host) => host.id !== hostId).slice(0, 2)
  const strip = pictures.filter((host) => host.id === hostId || others.includes(host))

  return (
    <View ref={rowRef} style={[styles.row, dockedRight && styles.rowCentered]} collapsable={false}>
      <View style={styles.pictures}>
        {strip.map((host) =>
          host.id === hostId ? (
            <Pressable
              key={host.id}
              onPress={openList}
              accessibilityRole="button"
              accessibilityLabel={`${host.name}, open now: list servers`}
              hitSlop={3}
            >
              <View style={styles.current}>
                <HostPictureBadge hostId={host.id} size={30} />
                <View style={[styles.statusBadge, { backgroundColor: dot }]} />
              </View>
            </Pressable>
          ) : (
            <Pressable
              key={host.id}
              style={({ pressed }) => [styles.other, pressed && styles.pressed]}
              onPress={() => switchTo(host.id)}
              accessibilityRole="button"
              accessibilityLabel={`Switch to ${host.name}`}
              hitSlop={3}
            >
              <HostPictureBadge hostId={host.id} size={30} />
            </Pressable>
          )
        )}
      </View>
      <Pressable
        style={({ pressed }) => [styles.nameButton, pressed && styles.pressed]}
        onPress={openList}
        accessibilityRole="button"
        accessibilityLabel={`${hostName || 'Host'}: list servers`}
        hitSlop={6}
      >
        <Text style={styles.name} numberOfLines={1}>
          {hostName || 'Host'}
        </Text>
        <ChevronDown size={14} color={colors.textMuted} />
      </Pressable>

      <Modal
        visible={anchor !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setAnchor(null)}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setAnchor(null)} />
        {anchor ? (
          <View
            style={[
              styles.list,
              {
                left: anchor.x,
                top: anchor.y + anchor.height + 4 + insets.top,
                minWidth: Math.min(Math.max(anchor.width, 220), windowWidth - anchor.x - 8),
                maxWidth: windowWidth - anchor.x - 8,
                maxHeight:
                  windowHeight - (anchor.y + anchor.height + insets.top) - insets.bottom - 16
              }
            ]}
          >
            <ScrollView bounces={false}>
              {pictures.map((host) => (
                <Pressable
                  key={host.id}
                  style={({ pressed }) => [styles.item, pressed && styles.pressed]}
                  onPress={() => switchTo(host.id)}
                  accessibilityRole="menuitem"
                >
                  <HostPictureBadge hostId={host.id} size={24} />
                  <Text style={styles.itemText} numberOfLines={1}>
                    {host.name}
                  </Text>
                  {host.id === hostId ? <Check size={16} color={colors.textSecondary} /> : null}
                </Pressable>
              ))}
              <View style={styles.divider} />
              <Pressable
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}
                onPress={() => {
                  setAnchor(null)
                  router.dismissTo('/')
                }}
                accessibilityRole="menuitem"
              >
                <House size={18} color={colors.textSecondary} />
                <Text style={styles.itemText}>All servers</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}
                onPress={() => {
                  setAnchor(null)
                  router.push('/settings')
                }}
                accessibilityRole="menuitem"
              >
                <Settings size={18} color={colors.textSecondary} />
                <Text style={styles.itemText}>Settings</Text>
              </Pressable>
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.bgRaised
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
    marginRight: spacing.sm
  },
  rowCentered: { justifyContent: 'center', marginLeft: spacing.sm },
  pictures: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  current: { width: 30, height: 30 },
  // The connection status as a small badge on the current server's picture.
  statusBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.bgPanel
  },
  other: { borderRadius: 8, opacity: 0.85 },
  nameButton: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 40,
    marginLeft: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderRadius: 8
  },
  pressed: { backgroundColor: colors.bgRaised },
  name: { flexShrink: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  list: {
    position: 'absolute',
    paddingVertical: spacing.xs,
    borderRadius: 12,
    backgroundColor: colors.bgPanel,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSubtle,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.md
  },
  itemText: { flexShrink: 1, flexGrow: 1, fontSize: 15, color: colors.textPrimary },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginVertical: spacing.xs
  }
})
