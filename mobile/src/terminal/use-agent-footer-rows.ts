import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { isLiveAgentTerminal } from '../session/mobile-terminal-tab-agent'
import { isTerminalPhoneDisplayMode } from '../session/mobile-session-route-helpers'
import type { MobileDisplayMode, MobileSessionTab } from '../session/mobile-session-route-types'
import type { TerminalKeyboardAvoidanceMetrics } from './terminal-webview-contract'
import {
  desiredHiddenFooterRows,
  FooterRefitGuard,
  useHideAgentFooter,
  withHiddenFooterRows,
  type ViewportDims
} from './agent-footer-rows'

/** The per-terminal sizes for hiding Claude's footer rows: what was asked of the host, and what to ask now. */
export function useAgentFooterRows(sessionTabsRef: RefObject<MobileSessionTab[]>) {
  // Per terminal: the footer rows last asked of the host beyond the phone viewport (Claude's footer below the edge).
  const sentFooterRowsRef = useRef(new Map<string, number>())
  // Read fresh at every request, so a tab that changed in the background never reuses a stale answer.
  const footerInputsRef = useRef({
    enabled: true,
    modes: new Map<string, MobileDisplayMode>(),
    metrics: new Map<string, TerminalKeyboardAvoidanceMetrics>(),
    keyboardOpen: false
  })
  const footerRefitGuardRef = useRef(new FooterRefitGuard())
  const desiredFooterRows = useCallback((handle: string) => {
    const inputs = footerInputsRef.current
    const tab = sessionTabsRef.current.find(
      (candidate) => candidate.type === 'terminal' && candidate.terminal === handle
    )
    const desired = footerRefitGuardRef.current.blocked(handle)
      ? 0
      : desiredHiddenFooterRows({
          enabled: inputs.enabled,
          phoneMode: isTerminalPhoneDisplayMode(handle, inputs.modes),
          agentFooter: inputs.metrics.get(handle)?.agentFooter === true,
          liveAgent: tab?.type === 'terminal' && isLiveAgentTerminal(tab)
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
  // A (re)subscribe starts without hidden rows: the WebView may still show old content, so only fresh output
  // that shows the footer again hides it (one re-fit after the snapshot).
  const subscribeViewportFor = useCallback(
    (handle: string, base: { cols: number; rows: number }) => {
      sentFooterRowsRef.current.set(handle, 0)
      return base
    },
    []
  )
  // ... and what to ask for now (display mode, refit), recorded as sent.
  const requestViewportFor = useCallback(
    (handle: string, base: { cols: number; rows: number }) => {
      const requested = withHiddenFooterRows(base, desiredFooterRows(handle))
      sentFooterRowsRef.current.set(handle, requested.rows - base.rows)
      return requested
    },
    [desiredFooterRows]
  )
  return {
    sentFooterRowsRef,
    footerInputsRef,
    footerRefitGuardRef,
    desiredFooterRows,
    viewportFor,
    subscribeViewportFor,
    requestViewportFor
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
  const { footerInputsRef, desiredFooterRows, sentFooterRowsRef, footerRefitGuardRef } = args.footer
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
    const base = viewportRef.current
    if (!activeHandle || !base) {
      return
    }
    // Compare the sizes actually asked for: at the host's row limit two "different" answers are the same size.
    const sentRows = withHiddenFooterRows(
      base,
      sentFooterRowsRef.current.get(activeHandle) ?? 0
    ).rows
    if (withHiddenFooterRows(base, activeFooterRows).rows === sentRows) {
      return
    }
    const timer = setTimeout(() => {
      if (footerRefitGuardRef.current.allow(activeHandle)) {
        refitActiveTerminal()
      } else if ((sentFooterRowsRef.current.get(activeHandle) ?? 0) > 0) {
        // Too many flips: settle on the plain size.
        refitActiveTerminal()
      }
    }, 600)
    return () => clearTimeout(timer)
  }, [activeHandle, activeFooterRows, refitActiveTerminal])
}
