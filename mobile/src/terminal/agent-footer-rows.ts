import { createStoredPreference } from '../storage/stored-preference'
import type { TerminalKeyboardAvoidanceMetrics } from './terminal-webview-contract'

// Claude's last two rows (a blank line and the "auto mode on (shift+tab to cycle)" footer) sit below the screen's
// edge on the phone: the PTY gets two extra rows, which fill with conversation instead. Only while the page sees
// that footer on the last row at phone size, so a prompt, a shell or vim's command line is never hidden.
export const AGENT_FOOTER_ROWS = 2
// The host rejects a viewport taller than this; the extra rows never push past it.
const HOST_MAX_ROWS = 120

// On by default; Settings → Terminal turns it off.
const hideAgentFooter = createStoredPreference(
  'orca:hide-agent-footer',
  true,
  (raw) => raw === 'true'
)
export const useHideAgentFooter = hideAgentFooter.use
export const loadHideAgentFooter = hideAgentFooter.load
export const setHideAgentFooter = hideAgentFooter.set

export type ViewportDims = { cols: number; rows: number }

/** The size a terminal asks for: the phone viewport plus its hidden footer rows. */
export function withHiddenFooterRows(base: ViewportDims, hiddenRows: number): ViewportDims {
  const rows = Math.min(HOST_MAX_ROWS, base.rows + hiddenRows)
  return rows > base.rows ? { cols: base.cols, rows } : base
}

export function desiredHiddenFooterRows(args: {
  enabled: boolean
  phoneMode: boolean
  agentFooter: boolean
  liveAgent: boolean
}): number {
  return args.enabled && args.phoneMode && args.agentFooter && args.liveAgent
    ? AGENT_FOOTER_ROWS
    : 0
}

/**
 * Footer-driven re-fits per terminal. A program that leaves footer-like text where the resize moved it would
 * flip the footer on and off; after more than three flips in a minute the terminal stops hiding rows for a minute.
 */
export class FooterRefitGuard {
  private readonly flips = new Map<string, number[]>()

  constructor(private readonly now: () => number = Date.now) {}

  /** Records a footer-driven re-fit; false once this terminal flips too often. */
  allow(handle: string): boolean {
    const now = this.now()
    const recent = (this.flips.get(handle) ?? []).filter((at) => now - at < 60_000)
    recent.push(now)
    this.flips.set(handle, recent)
    return recent.length <= 4
  }

  blocked(handle: string): boolean {
    const now = this.now()
    return (this.flips.get(handle) ?? []).filter((at) => now - at < 60_000).length > 4
  }
}

export type FooterWait = { metrics: TerminalKeyboardAvoidanceMetrics | undefined; until: number }

/** Whether the rows asked at subscribe still stand: until a fresh report shows the footer, or the wait ends. */
export function footerWaitHolds(args: {
  liveAgent: boolean
  metrics: TerminalKeyboardAvoidanceMetrics | undefined
  wait: FooterWait
  now: number
}): boolean {
  const footerSeen = args.metrics !== args.wait.metrics && args.metrics?.agentFooter === true
  return args.liveAgent && !footerSeen && args.now < args.wait.until
}
