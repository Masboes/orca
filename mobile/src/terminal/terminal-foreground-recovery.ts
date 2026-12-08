import type { RefObject } from 'react'
import type { ConnectionState } from '../transport/types'
import type { TerminalWebViewHandle } from './TerminalWebView'

export const TERMINAL_FOREGROUND_RECOVERY_DELAY_MS = 120
// Why: a permission dialog or a quick app switch also pauses the activity; a resync for those only churns.
export const ANDROID_FOREGROUND_RESYNC_MIN_AWAY_MS = 2000

// 'deferred' = the socket wasn't connected at the foreground edge (it usually
// dies after ~60-80s of background); the caller must re-run recovery once the
// connection is back or a blanked WKWebView stays stale until a tab switch.
export type TerminalForegroundRecoveryOutcome = 'recovered' | 'deferred' | 'skipped'

type TerminalForegroundRecoveryOptions = {
  activeHandleRef: RefObject<string | null>
  terminalRefs: RefObject<Map<string, TerminalWebViewHandle>>
  initializedHandlesRef: RefObject<Set<string>>
  connStateRef: RefObject<ConnectionState>
  unsubscribeTerminal: (handle: string) => void
  subscribeToTerminal: (handle: string) => void
  schedule: (fn: () => void, ms: number) => void
  delayMs?: number
}

export function shouldRecoverTerminalOnAppStateChange(
  previousState: string | null | undefined,
  nextState: string,
  platform: string
): boolean {
  return (
    platform === 'ios' &&
    nextState === 'active' &&
    (previousState === 'background' || previousState === 'inactive')
  )
}

// Why: a desktop-driven PTY resize reaches the phone without a `resized` event, and the stream
// that follows garbles xterm until a fresh snapshot; a return to the app is a cheap moment to take one.
export function shouldResyncTerminalOnAndroidForeground(
  previousState: string | null | undefined,
  nextState: string,
  platform: string,
  awayMs: number
): boolean {
  return (
    platform === 'android' &&
    nextState === 'active' &&
    (previousState === 'background' || previousState === 'inactive') &&
    awayMs >= ANDROID_FOREGROUND_RESYNC_MIN_AWAY_MS
  )
}

/** Android: resubscribe only the active terminal, the same path a session switch takes. */
export function resyncActiveTerminalAfterForeground(
  options: TerminalForegroundRecoveryOptions
): 'resynced' | 'skipped' {
  const { activeHandleRef, terminalRefs, initializedHandlesRef, connStateRef } = options
  const handle = activeHandleRef.current
  // Why: when not connected, the reconnect clears every initialized flag and brings its own snapshot.
  if (
    connStateRef.current !== 'connected' ||
    !handle ||
    !terminalRefs.current.has(handle) ||
    !initializedHandlesRef.current.has(handle)
  ) {
    return 'skipped'
  }
  initializedHandlesRef.current.delete(handle)
  resubscribeAfterDelay(handle, options)
  return 'resynced'
}

export function recoverActiveTerminalAfterForeground(
  options: TerminalForegroundRecoveryOptions
): TerminalForegroundRecoveryOutcome {
  const { activeHandleRef, terminalRefs, initializedHandlesRef, connStateRef } = options
  if (connStateRef.current !== 'connected') {
    return 'deferred'
  }
  const initializedMountedHandles = Array.from(initializedHandlesRef.current).filter((handle) =>
    terminalRefs.current.has(handle)
  )
  if (initializedMountedHandles.length === 0) {
    return 'skipped'
  }
  const handle = activeHandleRef.current
  const shouldRecoverActive =
    !!handle && terminalRefs.current.has(handle) && initializedHandlesRef.current.has(handle)

  // Why: inactive terminal WebViews stay mounted with opacity:0; iOS can blank
  // those backing stores too, so their next activation must accept scrollback.
  for (const initializedHandle of initializedMountedHandles) {
    initializedHandlesRef.current.delete(initializedHandle)
  }

  if (!shouldRecoverActive || !handle) {
    return 'recovered'
  }

  resubscribeAfterDelay(handle, options)
  return 'recovered'
}

function resubscribeAfterDelay(
  handle: string,
  {
    activeHandleRef,
    terminalRefs,
    connStateRef,
    unsubscribeTerminal,
    subscribeToTerminal,
    schedule,
    delayMs = TERMINAL_FOREGROUND_RECOVERY_DELAY_MS
  }: TerminalForegroundRecoveryOptions
): void {
  unsubscribeTerminal(handle)
  schedule(() => {
    if (connStateRef.current !== 'connected') {
      return
    }
    if (activeHandleRef.current !== handle || !terminalRefs.current.has(handle)) {
      return
    }
    subscribeToTerminal(handle)
  }, delayMs)
}
