import { createStoredPreference } from '../storage/stored-preference'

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
}): number {
  return args.enabled && args.phoneMode && args.agentFooter ? AGENT_FOOTER_ROWS : 0
}
