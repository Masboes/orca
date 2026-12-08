import { readFileSync } from 'node:fs'
import type { RefObject } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { ConnectionState } from '../transport/types'
import type { TerminalWebViewHandle } from './TerminalWebView'
import {
  ANDROID_FOREGROUND_RESYNC_MIN_AWAY_MS,
  TERMINAL_FOREGROUND_RECOVERY_DELAY_MS,
  recoverActiveTerminalAfterForeground,
  resyncActiveTerminalAfterForeground,
  shouldRecoverTerminalOnAppStateChange,
  shouldResyncTerminalOnAndroidForeground
} from './terminal-foreground-recovery'

const sessionSource = readFileSync(
  new URL('../../app/h/[hostId]/session/[worktreeId].tsx', import.meta.url),
  'utf8'
)

function sliceSessionSource(startPattern: string, endPattern: string): string {
  const start = sessionSource.indexOf(startPattern)
  expect(start).toBeGreaterThanOrEqual(0)
  const end = sessionSource.indexOf(endPattern, start)
  expect(end).toBeGreaterThan(start)
  return sessionSource.slice(start, end)
}

type RecoveryHarness = {
  activeHandleRef: RefObject<string | null>
  terminalRefs: RefObject<Map<string, TerminalWebViewHandle>>
  initializedHandlesRef: RefObject<Set<string>>
  connStateRef: RefObject<ConnectionState>
  unsubscribeTerminal: ReturnType<typeof vi.fn<(handle: string) => void>>
  subscribeToTerminal: ReturnType<typeof vi.fn<(handle: string) => void>>
  schedule: ReturnType<typeof vi.fn<(fn: () => void, ms: number) => void>>
  runScheduled: () => void
}

function createHarness(): RecoveryHarness {
  const scheduled: Array<() => void> = []
  return {
    activeHandleRef: { current: 'term-1' },
    terminalRefs: {
      current: new Map([['term-1', {} as TerminalWebViewHandle]])
    },
    initializedHandlesRef: { current: new Set(['term-1']) },
    connStateRef: { current: 'connected' },
    unsubscribeTerminal: vi.fn(),
    subscribeToTerminal: vi.fn(),
    schedule: vi.fn((fn: () => void) => {
      scheduled.push(fn)
    }),
    runScheduled: () => {
      for (const fn of scheduled.splice(0)) {
        fn()
      }
    }
  }
}

describe('terminal foreground recovery', () => {
  it('detects iOS foreground transitions after backgrounding or inactive states', () => {
    expect(shouldRecoverTerminalOnAppStateChange('background', 'active', 'ios')).toBe(true)
    expect(shouldRecoverTerminalOnAppStateChange('inactive', 'active', 'ios')).toBe(true)
    expect(shouldRecoverTerminalOnAppStateChange('active', 'active', 'ios')).toBe(false)
    expect(shouldRecoverTerminalOnAppStateChange('active', 'background', 'ios')).toBe(false)
    expect(shouldRecoverTerminalOnAppStateChange('background', 'active', 'android')).toBe(false)
  })

  it('forces an initialized active terminal to replay scrollback after foregrounding', () => {
    const harness = createHarness()

    const recovered = recoverActiveTerminalAfterForeground(harness)

    expect(recovered).toBe('recovered')
    expect(harness.unsubscribeTerminal).toHaveBeenCalledWith('term-1')
    expect(harness.initializedHandlesRef.current.has('term-1')).toBe(false)
    expect(harness.schedule).toHaveBeenCalledWith(
      expect.any(Function),
      TERMINAL_FOREGROUND_RECOVERY_DELAY_MS
    )
    expect(harness.subscribeToTerminal).not.toHaveBeenCalled()

    harness.runScheduled()

    expect(harness.subscribeToTerminal).toHaveBeenCalledWith('term-1')
  })

  it('marks inactive mounted terminal buffers stale so their next activation can replay', () => {
    const harness = createHarness()
    harness.terminalRefs.current.set('term-2', {} as TerminalWebViewHandle)
    harness.initializedHandlesRef.current.add('term-2')

    const recovered = recoverActiveTerminalAfterForeground(harness)

    expect(recovered).toBe('recovered')
    expect(harness.initializedHandlesRef.current.has('term-1')).toBe(false)
    expect(harness.initializedHandlesRef.current.has('term-2')).toBe(false)
    expect(harness.unsubscribeTerminal).toHaveBeenCalledWith('term-1')
  })

  it('does not churn subscriptions when there is no initialized active terminal', () => {
    const harness = createHarness()
    harness.initializedHandlesRef.current.clear()

    const recovered = recoverActiveTerminalAfterForeground(harness)

    expect(recovered).toBe('skipped')
    expect(harness.unsubscribeTerminal).not.toHaveBeenCalled()
    expect(harness.schedule).not.toHaveBeenCalled()
  })

  it('defers without touching state when the socket is not connected yet', () => {
    const harness = createHarness()
    harness.connStateRef.current = 'reconnecting'

    const recovered = recoverActiveTerminalAfterForeground(harness)

    expect(recovered).toBe('deferred')
    // Why this matters: the deferred retry needs the initialized flags intact
    // so the post-reconnect recovery can still force a scrollback replay.
    expect(harness.initializedHandlesRef.current.has('term-1')).toBe(true)
    expect(harness.unsubscribeTerminal).not.toHaveBeenCalled()
    expect(harness.schedule).not.toHaveBeenCalled()
  })

  it('replays scrollback when re-run after the deferred reconnect completes', () => {
    const harness = createHarness()
    harness.connStateRef.current = 'reconnecting'

    expect(recoverActiveTerminalAfterForeground(harness)).toBe('deferred')

    harness.connStateRef.current = 'connected'
    expect(recoverActiveTerminalAfterForeground(harness)).toBe('recovered')
    harness.runScheduled()
    expect(harness.subscribeToTerminal).toHaveBeenCalledWith('term-1')
  })

  it('does not replay a stale terminal if focus changes before the delayed subscribe', () => {
    const harness = createHarness()

    recoverActiveTerminalAfterForeground(harness)
    harness.activeHandleRef.current = 'term-2'
    harness.runScheduled()

    expect(harness.subscribeToTerminal).not.toHaveBeenCalled()
  })

  it('is wired to AppState foregrounding in the session screen', () => {
    const foregroundPredicate = sliceSessionSource(
      'const shouldRecover = shouldRecoverTerminalOnAppStateChange(',
      'previousAppState = nextAppState'
    )

    expect(sessionSource).toContain('shouldRecoverTerminalOnAppStateChange')
    expect(foregroundPredicate).toContain('Platform.OS')
    expect(sessionSource).toContain('recoverActiveTerminalAfterForeground({')
    expect(sessionSource).toContain("AppState.addEventListener('change'")
    const readinessInvalidation = sessionSource.indexOf(
      'terminalRef.prepareForForegroundRecovery()'
    )
    const replay = sessionSource.indexOf('recoverActiveTerminalAfterForeground({')
    expect(readinessInvalidation).toBeGreaterThanOrEqual(0)
    expect(replay).toBeGreaterThan(readinessInvalidation)
  })

  it('re-runs a deferred recovery once the session screen reconnects', () => {
    // Why: resume usually lands mid-reconnect; the session screen must retry
    // recovery on the connState→connected transition or blanked panes stay
    // stale until a manual tab switch.
    expect(sessionSource).toContain("pendingForegroundRecoveryRef.current = outcome === 'deferred'")
    const reconnectRetry = sliceSessionSource(
      "if (connState !== 'connected' || !pendingForegroundRecoveryRef.current)",
      'recoverActiveTerminalAfterForeground({'
    )
    expect(reconnectRetry).toContain('pendingForegroundRecoveryRef.current = false')
    expect(reconnectRetry).toContain("AppState.currentState !== 'active'")
  })
})

describe('android foreground resync', () => {
  const away = ANDROID_FOREGROUND_RESYNC_MIN_AWAY_MS

  it('resyncs only on an Android return after the minimum time away', () => {
    expect(shouldResyncTerminalOnAndroidForeground('background', 'active', 'android', away)).toBe(
      true
    )
    expect(shouldResyncTerminalOnAndroidForeground('inactive', 'active', 'android', away)).toBe(
      true
    )
    expect(
      shouldResyncTerminalOnAndroidForeground('background', 'active', 'android', away - 1)
    ).toBe(false)
    expect(shouldResyncTerminalOnAndroidForeground('active', 'active', 'android', away)).toBe(false)
    expect(shouldResyncTerminalOnAndroidForeground('active', 'background', 'android', away)).toBe(
      false
    )
    expect(shouldResyncTerminalOnAndroidForeground('background', 'active', 'ios', away)).toBe(false)
  })

  it('takes a fresh snapshot for the active terminal after a desktop resize', () => {
    const harness = createHarness()

    expect(resyncActiveTerminalAfterForeground(harness)).toBe('resynced')
    expect(harness.unsubscribeTerminal).toHaveBeenCalledWith('term-1')
    // Why this matters: the subscribe handler drops scrollback for an initialized handle.
    expect(harness.initializedHandlesRef.current.has('term-1')).toBe(false)
    harness.runScheduled()
    expect(harness.subscribeToTerminal).toHaveBeenCalledWith('term-1')
  })

  it('leaves inactive terminals alone', () => {
    const harness = createHarness()
    harness.terminalRefs.current.set('term-2', {} as TerminalWebViewHandle)
    harness.initializedHandlesRef.current.add('term-2')

    resyncActiveTerminalAfterForeground(harness)

    expect(harness.initializedHandlesRef.current.has('term-2')).toBe(true)
    expect(harness.unsubscribeTerminal).not.toHaveBeenCalledWith('term-2')
  })

  it('skips when the reconnect will bring the snapshot, or nothing is shown yet', () => {
    const reconnecting = createHarness()
    reconnecting.connStateRef.current = 'reconnecting'
    expect(resyncActiveTerminalAfterForeground(reconnecting)).toBe('skipped')
    expect(reconnecting.initializedHandlesRef.current.has('term-1')).toBe(true)

    const uninitialized = createHarness()
    uninitialized.initializedHandlesRef.current.clear()
    expect(resyncActiveTerminalAfterForeground(uninitialized)).toBe('skipped')

    for (const harness of [reconnecting, uninitialized]) {
      expect(harness.unsubscribeTerminal).not.toHaveBeenCalled()
      expect(harness.schedule).not.toHaveBeenCalled()
    }
  })

  it('does not resubscribe a terminal that lost focus before the delayed subscribe', () => {
    const harness = createHarness()

    resyncActiveTerminalAfterForeground(harness)
    harness.activeHandleRef.current = 'term-2'
    harness.runScheduled()

    expect(harness.subscribeToTerminal).not.toHaveBeenCalled()
  })

  it('is wired to AppState with the time away kept across listener rebinds', () => {
    const handler = sliceSessionSource(
      'const shouldResync = shouldResyncTerminalOnAndroidForeground(',
      'if (!shouldRecover) {'
    )
    // Why this matters: an unknown departure (listener bound while away) must not count as a long absence.
    expect(handler).toContain(
      'leftActiveAtRef.current === null ? 0 : Date.now() - leftActiveAtRef.current'
    )
    expect(handler).toContain("} else if (previousAppState === 'active') {")
    expect(sessionSource).toContain('const leftActiveAtRef = useRef<number | null>(null)')
    expect(handler).toContain('resyncActiveTerminalAfterForeground({')
  })
})
