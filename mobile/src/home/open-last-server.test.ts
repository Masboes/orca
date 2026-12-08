import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => new Map<string, string>())
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => void store.set(key, value)
  }
}))

const host = (id: string, lastConnected: number) => ({
  id,
  credentialStatus: 'ready',
  profile: { id, name: id, lastConnected }
})
const catalog = [host('a', 1), host('b', 5)] as never

// A fresh module per case: the launch state lives for one app run.
async function freshModule() {
  vi.resetModules()
  return import('./open-last-server')
}

describe('launch server', () => {
  beforeEach(() => store.clear())

  it('opens the most recently used server once per run', async () => {
    const launch = await freshModule()
    expect(await launch.takeLaunchServer(catalog)).toBe('b')
    expect(await launch.takeLaunchServer(catalog)).toBeNull()
  })

  it('never opens one after another destination opened', async () => {
    const launch = await freshModule()
    launch.markLaunchHandled()
    expect(await launch.takeLaunchServer(catalog)).toBeNull()
    expect(launch.launchDestinationOpened()).toBe(true)
  })

  it('reports a destination that opens while the lookup runs', async () => {
    const launch = await freshModule()
    const pending = launch.takeLaunchServer(catalog)
    launch.markLaunchHandled()
    await pending
    expect(launch.launchDestinationOpened()).toBe(true)
  })

  it('stays on the home page when switched off', async () => {
    store.set('orca:open-last-server', 'false')
    const launch = await freshModule()
    expect(await launch.takeLaunchServer(catalog)).toBeNull()
  })
})
