import { useCallback, useEffect, useRef, useState } from 'react'
import { View, StyleSheet, PanResponder, Pressable } from 'react-native'
import { markLaunchHandled } from '../../src/home/open-last-server'
import { updateLastConnected } from '../../src/transport/host-store'
import { useSidebarWidthLocked } from '../../src/layout/sidebar-width-lock'
import { SidebarDockedRightContext, useSidebarOnRight } from '../../src/layout/sidebar-side'
import { PadOverlayHost } from '../../src/layout/pad-overlay'
import { SidebarBlurTargetContext, SidebarBlurTargetView } from '../../src/layout/sidebar-blur'
import { SidebarServerCarousel } from '../../src/home/SidebarServerCarousel'
import { usePadGlass } from '../../src/session/floating-dictation/pad-opacity'
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router'
import { colors } from '../../src/theme/mobile-theme'
import { useResponsiveLayout } from '../../src/layout/responsive-layout'
import {
  HOST_SIDEBAR_DEFAULT_WIDTH,
  loadHostSidebarWidth,
  saveHostSidebarWidth
} from '../../src/storage/preferences'
import { clampSidebarToWindow } from '../../src/layout/host-sidebar-width'
import { HostProtocolGate } from '../../src/components/HostProtocolGate'
import { HostScreen } from './[hostId]/index'

const RESIZE_EDGE_WIDTH = 24

function HostStack({ animation }: { animation: 'none' | 'default' }) {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bgBase },
        // In the tablet split view the detail pane should swap instantly like
        // a desktop master-detail; the default slide animates the outgoing
        // screen and briefly reveals the one beneath it. Phones keep the slide.
        animation
      }}
    >
      {/* A server switch replaces this page; it swaps instantly, without a slide. */}
      <Stack.Screen name="[hostId]/index" options={{ title: 'Host', animation: 'none' }} />
      <Stack.Screen name="[hostId]/edit" options={{ title: 'Edit host' }} />
      <Stack.Screen name="[hostId]/accounts" options={{ title: 'Accounts' }} />
      <Stack.Screen name="[hostId]/tasks" options={{ title: 'Tasks' }} />
      <Stack.Screen name="[hostId]/session/[worktreeId]" options={{ title: 'Terminal' }} />
      <Stack.Screen
        name="[hostId]/source-control/[worktreeId]"
        options={{ title: 'Source Control' }}
      />
      <Stack.Screen
        name="[hostId]/agent-history/[worktreeId]"
        options={{ title: 'Agent Session History' }}
      />
      <Stack.Screen name="[hostId]/review/[worktreeId]" options={{ title: 'Changes' }} />
      <Stack.Screen name="[hostId]/pr/[worktreeId]" options={{ title: 'Pull Request' }} />
    </Stack>
  )
}

export default function HostGroupLayout() {
  // Wide layout = tablet/foldable canvas (see responsive-layout-metrics).
  const { isWideLayout, isLandscape, width: windowWidth } = useResponsiveLayout()
  const { hostId, action } = useGlobalSearchParams<{
    hostId?: string
    action?: string
  }>()
  // A server opened by any path (deep link, notification, a tap) is the one to start in next time, and it
  // cancels this run's launch auto-open.
  useEffect(() => {
    markLaunchHandled()
    if (typeof hostId === 'string' && hostId) {
      void updateLastConnected(hostId).catch(() => {})
    }
  }, [hostId])
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  // The width the user chose; the shown width is clamped to the current window at render.
  const [preferredWidth, setPreferredWidth] = useState(HOST_SIDEBAR_DEFAULT_WIDTH)
  const sidebarWidth = clampSidebarToWindow(preferredWidth, windowWidth)
  const widthLocked = useSidebarWidthLocked()
  const onRight = useSidebarOnRight()
  const onRightRef = useRef(onRight)
  onRightRef.current = onRight

  // Refs keep the once-created PanResponder reading live values without
  // re-creating its handlers on every width/window change.
  const widthRef = useRef(sidebarWidth)
  widthRef.current = sidebarWidth
  const windowWidthRef = useRef(windowWidth)
  windowWidthRef.current = windowWidth
  const dragStartRef = useRef(sidebarWidth)
  const draggedRef = useRef(false)
  const preferredRef = useRef(preferredWidth)
  preferredRef.current = preferredWidth
  const saveDraggedWidth = () => {
    if (draggedRef.current) {
      void saveHostSidebarWidth(preferredRef.current)
    }
  }

  useEffect(() => {
    let stale = false
    void loadHostSidebarWidth().then((saved) => {
      if (!stale) {
        setPreferredWidth(saved)
      }
    })
    return () => {
      stale = true
    }
  }, [])

  const hideSidebar = useCallback(() => setSidebarOpen(false), [])
  const showSidebar = isWideLayout && !!hostId
  const detailHasContent = !!hostId && pathname !== `/h/${hostId}`
  // Portrait on a tablet canvas is wide enough to host the sidebar but too
  // narrow to give it a permanent column, so it floats over the detail instead.
  const overlaySidebar = showSidebar && !isLandscape

  // Rotation sets the sidebar: open in landscape, closed in portrait. Keyed on
  // the transition, not the value, so a manual toggle survives until the next
  // rotation rather than being immediately overridden.
  const wasLandscapeRef = useRef(isLandscape)
  useEffect(() => {
    if (wasLandscapeRef.current === isLandscape) {
      return
    }
    wasLandscapeRef.current = isLandscape
    setSidebarOpen(isLandscape)
  }, [isLandscape])

  // Why: docked mode has no reveal button — navigating Back to the base host
  // route brings the sidebar back (and that route's detail pane is only a
  // placeholder, so a hidden sidebar would leave nothing useful). The overlay
  // is dismissible by design, so it is exempt.
  useEffect(() => {
    if (showSidebar && !overlaySidebar && !detailHasContent) {
      setSidebarOpen(true)
    }
  }, [detailHasContent, overlaySidebar, showSidebar])

  // Why: the resizer lives on a dedicated edge handle (a leaf overlay at the
  // sidebar's right border), NOT on the sidebar container. On Android a child
  // ScrollView/FlatList claims the native touch responder, so a parent-View
  // PanResponder never sees the move events and the drag silently no-ops; a
  // dedicated handle on top of the content captures the gesture on both
  // platforms. It claims on start (capture too) since nothing sits under it.
  const resizer = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        dragStartRef.current = widthRef.current
        draggedRef.current = false
      },
      onPanResponderMove: (_evt, g) => {
        // On the right the edge is the sidebar's left side: dragging left widens it.
        const dx = onRightRef.current ? -g.dx : g.dx
        const next = clampSidebarToWindow(dragStartRef.current + dx, windowWidthRef.current)
        // A tap, a push against the window cap, or a window resize mid-gesture must not replace the saved width.
        if (draggedRef.current || (Math.abs(dx) > 2 && next !== dragStartRef.current)) {
          draggedRef.current = true
          preferredRef.current = next
          setPreferredWidth(next)
        }
      },
      onPanResponderRelease: () => saveDraggedWidth(),
      onPanResponderTerminate: () => saveDraggedWidth()
    })
  ).current

  // The detail Stack stays at a stable position in the tree across width
  // changes so a fold/rotation doesn't remount the navigator and reset the
  // navigation stack — only the sidebar pane toggles in and out.
  const dockedSidebar = showSidebar && sidebarOpen && !overlaySidebar
  // Glass keys over a right-hand sidebar frost it: the sidebar becomes the blur source.
  const padGlass = usePadGlass()
  const sidebarBlurRef = useRef<View | null>(null)
  const sidebarBlur = dockedSidebar && onRight && padGlass
  const handle = widthLocked ? null : (
    <View style={[styles.resizeHandle, onRight && styles.handleLeft]} {...resizer.panHandlers} />
  )
  return (
    <HostProtocolGate hostId={hostId}>
      <SidebarDockedRightContext.Provider value={dockedSidebar && onRight}>
        <SidebarBlurTargetContext.Provider value={sidebarBlur ? sidebarBlurRef : null}>
          {/* row-reverse, not a reorder: the detail Stack keeps its place in the tree. */}
          <View style={[styles.row, onRight && styles.rowReverse]}>
            {dockedSidebar ? (
              <View
                style={[styles.sidebar, onRight && styles.sidebarRight, { width: sidebarWidth }]}
              >
                <SidebarBlurTargetView enabled={sidebarBlur} targetRef={sidebarBlurRef}>
                  {typeof hostId === 'string' && hostId ? (
                    <SidebarServerCarousel
                      hostId={hostId}
                      width={sidebarWidth}
                      renderHost={(id) => (
                        <HostScreen
                          embedded
                          hostId={id}
                          action={id === hostId ? action : undefined}
                          current={id === hostId}
                        />
                      )}
                    />
                  ) : (
                    <HostScreen embedded hostId={hostId} action={action} />
                  )}
                </SidebarBlurTargetView>
                {/* Dedicated drag handle on the border next to the detail pane — see resizer note. */}
                {handle}
              </View>
            ) : null}
            <View style={styles.detail}>
              {/* Keyed on showSidebar alone: rotation must not change this, or the
              native stack reconfigures mid-rotation and the detail pane blanks
              for a frame. The overlay floats, so this stays a split view. */}
              <HostStack animation={showSidebar ? 'none' : 'default'} />
            </View>
            {showSidebar && sidebarOpen && overlaySidebar ? (
              <>
                <Pressable
                  style={styles.backdrop}
                  onPress={hideSidebar}
                  accessibilityLabel="Close the sidebar"
                />
                <View
                  style={[
                    styles.sidebarOverlay,
                    onRight && styles.sidebarOverlayRight,
                    { width: sidebarWidth }
                  ]}
                >
                  <HostScreen embedded hostId={hostId} action={action} />
                  {handle}
                </View>
              </>
            ) : null}
            <PadOverlayHost />
          </View>
        </SidebarBlurTargetContext.Provider>
      </SidebarDockedRightContext.Provider>
    </HostProtocolGate>
  )
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.bgBase
  },
  rowReverse: { flexDirection: 'row-reverse' },
  sidebar: {
    borderRightWidth: 1,
    borderRightColor: colors.borderSubtle
  },
  sidebarRight: {
    borderRightWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: colors.borderSubtle
  },
  handleLeft: { right: undefined, left: 0 },
  // Invisible grab strip over the sidebar's right edge. Absolute + elevated so it
  // sits above the worktree list and reliably owns the drag on Android.
  resizeHandle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: RESIZE_EDGE_WIDTH,
    zIndex: 20,
    elevation: 20
  },
  detail: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.bgBase
  },
  // Portrait overlay: the sidebar floats over the detail pane instead of
  // taking a column from it, dismissed by tapping the scrim.
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 30,
    elevation: 30
  },
  sidebarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: colors.bgBase,
    borderRightWidth: 1,
    borderRightColor: colors.borderSubtle,
    zIndex: 31,
    elevation: 31
  },
  sidebarOverlayRight: {
    left: undefined,
    right: 0,
    borderRightWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: colors.borderSubtle
  }
})
