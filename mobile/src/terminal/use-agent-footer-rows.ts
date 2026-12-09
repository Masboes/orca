import { useCallback, useEffect, useReducer, useRef, type RefObject } from 'react'
import { resolveTerminalTitleAgentType } from '../../../src/shared/terminal-title-agent-type'
import { isTerminalPhoneDisplayMode } from '../session/mobile-session-route-helpers'
import type { MobileDisplayMode, MobileSessionTab } from '../session/mobile-session-route-types'
import type { TerminalKeyboardAvoidanceMetrics } from './terminal-webview-contract'
import {
  desiredHiddenFooterRows,
  FooterRefitGuard,
  footerWaitHolds,
  type FooterWait,
  useHideAgentFooter,
  withHiddenFooterRows,
  type ViewportDims
} from './agent-footer-rows'

/** The per-terminal sizes for hiding Claude's footer rows: what was asked of the host, and what to ask now. */
export function useAgentFooterRows(sessionTabsRef: RefObject<MobileSessionTab[]>) {
  // Per terminal: the footer rows last asked of the host beyond the phone viewport (Claude's footer below the edge).
  const sentFooterRowsRef = useRef(new Map<string, number>())
  // Bumped whenever what was sent changes (a resubscribe resets it), so the re-fit check runs again even when
  // the wanted answer did not change.
  const [sentVersion, bumpSentVersion] = useReducer((version: number) => version + 1, 0)
  // Set before a fallback resubscribe that carries a re-fit: that subscribe keeps the requested rows.
  const keepSentOnSubscribeRef = useRef(new Set<string>())
  // Read fresh at every request, so a tab that changed in the background never reuses a stale answer.
  const footerInputsRef = useRef({
    enabled: true,
    modes: new Map<string, MobileDisplayMode>(),
    metrics: new Map<string, TerminalKeyboardAvoidanceMetrics>(),
    keyboardOpen: false
  })
  const footerRefitGuardRef = useRef(new FooterRefitGuard())
  const waitTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const timers = waitTimersRef.current
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer)
      }
    }
  }, [])
  // After a subscribe the page first reports a screen still settling (empty, the old size, or rows the
  // resize cut off before Claude redraws): the rows asked at subscribe stand until a fresh report shows the
  // footer (or 1.2 s pass), so a half-drawn screen cannot show them for a moment.
  const awaitingFreshRef = useRef(new Map<string, FooterWait>())
  // assumeFooter: decide before the page has seen fresh output (a subscribe), from the tab alone.
  const desiredFooterRows = useCallback((handle: string, assumeFooter = false) => {
    const inputs = footerInputsRef.current
    const tab = sessionTabsRef.current.find(
      (candidate) => candidate.type === 'terminal' && candidate.terminal === handle
    )
    // Claude's own title ("✳ <task>" / "Claude …"): the footer layout is Claude Code's, not any agent's.
    const liveAgent =
      tab?.type === 'terminal' && resolveTerminalTitleAgentType(tab.title) === 'claude'
    const awaiting = assumeFooter ? undefined : awaitingFreshRef.current.get(handle)
    if (awaiting) {
      // A title that stops being Claude's ends the wait at once.
      if (
        footerWaitHolds({
          liveAgent,
          metrics: inputs.metrics.get(handle),
          wait: awaiting,
          now: Date.now()
        })
      ) {
        return sentFooterRowsRef.current.get(handle) ?? 0
      }
      awaitingFreshRef.current.delete(handle)
    }
    const desired = footerRefitGuardRef.current.blocked(handle)
      ? 0
      : desiredHiddenFooterRows({
          enabled: inputs.enabled,
          phoneMode: isTerminalPhoneDisplayMode(handle, inputs.modes),
          agentFooter: assumeFooter || inputs.metrics.get(handle)?.agentFooter === true,
          liveAgent
        })
    // Hiding waits for the keyboard to close (no re-fit mid-typing); showing rows again never waits, so a prompt
    // or a shell line that replaced the footer is never kept below the edge.
    if (inputs.keyboardOpen && desired > 0) {
      return sentFooterRowsRef.current.get(handle) ?? 0
    }
    return desired
  }, [])
  // What the host was asked for (fit checks compare against this) ...
  const viewportFor = useCallback(
    (handle: string, base: { cols: number; rows: number }) =>
      withHiddenFooterRows(base, sentFooterRowsRef.current.get(handle) ?? 0),
    []
  )
  // A (re)subscribe to Claude's tab starts with the footer rows already hidden, so opening it does not jump two
  // rows a moment later. The WebView may still show old content: fresh output without the footer shows the rows
  // again (one re-fit after the snapshot), the same check as always.
  const subscribeViewportFor = useCallback(
    (handle: string, base: { cols: number; rows: number }) => {
      if (keepSentOnSubscribeRef.current.delete(handle)) {
        return withHiddenFooterRows(base, sentFooterRowsRef.current.get(handle) ?? 0)
      }
      const rows = desiredFooterRows(handle, true)
      if (rows > 0) {
        awaitingFreshRef.current.set(handle, {
          metrics: footerInputsRef.current.metrics.get(handle),
          until: Date.now() + 1200
        })
        // Looks again once the wait ends, in case nothing else re-renders.
        clearTimeout(waitTimersRef.current.get(handle))
        waitTimersRef.current.set(
          handle,
          setTimeout(() => {
            waitTimersRef.current.delete(handle)
            bumpSentVersion()
          }, 1300)
        )
      }
      if ((sentFooterRowsRef.current.get(handle) ?? 0) !== rows) {
        sentFooterRowsRef.current.set(handle, rows)
        bumpSentVersion()
      }
      return withHiddenFooterRows(base, rows)
    },
    [desiredFooterRows]
  )
  const keepSentOnNextSubscribe = useCallback((handle: string) => {
    keepSentOnSubscribeRef.current.add(handle)
  }, [])
  // ... and what to ask for now (display mode, refit), recorded as sent.
  const requestViewportFor = useCallback(
    (handle: string, base: { cols: number; rows: number }) => {
      const requested = withHiddenFooterRows(base, desiredFooterRows(handle))
      if ((sentFooterRowsRef.current.get(handle) ?? 0) !== requested.rows - base.rows) {
        sentFooterRowsRef.current.set(handle, requested.rows - base.rows)
        bumpSentVersion()
      }
      return requested
    },
    [desiredFooterRows]
  )
  return {
    sentFooterRowsRef,
    footerInputsRef,
    footerRefitGuardRef,
    desiredFooterRows,
    sentVersion,
    bumpSentVersion,
    viewportFor,
    subscribeViewportFor,
    requestViewportFor,
    keepSentOnNextSubscribe
  }
}

export function useAgentFooterRefit(args: {
  footer: ReturnType<typeof useAgentFooterRows>
  activeHandle: string | null
  viewportRef: RefObject<ViewportDims | null>
  terminalModes: Map<string, MobileDisplayMode>
  terminalKeyboardMetrics: Map<string, TerminalKeyboardAvoidanceMetrics>
  keyboardOpen: boolean
  refitActiveTerminal: () => void
}): void {
  const {
    activeHandle,
    viewportRef,
    terminalModes,
    terminalKeyboardMetrics,
    keyboardOpen,
    refitActiveTerminal
  } = args
  const {
    footerInputsRef,
    desiredFooterRows,
    sentFooterRowsRef,
    footerRefitGuardRef,
    sentVersion,
    bumpSentVersion
  } = args.footer
  // Hide Claude's footer rows on the active terminal (setting on, phone size, footer on the last row). A change
  // re-fits once it held for a moment (a prompt replacing the footer briefly must not resize twice), never while
  // the keyboard is open.
  const hideAgentFooter = useHideAgentFooter()
  footerInputsRef.current = {
    enabled: hideAgentFooter,
    modes: terminalModes,
    metrics: terminalKeyboardMetrics,
    keyboardOpen
  }
  const activeFooterRows = activeHandle ? desiredFooterRows(activeHandle) : 0
  useEffect(() => {
    if (!activeHandle) {
      return
    }
    const sent = sentFooterRowsRef.current.get(activeHandle) ?? 0
    const base = viewportRef.current
    // Compare the sizes actually asked for: at the host's row limit two "different" answers are the same size.
    // Before the viewport is measured, compare the hidden rows themselves (the refit measures on its own).
    const same = base
      ? withHiddenFooterRows(base, activeFooterRows).rows === withHiddenFooterRows(base, sent).rows
      : activeFooterRows === sent
    if (same) {
      return
    }
    const timer = setTimeout(() => {
      if (footerRefitGuardRef.current.allow(activeHandle)) {
        refitActiveTerminal()
      } else {
        // Too many flips: settle on the plain size, and re-render so the cooldown's re-check timer is armed.
        if ((sentFooterRowsRef.current.get(activeHandle) ?? 0) > 0) {
          refitActiveTerminal()
        }
        bumpSentVersion()
      }
    }, 600)
    return () => clearTimeout(timer)
  }, [activeHandle, activeFooterRows, bumpSentVersion, refitActiveTerminal, sentVersion])

  // When the flip guard's pause ends, look again: an idle footer would otherwise wait for an unrelated event.
  const guardBlocked = activeHandle ? footerRefitGuardRef.current.blocked(activeHandle) : false
  useEffect(() => {
    if (!guardBlocked) {
      return
    }
    const timer = setTimeout(bumpSentVersion, 61_000)
    return () => clearTimeout(timer)
  }, [guardBlocked, bumpSentVersion])
}
