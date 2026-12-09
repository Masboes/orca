import { useCallback } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { useAnimatedBarLift } from './use-session-edge-layout'
import { TerminalWebView } from '../terminal/TerminalWebView'
import type {
  MobileTerminalTheme,
  PadGlassCircle,
  TerminalKeyboardAvoidanceMetrics,
  TerminalModes,
  TerminalWebViewHandle
} from '../terminal/terminal-webview-contract'

type TerminalPaneViewProps = {
  handle: string
  active: boolean
  keyboardLift: number
  /** Extra slide up while the bottom row covers the terminal; animated, never a resize. */
  barLift: number
  terminalTheme?: MobileTerminalTheme
  textScale: number
  onRef: (handle: string, ref: TerminalWebViewHandle | null) => void
  onWebReady: (handle: string) => void
  onSelectionMode: (handle: string, active: boolean) => void
  onSelectionCopy: (handle: string, text: string) => void
  onSelectionEvicted: (handle: string) => void
  onModesChanged: (handle: string, modes: TerminalModes) => void
  onKeyboardAvoidanceMetrics: (handle: string, metrics: TerminalKeyboardAvoidanceMetrics) => void
  onHaptic: (kind: 'selection' | 'success' | 'error' | 'edge-bump') => void
  onTerminalInput: (handle: string, bytes: string) => void
  onTerminalQueryReply: (handle: string, bytes: string) => void
  onTerminalTap: (handle: string) => void
  padTapZone: boolean
  onPadZoneTap: () => void
  barTapZone: boolean
  onBarZoneTap: () => void
  onScrollActivity: (active: boolean) => void
  padGlassCircles: readonly PadGlassCircle[] | null
  onFileTap: (handle: string, pathText: string, line: number | null, column: number | null) => void
  onOpenUrl: (handle: string, url: string) => void
  onTextScaleChange: (scale: number) => void
}

export function TerminalPaneView({
  handle,
  active,
  keyboardLift,
  barLift,
  terminalTheme,
  textScale,
  onRef,
  onWebReady,
  onSelectionMode,
  onSelectionCopy,
  onSelectionEvicted,
  onModesChanged,
  onKeyboardAvoidanceMetrics,
  onHaptic,
  onTerminalInput,
  onTerminalQueryReply,
  onTerminalTap,
  padTapZone,
  onPadZoneTap,
  barTapZone,
  onBarZoneTap,
  onScrollActivity,
  padGlassCircles,
  onFileTap,
  onOpenUrl,
  onTextScaleChange
}: TerminalPaneViewProps) {
  const { slide: barSlide, settledLift: settledBarLift } = useAnimatedBarLift(barLift)
  const setRef = useCallback(
    (ref: TerminalWebViewHandle | null) => {
      onRef(handle, ref)
    },
    [handle, onRef]
  )

  return (
    <View
      // Why: inactive terminal WebViews stay mounted to preserve xterm state,
      // while touch and visibility are disabled until the tab is active again.
      pointerEvents={active ? 'auto' : 'none'}
      style={[
        styles.terminalPane,
        keyboardLift > 0 && { transform: [{ translateY: -keyboardLift }] },
        !active && styles.terminalPaneHidden
      ]}
    >
      <Animated.View style={[styles.terminalBarSlide, { transform: [{ translateY: barSlide }] }]}>
        <TerminalWebView
          ref={setRef}
          style={styles.terminalWebView}
          terminalTheme={terminalTheme}
          textScale={textScale}
          onWebReady={() => onWebReady(handle)}
          onSelectionMode={(a) => onSelectionMode(handle, a)}
          onSelectionCopy={(t) => onSelectionCopy(handle, t)}
          onSelectionEvicted={() => onSelectionEvicted(handle)}
          onModesChanged={(m) => onModesChanged(handle, m)}
          onKeyboardAvoidanceMetrics={(m) => onKeyboardAvoidanceMetrics(handle, m)}
          onHaptic={onHaptic}
          onTerminalInput={(bytes) => onTerminalInput(handle, bytes)}
          onTerminalQueryReply={(bytes) => onTerminalQueryReply(handle, bytes)}
          onTerminalTap={() => onTerminalTap(handle)}
          padTapZone={active && padTapZone}
          barTapZone={active && barTapZone}
          visible={active}
          padGlassCircles={active ? padGlassCircles : null}
          padGlassMeasureKey={keyboardLift * 1000 + settledBarLift}
          onPadZoneTap={(zone) => (zone === 'bar' ? onBarZoneTap() : onPadZoneTap())}
          onScrollActivity={onScrollActivity}
          onFileTap={(pathText, line, column) => onFileTap(handle, pathText, line, column)}
          onOpenUrl={(url) => onOpenUrl(handle, url)}
          onTextScaleChange={onTextScaleChange}
        />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  terminalPane: {
    ...StyleSheet.absoluteFillObject
  },
  terminalPaneHidden: {
    opacity: 0
  },
  terminalWebView: {
    flex: 1
  },
  terminalBarSlide: { flex: 1 }
})
