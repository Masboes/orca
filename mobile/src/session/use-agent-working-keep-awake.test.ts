import { describe, expect, it, vi } from 'vitest'

vi.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: vi.fn(),
  deactivateKeepAwake: vi.fn()
}))
vi.mock('../layout/screen-preferences', () => ({ useAwakeWhileAgentWorks: () => true }))

import { isAnyAgentWorking } from './use-agent-working-keep-awake'
import type { MobileSessionTab } from './mobile-session-route-types'

const tab = (agentStatus: unknown) =>
  ({ type: 'terminal', id: 't', agentStatus }) as unknown as MobileSessionTab

describe('isAnyAgentWorking', () => {
  it('is true only while an agent works on a turn', () => {
    expect(isAnyAgentWorking([tab({ state: 'working' })])).toBe(true)
    expect(isAnyAgentWorking([tab({ state: 'working', workingMode: 'monitoring' })])).toBe(false)
    expect(isAnyAgentWorking([tab({ state: 'done' }), tab(null)])).toBe(false)
  })
})
