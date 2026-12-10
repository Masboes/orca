import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  RPC_RECONNECT_ATTEMPT_LIMIT,
  RpcClientReconnectSchedule
} from './rpc-client-reconnect-schedule'

function scheduleDelays(foreground: boolean, count: number): number[] {
  const delays: number[] = []
  const spy = vi.spyOn(globalThis, 'setTimeout')
  const schedule = new RpcClientReconnectSchedule({
    openConnection: () => {},
    rejectConnectWaiters: () => {},
    emitLog: () => {},
    isForeground: () => foreground
  })
  for (let i = 0; i < count; i++) {
    schedule.schedule()
    delays.push(spy.mock.calls.at(-1)![1] as number)
    schedule.cancel()
  }
  return delays
}

describe('RpcClientReconnectSchedule', () => {
  afterEach(() => vi.restoreAllMocks())

  it('backs off to the slow retry while the app is in the background', () => {
    const delays = scheduleDelays(false, RPC_RECONNECT_ATTEMPT_LIMIT + 1)
    expect(delays.slice(0, 3)).toEqual([500, 1000, 2000])
    expect(delays.at(-1)).toBe(90_000)
  })

  it('never waits more than 5 s while the app is in front', () => {
    const delays = scheduleDelays(true, RPC_RECONNECT_ATTEMPT_LIMIT + 1)
    expect(delays.slice(0, 3)).toEqual([500, 1000, 2000])
    expect(Math.max(...delays)).toBe(5000)
  })

  it('still releases connect waiters at the attempt limit in front', () => {
    const rejectConnectWaiters = vi.fn()
    const schedule = new RpcClientReconnectSchedule({
      openConnection: () => {},
      rejectConnectWaiters,
      emitLog: () => {},
      isForeground: () => true
    })
    for (let i = 0; i <= RPC_RECONNECT_ATTEMPT_LIMIT; i++) {
      schedule.schedule()
      schedule.cancel()
    }
    expect(rejectConnectWaiters).toHaveBeenCalledTimes(1)
  })
})
