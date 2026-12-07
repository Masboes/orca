import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => new Map<string, string>())
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => void store.set(key, value)
  }
}))

import { createStoredPreference } from './stored-preference'

describe('createStoredPreference', () => {
  beforeEach(() => store.clear())

  it('keeps the default for a missing or invalid value, and loads a valid one', async () => {
    const pref = createStoredPreference('k', 0.8, (raw) => (raw === '0.6' ? 0.6 : undefined))
    await pref.load()
    expect(pref.get()).toBe(0.8)
    store.set('k', 'junk')
    await pref.load()
    expect(pref.get()).toBe(0.8)
    store.set('k', '0.6')
    await pref.load()
    expect(pref.get()).toBe(0.6)
  })

  it('publishes a change only after it is stored', async () => {
    const pref = createStoredPreference('k', false, (raw) => raw === 'true')
    await pref.set(true)
    expect(store.get('k')).toBe('true')
    expect(pref.get()).toBe(true)
  })
})
