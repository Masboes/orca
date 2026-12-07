import { describe, expect, it, vi } from 'vitest'

vi.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: vi.fn(),
  deactivateKeepAwake: vi.fn()
}))
vi.mock('../layout/screen-preferences', () => ({ useAwakeWhileAgentWorks: () => true }))

import { agentWorkingUntil } from './use-agent-working-keep-awake'
import type { MobileSessionTab } from './mobile-session-route-types'

const tab = (agentStatus: unknown) =>
  ({ type: 'terminal', id: 't', agentStatus }) as unknown as MobileSessionTab

describe('agentWorkingUntil', () => {
  it('holds the screen for 30 minutes after the newest working report', () => {
    expect(agentWorkingUntil([tab({ state: 'working', updatedAt: 1_000 })])).toBe(1_000 + 1_800_000)
  })

  it('ignores monitoring, finished and missing statuses', () => {
    expect(
      agentWorkingUntil([tab({ state: 'working', workingMode: 'monitoring', updatedAt: 5 })])
    ).toBe(0)
    expect(agentWorkingUntil([tab({ state: 'done', updatedAt: 5 }), tab(null)])).toBe(0)
  })
})
