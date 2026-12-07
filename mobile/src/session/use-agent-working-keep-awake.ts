import { useEffect } from 'react'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useAwakeWhileAgentWorks } from '../layout/screen-preferences'
import type { MobileSessionTab } from './mobile-session-route-types'

// Its own tag, so dictation's keep-awake and this one never release each other.
const TAG = 'orca-agent-working'

/** True while a terminal tab's agent is working on a turn (not just monitoring in the background). */
export function isAnyAgentWorking(tabs: readonly MobileSessionTab[]): boolean {
  return tabs.some(
    (tab) =>
      tab.type === 'terminal' &&
      tab.agentStatus?.state === 'working' &&
      tab.agentStatus.workingMode !== 'monitoring'
  )
}

/** Keeps the screen on while an agent in this orca works and the host is connected; lets it sleep after. */
export function useAgentWorkingKeepAwake(working: boolean): void {
  const enabled = useAwakeWhileAgentWorks()
  useEffect(() => {
    if (!enabled || !working) {
      return
    }
    void activateKeepAwakeAsync(TAG).catch(() => undefined)
    return () => {
      void Promise.resolve(deactivateKeepAwake(TAG)).catch(() => undefined)
    }
  }, [enabled, working])
}
