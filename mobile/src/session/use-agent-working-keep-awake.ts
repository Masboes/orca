import { useEffect, useRef } from 'react'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useAwakeWhileAgentWorks } from '../layout/screen-preferences'
import type { MobileSessionTab } from './mobile-session-route-types'

// A "working" report older than this is taken for a crashed agent, so it cannot keep the screen on forever.
const STALE_WORKING_MS = 30 * 60 * 1000
let nextTagId = 0

/**
 * Until when the screen should stay on: the newest report of an agent working on a turn (not just monitoring)
 * plus the stale limit, or 0 when no agent works.
 */
export function agentWorkingUntil(tabs: readonly MobileSessionTab[]): number {
  let latest = 0
  for (const tab of tabs) {
    const status = tab.type === 'terminal' ? tab.agentStatus : null
    if (status?.state === 'working' && status.workingMode !== 'monitoring') {
      latest = Math.max(latest, status.updatedAt || Date.now())
    }
  }
  return latest ? latest + STALE_WORKING_MS : 0
}

/** Keeps the screen on until `until` (ms) while the host is connected; lets it sleep after. */
export function useAgentWorkingKeepAwake(until: number): void {
  const enabled = useAwakeWhileAgentWorks()
  // Each session screen has its own tag, so two mounted screens never release each other's.
  const tag = useRef(`orca-agent-working-${nextTagId++}`).current
  useEffect(() => {
    const remaining = until - Date.now()
    if (!enabled || remaining <= 0) {
      return
    }
    let held = true
    void activateKeepAwakeAsync(tag).catch(() => undefined)
    const release = () => {
      if (held) {
        held = false
        void Promise.resolve(deactivateKeepAwake(tag)).catch(() => undefined)
      }
    }
    const timer = setTimeout(release, remaining)
    return () => {
      clearTimeout(timer)
      release()
    }
  }, [enabled, tag, until])
}
