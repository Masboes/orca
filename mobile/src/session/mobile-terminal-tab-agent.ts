import { stripLeadingAgentTitleDecorationOrEmpty } from '../../../src/shared/agent-title-decoration'
import {
  resolveExplicitTerminalTitleAgentType,
  resolveTerminalTitleAgentType
} from '../../../src/shared/terminal-title-agent-type'
import type { AgentStatusEntry } from '../../../src/shared/agent-status-types'
import type { TuiAgent } from '../../../src/shared/tui-agent'
import { isBlankBrowserUrl } from '../browser/browser-url'
import type { MobileSessionTab } from './mobile-session-route-types'

// Why: tab identity + title cleaning uses the same shared glyph/label maps as
// desktop, so the two platforms do not drift on which titles identify agents.

/**
 * Resolve which coding agent a mobile terminal tab is running, for its tab
 * icon. Hook-reported `agentType` is the authoritative signal; the OSC title is
 * the fallback for sessions without hook status or a host launch identity.
 * Returns null when no agent is identified (plain shell / unknown), so the tab
 * keeps its text-only label.
 */
export function resolveMobileTerminalTabAgentId(tab: {
  title: string
  agentStatus?: AgentStatusEntry | null
  launchAgent?: TuiAgent
}): string | null {
  const hookAgentType = tab.agentStatus?.agentType?.trim()
  if (hookAgentType && hookAgentType !== 'unknown') {
    return hookAgentType
  }
  if (tab.launchAgent) {
    return tab.launchAgent
  }
  return resolveExplicitTerminalTitleAgentType(tab.title)
}

/**
 * Whether an agent is reading this terminal's input right now: its title is an agent's (the agent sets it, and a
 * shell overwrites it on exit) or the agent reports an active turn. Launch identity and stale hook rows are not
 * live evidence, so a plain shell never counts.
 */
export function isLiveAgentTerminal(tab: {
  title: string
  agentStatus?: AgentStatusEntry | null
}): boolean {
  const state = tab.agentStatus?.state
  return (
    // The broad title check: Claude's "✳ <task>" title is no identity proof, but it is live evidence that the
    // agent runs (the shell overwrites it on exit), which is the question here.
    resolveTerminalTitleAgentType(tab.title) !== null ||
    state === 'working' ||
    state === 'blocked' ||
    state === 'waiting'
  )
}

export function getMobileSessionTabTitle(tab: MobileSessionTab): string {
  if (tab.type === 'browser') {
    const title = tab.title.trim()
    if (title && !isBlankBrowserUrl(title)) {
      return title
    }
    if (isBlankBrowserUrl(tab.url)) {
      return 'New Browser'
    }
    return 'Browser'
  }
  if (tab.type === 'markdown') {
    return tab.title || 'Markdown'
  }
  if (tab.type === 'file') {
    return tab.title || 'File'
  }
  // Why: strip the leading agent status glyph (✳ etc.) once the tab shows the
  // provider icon. Mobile falls back for glyph-only titles because iOS can
  // render the bare status glyph as a stray colored box beside the icon.
  if (resolveMobileTerminalTabAgentId(tab)) {
    return stripLeadingAgentTitleDecorationOrEmpty(tab.title) || 'Terminal'
  }
  return tab.title || 'Terminal'
}
