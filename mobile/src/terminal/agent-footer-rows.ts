import { createStoredPreference } from '../storage/stored-preference'

// Claude's last two rows (a blank line and the "auto mode on (shift+tab to cycle)" footer) sit below the screen's
// edge on the phone: the PTY gets two extra rows, which fill with conversation instead. Only for a live agent in
// the alternate screen at phone size, so a shell prompt or vim's command line is never hidden.
export const AGENT_FOOTER_ROWS = 2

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
  return hiddenRows > 0 ? { cols: base.cols, rows: base.rows + hiddenRows } : base
}

export function desiredHiddenFooterRows(args: {
  enabled: boolean
  phoneMode: boolean
  altScreen: boolean
  liveAgent: boolean
}): number {
  return args.enabled && args.phoneMode && args.altScreen && args.liveAgent ? AGENT_FOOTER_ROWS : 0
}
